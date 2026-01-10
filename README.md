# WhatsApp Message Scheduler

Une extension Chrome qui vous permet de programmer vos messages WhatsApp pour les envoyer plus tard. Plus besoin d'envoyer des messages le week-end !

## Fonctionnalites

- **Bouton de programmation** : Un bouton s'affiche directement dans WhatsApp Web a cote du champ de message
- **Choix de la date et l'heure** : Selectionnez precisement quand envoyer votre message
- **Options rapides** : Boutons pour programmer rapidement (dans 1h, dans 3h, lundi 9h, etc.)
- **Gestion des messages** : Voir et supprimer les messages programmes
- **Envoi automatique** : Les messages sont envoyes automatiquement a l'heure programmee

## Installation

### Depuis les fichiers source

1. Telechargez ou clonez ce repository
2. Ouvrez Chrome et allez a `chrome://extensions/`
3. Activez le **Mode developpeur** (en haut a droite)
4. Cliquez sur **Charger l'extension non empaquetee**
5. Selectionnez le dossier `extension/`
6. L'extension est installee !

### Utilisation

1. Ouvrez [WhatsApp Web](https://web.whatsapp.com)
2. Connectez-vous avec votre telephone
3. Ouvrez une conversation
4. Ecrivez votre message
5. Cliquez sur le bouton horloge a cote du champ de message
6. Choisissez la date et l'heure d'envoi
7. Cliquez sur "Programmer"

Le message sera envoye automatiquement a l'heure choisie. Assurez-vous que WhatsApp Web reste ouvert dans un onglet.

## Captures d'ecran

### Bouton de programmation
Le bouton horloge apparait a cote du champ de message dans WhatsApp Web.

### Modal de programmation
Choisissez la date et l'heure, ou utilisez les options rapides.

### Badge de messages programmes
Un badge en haut a droite indique le nombre de messages en attente.

## Limitations

- **WhatsApp Web doit rester ouvert** : L'extension ne peut envoyer les messages que si WhatsApp Web est ouvert dans un onglet
- **Pas de synchronisation cloud** : Les messages programmes sont stockes localement dans votre navigateur
- **Un seul ordinateur** : Les messages programmes ne sont pas synchronises entre differents ordinateurs

## Structure du projet

```
extension/
├── manifest.json      # Configuration de l'extension Chrome
├── content.js         # Script injecte dans WhatsApp Web
├── styles.css         # Styles pour le bouton et les modals
├── background.js      # Service worker pour les alarmes
├── popup.html         # Interface popup de l'extension
├── popup.js           # Logique du popup
└── icons/             # Icones de l'extension
    ├── icon.svg
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Developpement

### Prerequis

- Google Chrome ou un navigateur base sur Chromium
- Un compte WhatsApp

### Tester localement

1. Modifiez les fichiers dans `extension/`
2. Allez dans `chrome://extensions/`
3. Cliquez sur l'icone de rechargement de l'extension
4. Rafraichissez WhatsApp Web

### Generer les icones

Les icones PNG peuvent etre generees a partir du fichier SVG avec un outil comme ImageMagick :

```bash
convert -background none icons/icon.svg -resize 16x16 icons/icon16.png
convert -background none icons/icon.svg -resize 48x48 icons/icon48.png
convert -background none icons/icon.svg -resize 128x128 icons/icon128.png
```

## Confidentialite

Cette extension :
- Ne collecte aucune donnee personnelle
- Ne communique avec aucun serveur externe
- Stocke les messages programmes uniquement localement
- Fonctionne entierement hors ligne

## Licence

MIT License
