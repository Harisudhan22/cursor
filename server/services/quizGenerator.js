const OpenAI = require('openai');

const client =
  process.env.OPENAI_API_KEY
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

async function generateQuestions(topic, difficulty, count = 5) {
  if (!client) {
    // Fallback mock questions
    return Array.from({ length: count }).map((_, idx) => ({
      question: `${difficulty} ${topic} question ${idx + 1}?`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswer: 'Option A'
    }));
  }

  const prompt = `Generate ${count} multiple choice questions about ${topic} with ${difficulty.toLowerCase()} difficulty.
Return ONLY valid JSON array, where each element has: question, options (exactly 4), correctAnswer (must match one of options).`;

  const response = await client.chat.completions.create({
    model: 'gpt-4.1-mini',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' }
  });

  try {
    const content = response.choices[0].message.content;
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed.questions)) return parsed.questions;
    throw new Error('Unexpected JSON format from AI');
  } catch (err) {
    console.error('Failed to parse AI questions, using fallback.', err);
    return Array.from({ length: count }).map((_, idx) => ({
      question: `${difficulty} ${topic} question ${idx + 1}?`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswer: 'Option A'
    }));
  }
}

module.exports = { generateQuestions };

