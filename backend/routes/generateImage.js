const express = require('express');
const OpenAI = require('openai');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const { caption } = req.body;

    if (!caption || typeof caption !== 'string' || !caption.trim()) {
      return res.status(400).json({ error: 'Le champ caption est requis.' });
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const prompt = `Create a funny meme-style illustration for the following caption: ${caption.trim()}. Make it cartoonish, vibrant, and suitable for social media.`;

    const imageResponse = await openai.images.generate({
      model: 'dall-e-3',
      prompt,
      n: 1,
      size: '1024x1024',
    });

    const imageUrl = imageResponse.data[0]?.url;

    if (!imageUrl) {
      return res.status(500).json({ error: 'Impossible de générer l\'image.' });
    }

    res.json({ imageUrl });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
