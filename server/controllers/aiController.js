const axios = require('axios');

const MODELS = ['gemini-flash-latest', 'gemini-flash-lite-latest'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const callGemini = async (prompt) => {
  let lastErr;

  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
          { contents: [{ parts: [{ text: prompt }] }] },
          { headers: { 'Content-Type': 'application/json' } }
        );
        return response.data.candidates[0].content.parts[0].text;
      } catch (err) {
        lastErr = err;
        const status = err.response?.status;
        console.error(`Gemini ${model} attempt ${attempt} failed:`, status);

        // Only retry temporary errors
        if (status !== 503 && status !== 429) throw err;
        await sleep(attempt * 1500); // 1.5s, 3s, 4.5s
      }
    }
  }
  throw lastErr;
};

const improveText = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) {
      res.status(400);
      throw new Error('Text is required');
    }
    const prompt = `Improve the following text for clarity and professionalism. Return ONLY the improved text, no explanations, no markdown:\n\n${text}`;
    const result = await callGemini(prompt);
    res.json({ result: result.trim() });
  } catch (error) {
    next(error);
  }
};

const summarizeDocument = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content) {
      res.status(400);
      throw new Error('Content is required');
    }
    const plainText = content.replace(/<[^>]*>/g, ' ');
    const prompt = `Summarize the following document in 2-3 concise sentences. Return ONLY the summary:\n\n${plainText}`;
    const result = await callGemini(prompt);
    res.json({ result: result.trim() });
  } catch (error) {
    next(error);
  }
};

const continueWriting = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content) {
      res.status(400);
      throw new Error('Content is required');
    }
    const plainText = content.replace(/<[^>]*>/g, ' ');
    const prompt = `Continue writing from where this text leaves off. Write 2-3 more sentences that flow naturally. Return ONLY the continuation text:\n\n${plainText}`;
    const result = await callGemini(prompt);
    res.json({ result: result.trim() });
  } catch (error) {
    next(error);
  }
};

module.exports = { improveText, summarizeDocument, continueWriting };