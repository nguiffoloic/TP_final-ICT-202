# MemeGen — Générateur de Memes Multimodal

Application React Native (CLI) + backend Node.js/Express pour générer des memes à partir de texte, voix ou images, propulsée par OpenAI (GPT-4o, Whisper, DALL-E 3).

## Structure du projet

```
/backend   → API Express (port 3000)
/frontend  → Application React Native CLI
```

---

## Backend

### Prérequis

- Node.js 18+
- Clé API OpenAI

### Installation

```bash
cd backend
npm install
cp .env.example .env
```

Éditez `.env` et renseignez votre clé :

```env
OPENAI_API_KEY=sk-votre-cle-openai
PORT=3000
```

### Lancement

```bash
npm start
```

Le serveur écoute sur `http://0.0.0.0:3000` (accessible depuis le réseau local).

### Endpoints

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/context-reader` | Génère une légende depuis un texte |
| POST | `/api/voice-to-meme` | Transcrit un audio et génère une légende |
| POST | `/api/status-remixer` | Analyse une image et génère une légende |
| POST | `/api/generate-image` | Génère une illustration DALL-E 3 |

---

## Frontend (React Native CLI)

### Prérequis

- Node.js 18+
- React Native CLI environment ([documentation officielle](https://reactnative.dev/docs/environment-setup))
- Android Studio (Android) ou Xcode (iOS)

### Installation

```bash
cd frontend
npm install
```

#### iOS (macOS uniquement)

> **Note :** Si le dossier `ios/` ne contient pas encore le projet Xcode complet, initialisez-le une première fois sur macOS avec :
> `npx @react-native-community/cli init MemeGenerator --version 0.74.2`
> puis copiez les fichiers source (`App.tsx`, `screens/`, etc.) dans le projet généré, ou fusionnez les dossiers `ios/`.

```bash
cd ios
pod install
cd ..
```

### Configuration de l'adresse IP de l'API

**Important :** Sur un appareil physique ou un émulateur, `localhost` ne fonctionne pas. Utilisez l'adresse IP locale de votre machine hôte.

1. Trouvez votre IP locale :
   - **Windows** : `ipconfig` → adresse IPv4 (ex. `192.168.1.42`)
   - **macOS/Linux** : `ifconfig` ou `ip addr`

2. Modifiez `frontend/services/api.ts` :

```typescript
export const API_BASE_URL = 'http://192.168.1.42:3000';
```

3. Assurez-vous que le backend tourne et que le pare-feu autorise le port 3000.

| Environnement | URL recommandée |
|---------------|-----------------|
| Émulateur Android | `http://10.0.2.2:3000` |
| Simulateur iOS | `http://localhost:3000` ou IP locale |
| Appareil physique | `http://<IP_LOCALE>:3000` |

### Lancement

Démarrer Metro :

```bash
npm start
```

Dans un autre terminal :

```bash
# Android
npx react-native run-android

# iOS (macOS)
npx react-native run-ios
```

### Permissions natives

Les permissions suivantes sont requises et configurées dans les projets natifs :

- **Microphone** — enregistrement vocal
- **Caméra** — capture photo
- **Galerie / Stockage** — sélection d'images

---

## Fonctionnalités

- **Texte → Meme** : saisie de contexte, génération de légende via GPT-4o
- **Voix → Meme** : enregistrement audio, transcription Whisper, légende GPT-4o
- **Image → Meme** : import/capture photo, analyse vision GPT-4o
- **Résultat** : affichage style meme, partage natif, génération d'illustration DALL-E 3

---

## Dépannage

- **Erreur réseau** : vérifiez l'IP dans `api.ts` et que le backend est démarré
- **Permission refusée** : réinstallez l'app ou accordez les permissions dans les réglages
- **Erreur OpenAI** : vérifiez `OPENAI_API_KEY` dans `backend/.env`

---

## Licence

MIT
