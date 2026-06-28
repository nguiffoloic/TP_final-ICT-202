const express = require('express');
const OpenAI = require('openai');

const router = express.Router();

const SYSTEM_PROMPT =
  'Tu es un expert en humour et en memes. Analyse le texte suivant et génère une légende de meme courte, drôle et percutante (max 15 mots). Réponds uniquement avec la légende, rien d\'autre.';

router.post('/', async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Le champ text est requis.' });
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: text.trim() },
      ],
      max_tokens: 100,
      temperature: 0.9,
    });

    const caption = completion.choices[0]?.message?.content?.trim();

    if (!caption) {
      return res.status(500).json({ error: 'Impossible de générer une légende.' });
    }

    res.json({ caption });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
