const express = require('express');
const fs = require('fs');
const OpenAI = require('openai');
const { uploadAudio } = require('../middleware/upload');

const router = express.Router();

const SYSTEM_PROMPT =
  'Tu es un expert en humour et en memes. Analyse le texte suivant et génère une légende de meme courte, drôle et percutante (max 15 mots). Réponds uniquement avec la légende, rien d\'autre.';

const cleanupFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

router.post('/', uploadAudio.single('audio'), async (req, res, next) => {
  const filePath = req.file?.path;

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Le fichier audio est requis (champ audio).' });
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const transcriptionResponse = await openai.audio.transcriptions.create({
      file: fs.createReadStream(filePath),
      model: 'whisper-1',
    });

    const transcription = transcriptionResponse.text?.trim();

    if (!transcription) {
      return res.status(500).json({ error: 'Impossible de transcrire l\'audio.' });
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: transcription },
      ],
      max_tokens: 100,
      temperature: 0.9,
    });

    const caption = completion.choices[0]?.message?.content?.trim();

    if (!caption) {
      return res.status(500).json({ error: 'Impossible de générer une légende.' });
    }

    res.json({ transcription, caption });
  } catch (error) {
    next(error);
  } finally {
    cleanupFile(filePath);
  }
});

module.exports = router;
