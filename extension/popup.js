// WhatsApp Message Scheduler - Popup Script

const STORAGE_KEY = 'whatsapp_scheduled_messages';

// Charger les messages programmés
async function loadMessages() {
  // Essayer de récupérer depuis le tab WhatsApp
  const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });

  if (tabs.length > 0) {
    try {
      const response = await chrome.tabs.sendMessage(tabs[0].id, { action: 'getScheduledMessages' });
      if (response && response.messages) {
        displayMessages(response.messages);
        return;
      }
    } catch (e) {
      // Tab peut ne pas avoir le content script
    }
  }

  // Sinon, afficher vide
  displayMessages([]);
}

// Afficher les messages
function displayMessages(messages) {
  const countEl = document.getElementById('message-count');
  const listEl = document.getElementById('message-list');

  countEl.textContent = messages.length;

  if (messages.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM9 10H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm-8 4H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z"/></svg>
        <p>Aucun message programmé</p>
      </div>
    `;
    return;
  }

  // Trier par date
  messages.sort((a, b) => a.scheduledTime - b.scheduledTime);

  listEl.innerHTML = messages.map(msg => `
    <div class="message-item">
      <div class="message-contact">${escapeHtml(msg.contact)}</div>
      <div class="message-text">${escapeHtml(msg.message)}</div>
      <div class="message-time">
        <svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
        ${formatDateTime(new Date(msg.scheduledTime))}
      </div>
    </div>
  `).join('');
}

// Utilitaires
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDateTime(date) {
  const options = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  };
  return date.toLocaleDateString('fr-FR', options);
}

// Ouvrir WhatsApp Web
document.getElementById('btn-open').addEventListener('click', () => {
  chrome.tabs.create({ url: 'https://web.whatsapp.com' });
});

// Charger au démarrage
loadMessages();
