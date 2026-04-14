import axios from 'axios';

export const generateQuizWithAI = async (topic, difficulty, questionCount = 5) => {
  const provider = process.env.AI_PROVIDER || 'claude';
  const apiKey = process.env.AI_API_KEY;

  if (!apiKey) {
    throw new Error('AI API Key not configured');
  }

  const prompt = `Generate ${questionCount} quiz questions about "${topic}" at ${difficulty} difficulty level.

Format the response as a JSON array with this structure:
[
  {
    "type": "mcq",
    "text": "Question text?",
    "options": [
      {"text": "Option 1", "isCorrect": false},
      {"text": "Option 2", "isCorrect": true},
      {"text": "Option 3", "isCorrect": false},
      {"text": "Option 4", "isCorrect": false}
    ],
    "explanation": "Explanation of the correct answer",
    "points": 1
  }
]

Each MCQ must have exactly 4 options. Only one option should have isCorrect: true. Return ONLY the JSON array, no additional text.`;

  try {
    let response;

    if (provider === 'claude') {
      response = await generateWithClaude(prompt, apiKey);
    } else if (provider === 'openai') {
      response = await generateWithOpenAI(prompt, apiKey);
    } else if (provider === 'gemini') {
      response = await generateWithGemini(prompt, apiKey);
    } else {
      throw new Error(`Unknown AI provider: ${provider}`);
    }

    // Parse the JSON response
    const questions = JSON.parse(response);
    
    // Validate questions format
    if (!Array.isArray(questions)) {
      throw new Error('AI response is not an array');
    }

    return questions;
  } catch (error) {
    console.error('AI Generation Error:', error);
    throw new Error(`Failed to generate questions: ${error.message}`);
  }
};

const generateWithClaude = async (prompt, apiKey) => {
  const response = await axios.post(
    'https://api.anthropic.com/v1/messages',
    {
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    },
    {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      }
    }
  );

  if (response.data.content && response.data.content.length > 0) {
    return response.data.content[0].text;
  }

  throw new Error('No response from Claude API');
};

const generateWithOpenAI = async (prompt, apiKey) => {
  const response = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a quiz generator. Return only valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`
      }
    }
  );

  if (response.data.choices && response.data.choices.length > 0) {
    return response.data.choices[0].message.content;
  }

  throw new Error('No response from OpenAI API');
};

const generateWithGemini = async (prompt, apiKey) => {
  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${apiKey}`,
    {
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ]
    }
  );

  if (response.data.candidates && response.data.candidates.length > 0) {
    return response.data.candidates[0].content.parts[0].text;
  }

  throw new Error('No response from Google Gemini API');
};
