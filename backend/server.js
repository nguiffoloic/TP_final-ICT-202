require('dotenv').config();

const express = require('express');
const cors = require('cors');

const contextReaderRouter = require('./routes/contextReader');
const voiceToMemeRouter = require('./routes/voiceToMeme');
const statusRemixerRouter = require('./routes/statusRemixer');
const generateImageRouter = require('./routes/generateImage');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/context-reader', contextReaderRouter);
app.use('/api/voice-to-meme', voiceToMemeRouter);
app.use('/api/status-remixer', statusRemixerRouter);
app.use('/api/generate-image', generateImageRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route non trouvée.' });
});

app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message || err);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Fichier trop volumineux.' });
  }

  if (err.message && err.message.includes('Format')) {
    return res.status(400).json({ error: err.message });
  }

  const status = err.status || err.statusCode || 500;
  const message =
    err.response?.data?.error?.message ||
    err.message ||
    'Une erreur interne est survenue.';

  res.status(status).json({ error: message });
});

if (!process.env.OPENAI_API_KEY) {
  console.warn('⚠️  OPENAI_API_KEY non définie. Copiez .env.example vers .env et ajoutez votre clé.');
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Serveur Meme Generator démarré sur http://0.0.0.0:${PORT}`);
});
