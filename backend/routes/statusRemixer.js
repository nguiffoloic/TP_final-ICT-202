const express = require('express');
const fs = require('fs');
const OpenAI = require('openai');
const { uploadImage } = require('../middleware/upload');

const router = express.Router();

const SYSTEM_PROMPT =
  'Tu es un expert en humour et en memes. Analyse cette image et décris la situation de façon humoristique sous forme de légende de meme courte et percutante (max 15 mots). Réponds uniquement avec la légende, rien d\'autre.';

const cleanupFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

router.post('/', uploadImage.single('image'), async (req, res, next) => {
  const filePath = req.file?.path;

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Le fichier image est requis (champ image).' });
    }

    const imageBuffer = fs.readFileSync(filePath);
    const base64Image = imageBuffer.toString('base64');
    const mimeType = req.file.mimetype || 'image/jpeg';
    const dataUrl = `data:${mimeType};base64,${base64Image}`;

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Génère une légende de meme humoristique pour cette image.' },
            { type: 'image_url', image_url: { url: dataUrl } },
          ],
        },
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
  } finally {
    cleanupFile(filePath);
  }
});

module.exports = router;
