// WhatsApp Message Scheduler - Background Service Worker

// Créer une alarme pour vérifier les messages programmés
chrome.runtime.onInstalled.addListener(() => {
  console.log('WhatsApp Message Scheduler installed');

  // Créer une alarme qui se déclenche toutes les minutes
  chrome.alarms.create('checkScheduledMessages', {
    periodInMinutes: 1
  });
});

// Écouter les alarmes
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'checkScheduledMessages') {
    // Envoyer un message au content script pour vérifier les messages
    chrome.tabs.query({ url: 'https://web.whatsapp.com/*' }, (tabs) => {
      tabs.forEach(tab => {
        chrome.tabs.sendMessage(tab.id, { action: 'checkMessages' }).catch(() => {
          // Tab peut ne pas avoir le content script chargé
        });
      });
    });
  }
});

// Écouter les messages du content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getScheduledMessages') {
    chrome.storage.local.get(['scheduledMessages'], (result) => {
      sendResponse({ messages: result.scheduledMessages || [] });
    });
    return true;
  }

  if (request.action === 'saveScheduledMessages') {
    chrome.storage.local.set({ scheduledMessages: request.messages }, () => {
      sendResponse({ success: true });
    });
    return true;
  }

  if (request.action === 'showNotification') {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'WhatsApp Scheduler',
      message: request.message
    });
  }
});
