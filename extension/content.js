// WhatsApp Message Scheduler - Content Script
(function() {
  'use strict';

  // Configuration
  const STORAGE_KEY = 'whatsapp_scheduled_messages';
  const CHECK_INTERVAL = 30000; // Vérifier toutes les 30 secondes

  // Icônes SVG
  const ICONS = {
    schedule: `<svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>`,
    check: `<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`,
    close: `<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM9 10H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm-8 4H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z"/></svg>`,
    delete: `<svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>`
  };

  // État
  let scheduledMessages = [];
  let currentContactName = '';
  let checkInterval = null;

  // Charger les messages programmés depuis le storage
  function loadScheduledMessages() {
    const stored = localStorage.getItem(STORAGE_KEY);
    scheduledMessages = stored ? JSON.parse(stored) : [];
    updateBadge();
  }

  // Sauvegarder les messages programmés
  function saveScheduledMessages() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scheduledMessages));
    updateBadge();
  }

  // Obtenir le nom du contact actuel
  function getCurrentContactName() {
    const headerElement = document.querySelector('header span[title]');
    return headerElement ? headerElement.getAttribute('title') : '';
  }

  // Trouver le champ de saisie du message
  function getMessageInput() {
    return document.querySelector('div[contenteditable="true"][data-tab="10"]') ||
           document.querySelector('footer div[contenteditable="true"]') ||
           document.querySelector('div[contenteditable="true"][role="textbox"]');
  }

  // Obtenir le texte du message
  function getMessageText() {
    const input = getMessageInput();
    if (!input) return '';
    return input.innerText || input.textContent || '';
  }

  // Créer le bouton de programmation
  function createScheduleButton() {
    const btn = document.createElement('button');
    btn.className = 'schedule-btn';
    btn.innerHTML = ICONS.schedule;
    btn.title = 'Programmer ce message';
    btn.addEventListener('click', openScheduleModal);
    return btn;
  }

  // Injecter le bouton dans l'interface WhatsApp
  function injectButton() {
    // Vérifier si le bouton existe déjà
    if (document.querySelector('.schedule-btn')) return;

    // Chercher la zone de saisie
    const footer = document.querySelector('footer');
    if (!footer) return;

    // Chercher le conteneur des boutons à droite (bouton d'envoi, micro, etc.)
    const sendButtonContainer = footer.querySelector('span[data-icon="send"]')?.closest('button')?.parentElement ||
                                footer.querySelector('button[aria-label]')?.parentElement;

    if (sendButtonContainer) {
      const btn = createScheduleButton();
      sendButtonContainer.insertBefore(btn, sendButtonContainer.firstChild);
    }
  }

  // Ouvrir la modal de programmation
  function openScheduleModal() {
    const message = getMessageText().trim();
    const contact = getCurrentContactName();

    if (!message) {
      showToast('Écrivez d\'abord un message à programmer');
      return;
    }

    if (!contact) {
      showToast('Sélectionnez d\'abord une conversation');
      return;
    }

    currentContactName = contact;

    // Créer la modal
    const overlay = document.createElement('div');
    overlay.className = 'schedule-modal-overlay';
    overlay.innerHTML = `
      <div class="schedule-modal">
        <h3>${ICONS.schedule} Programmer le message</h3>

        <div class="schedule-modal-preview">
          <p>Message pour ${contact}</p>
          <span>${escapeHtml(message.substring(0, 100))}${message.length > 100 ? '...' : ''}</span>
        </div>

        <div class="schedule-quick-options">
          <button class="schedule-quick-btn" data-offset="3600000">Dans 1 heure</button>
          <button class="schedule-quick-btn" data-offset="10800000">Dans 3 heures</button>
          <button class="schedule-quick-btn" data-offset="86400000">Demain matin</button>
          <button class="schedule-quick-btn" data-day="monday">Lundi 9h</button>
        </div>

        <div class="schedule-form-group">
          <label>Date</label>
          <input type="date" id="schedule-date" min="${getMinDate()}">
        </div>

        <div class="schedule-form-group">
          <label>Heure</label>
          <input type="time" id="schedule-time">
        </div>

        <div class="schedule-modal-buttons">
          <button class="schedule-modal-btn cancel">Annuler</button>
          <button class="schedule-modal-btn confirm" disabled>Programmer</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    // Event listeners
    const dateInput = overlay.querySelector('#schedule-date');
    const timeInput = overlay.querySelector('#schedule-time');
    const confirmBtn = overlay.querySelector('.schedule-modal-btn.confirm');
    const cancelBtn = overlay.querySelector('.schedule-modal-btn.cancel');
    const quickBtns = overlay.querySelectorAll('.schedule-quick-btn');

    // Validation
    function validateInputs() {
      const date = dateInput.value;
      const time = timeInput.value;
      confirmBtn.disabled = !date || !time;
    }

    dateInput.addEventListener('change', validateInputs);
    timeInput.addEventListener('change', validateInputs);

    // Boutons rapides
    quickBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const offset = btn.dataset.offset;
        const day = btn.dataset.day;
        let targetDate;

        if (offset) {
          targetDate = new Date(Date.now() + parseInt(offset));
          // Pour "demain matin", ajuster à 9h
          if (offset === '86400000') {
            targetDate.setHours(9, 0, 0, 0);
          }
        } else if (day === 'monday') {
          targetDate = getNextMonday();
        }

        if (targetDate) {
          dateInput.value = formatDateForInput(targetDate);
          timeInput.value = formatTimeForInput(targetDate);
          validateInputs();
        }
      });
    });

    // Annuler
    cancelBtn.addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });

    // Confirmer
    confirmBtn.addEventListener('click', () => {
      const scheduledTime = new Date(`${dateInput.value}T${timeInput.value}`);

      if (scheduledTime <= new Date()) {
        showToast('Choisissez une date dans le futur');
        return;
      }

      scheduleMessage(message, contact, scheduledTime);
      overlay.remove();
      clearMessageInput();
      showToast('Message programmé !');
    });
  }

  // Programmer un message
  function scheduleMessage(message, contact, scheduledTime) {
    const newMessage = {
      id: Date.now().toString(),
      message: message,
      contact: contact,
      scheduledTime: scheduledTime.getTime(),
      createdAt: Date.now()
    };

    scheduledMessages.push(newMessage);
    saveScheduledMessages();
  }

  // Vérifier et envoyer les messages programmés
  function checkAndSendMessages() {
    const now = Date.now();
    const toSend = scheduledMessages.filter(m => m.scheduledTime <= now);

    if (toSend.length === 0) return;

    toSend.forEach(msg => {
      sendScheduledMessage(msg);
    });

    // Retirer les messages envoyés
    scheduledMessages = scheduledMessages.filter(m => m.scheduledTime > now);
    saveScheduledMessages();
  }

  // Envoyer un message programmé
  async function sendScheduledMessage(msg) {
    // Chercher la conversation
    const searchBox = document.querySelector('div[contenteditable="true"][data-tab="3"]');
    if (!searchBox) {
      console.error('Cannot find search box');
      return;
    }

    // Rechercher le contact
    searchBox.focus();
    document.execCommand('insertText', false, msg.contact);

    await sleep(1500);

    // Cliquer sur le premier résultat
    const contactResult = document.querySelector(`span[title="${msg.contact}"]`);
    if (contactResult) {
      contactResult.click();
      await sleep(1000);

      // Écrire le message
      const messageInput = getMessageInput();
      if (messageInput) {
        messageInput.focus();
        document.execCommand('insertText', false, msg.message);

        await sleep(500);

        // Envoyer
        const sendBtn = document.querySelector('span[data-icon="send"]')?.closest('button');
        if (sendBtn) {
          sendBtn.click();
          showToast(`Message envoyé à ${msg.contact}`);
        }
      }
    }

    // Effacer la recherche
    await sleep(500);
    const clearSearch = document.querySelector('span[data-icon="x-alt"]');
    if (clearSearch) clearSearch.click();
  }

  // Effacer le champ de message
  function clearMessageInput() {
    const input = getMessageInput();
    if (input) {
      input.focus();
      document.execCommand('selectAll', false, null);
      document.execCommand('delete', false, null);
    }
  }

  // Afficher un toast
  function showToast(message) {
    // Supprimer tout toast existant
    document.querySelectorAll('.schedule-toast').forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = 'schedule-toast';
    toast.innerHTML = `${ICONS.check} ${escapeHtml(message)}`;
    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
  }

  // Mettre à jour le badge
  function updateBadge() {
    let badge = document.querySelector('.scheduled-badge');

    if (scheduledMessages.length === 0) {
      if (badge) badge.remove();
      return;
    }

    if (!badge) {
      badge = document.createElement('div');
      badge.className = 'scheduled-badge';
      badge.addEventListener('click', openScheduledList);
      document.body.appendChild(badge);
    }

    badge.innerHTML = `${ICONS.calendar} ${scheduledMessages.length} programmé${scheduledMessages.length > 1 ? 's' : ''}`;
  }

  // Ouvrir la liste des messages programmés
  function openScheduledList() {
    const overlay = document.createElement('div');
    overlay.className = 'scheduled-list-overlay';

    let itemsHtml = '';
    if (scheduledMessages.length === 0) {
      itemsHtml = `
        <div class="scheduled-empty">
          ${ICONS.calendar}
          <p>Aucun message programmé</p>
        </div>
      `;
    } else {
      scheduledMessages.sort((a, b) => a.scheduledTime - b.scheduledTime);
      itemsHtml = scheduledMessages.map(msg => `
        <div class="scheduled-item" data-id="${msg.id}">
          <div class="scheduled-item-header">
            <span class="scheduled-item-contact">${escapeHtml(msg.contact)}</span>
            <button class="scheduled-item-delete" data-id="${msg.id}">Supprimer</button>
          </div>
          <div class="scheduled-item-message">${escapeHtml(msg.message)}</div>
          <div class="scheduled-item-time">
            ${ICONS.schedule}
            ${formatDateTime(new Date(msg.scheduledTime))}
          </div>
        </div>
      `).join('');
    }

    overlay.innerHTML = `
      <div class="scheduled-list-modal">
        <div class="scheduled-list-header">
          <h3>Messages programmés</h3>
          <button class="scheduled-list-close">${ICONS.close}</button>
        </div>
        <div class="scheduled-list-content">
          ${itemsHtml}
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    // Event listeners
    overlay.querySelector('.scheduled-list-close').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });

    // Suppression
    overlay.querySelectorAll('.scheduled-item-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        scheduledMessages = scheduledMessages.filter(m => m.id !== id);
        saveScheduledMessages();
        overlay.remove();
        openScheduledList();
      });
    });
  }

  // Utilitaires
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function getMinDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  function formatDateForInput(date) {
    return date.toISOString().split('T')[0];
  }

  function formatTimeForInput(date) {
    return date.toTimeString().slice(0, 5);
  }

  function formatDateTime(date) {
    const options = {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    };
    return date.toLocaleDateString('fr-FR', options);
  }

  function getNextMonday() {
    const d = new Date();
    const day = d.getDay();
    const diff = day === 0 ? 1 : 8 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(9, 0, 0, 0);
    return d;
  }

  // Observer pour détecter les changements de conversation
  function setupObserver() {
    const observer = new MutationObserver(() => {
      injectButton();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Initialisation
  function init() {
    console.log('WhatsApp Message Scheduler initialized');
    loadScheduledMessages();
    setupObserver();

    // Vérifier les messages à envoyer régulièrement
    checkInterval = setInterval(checkAndSendMessages, CHECK_INTERVAL);

    // Injection initiale après un délai pour laisser WhatsApp charger
    setTimeout(injectButton, 3000);
  }

  // Démarrer quand la page est prête
  if (document.readyState === 'complete') {
    init();
  } else {
    window.addEventListener('load', init);
  }
})();
