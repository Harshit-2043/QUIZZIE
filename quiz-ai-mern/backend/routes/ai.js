const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Quiz = require('../models/Quiz');

const callClaude = async (prompt, systemPrompt = '') => {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }]
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'AI service error');
  }

  const data = await response.json();
  return data.content[0].text;
};

// @route   POST /api/ai/generate-quiz
// @desc    AI generates a complete quiz
router.post('/generate-quiz', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const {
      subject,
      topic,
      difficulty = 'mixed',
      questionCount = 10,
      questionTypes = ['multiple-choice'],
      gradeLevel,
      additionalInstructions
    } = req.body;

    if (!subject || !topic) {
      return res.status(400).json({ error: 'Subject and topic are required' });
    }

    const systemPrompt = `You are an expert educational quiz creator. Generate high-quality, pedagogically sound quiz questions. Always respond with valid JSON only, no markdown, no explanations.`;

    const prompt = `Create a ${difficulty} difficulty quiz about "${topic}" in the subject "${subject}".
    
Requirements:
- Grade/Level: ${gradeLevel || 'General'}
- Number of questions: ${questionCount}
- Question types: ${questionTypes.join(', ')}
- ${additionalInstructions ? `Additional: ${additionalInstructions}` : ''}

Return ONLY a valid JSON object with this exact structure:
{
  "title": "Quiz title here",
  "description": "Brief description of what this quiz covers",
  "questions": [
    {
      "questionText": "The question text",
      "questionType": "multiple-choice",
      "difficulty": "easy|medium|hard",
      "points": 10,
      "timeLimit": 60,
      "explanation": "Why this answer is correct",
      "options": [
        { "text": "Option A", "isCorrect": false },
        { "text": "Option B", "isCorrect": true },
        { "text": "Option C", "isCorrect": false },
        { "text": "Option D", "isCorrect": false }
      ]
    }
  ]
}

For true-false questions, provide exactly 2 options (True/False).
For short-answer questions, include a "correctAnswer" field instead of options.
Ensure questions are clear, unambiguous, and educationally valuable.`;

    const aiResponse = await callClaude(prompt, systemPrompt);
    
    let quizData;
    try {
      const cleaned = aiResponse.replace(/```json\n?|\n?```/g, '').trim();
      quizData = JSON.parse(cleaned);
    } catch (parseError) {
      return res.status(500).json({ error: 'Failed to parse AI response. Please try again.' });
    }

    // Save the AI-generated quiz
    const quiz = await Quiz.create({
      ...quizData,
      subject,
      topic,
      difficulty,
      creator: req.user.id,
      isAiGenerated: true,
      status: 'draft',
      questions: quizData.questions.map(q => ({ ...q, aiGenerated: true }))
    });

    res.status(201).json({
      success: true,
      quiz,
      message: 'Quiz generated successfully! Review and publish when ready.'
    });
  } catch (error) {
    console.error('AI Generate Quiz Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// @route   POST /api/ai/evaluate-answer
// @desc    AI evaluates a subjective answer
router.post('/evaluate-answer', protect, async (req, res) => {
  try {
    const { questionText, userAnswer, correctAnswer, topic, points } = req.body;

    if (!questionText || !userAnswer) {
      return res.status(400).json({ error: 'Question and answer are required' });
    }

    const systemPrompt = `You are an expert educational evaluator. Evaluate student answers fairly and provide constructive feedback. Always respond with valid JSON only.`;

    const prompt = `Evaluate this student answer for a quiz question.

Question: ${questionText}
Expected Answer: ${correctAnswer || 'No model answer provided'}
Student Answer: ${userAnswer}
Topic: ${topic || 'General'}
Maximum Points: ${points || 10}

Provide a JSON evaluation:
{
  "score": <0 to ${points || 10}>,
  "percentage": <0-100>,
  "isCorrect": <true if score > 60%>,
  "feedback": "Detailed, constructive feedback (2-3 sentences)",
  "strengths": ["What was correct or good about the answer"],
  "improvements": ["Specific suggestions to improve"],
  "keyMissingConcepts": ["Important concepts not covered"]
}

Be fair, encouraging, and educational in your feedback.`;

    const aiResponse = await callClaude(prompt, systemPrompt);
    const cleaned = aiResponse.replace(/```json\n?|\n?```/g, '').trim();
    const evaluation = JSON.parse(cleaned);

    res.json({ success: true, evaluation });
  } catch (error) {
    console.error('AI Evaluate Answer Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// @route   POST /api/ai/analyze-performance
// @desc    AI analyzes overall quiz performance
router.post('/analyze-performance', protect, async (req, res) => {
  try {
    const { answers, quizTitle, subject, score, totalQuestions } = req.body;

    const systemPrompt = `You are an educational performance analyst. Provide insightful, actionable feedback to help students improve. Always respond with valid JSON only.`;

    const answersSummary = answers.map((a, i) => 
      `Q${i+1}: ${a.isCorrect ? 'Correct' : 'Wrong'} (${a.questionText?.substring(0, 60)}...)`
    ).join('\n');

    const prompt = `Analyze this student's quiz performance and provide comprehensive feedback.

Quiz: ${quizTitle}
Subject: ${subject}
Score: ${score.percentage}% (${score.raw}/${score.total} points)
Questions: ${totalQuestions} total, ${answers.filter(a => a.isCorrect).length} correct

Answer breakdown:
${answersSummary}

Provide a JSON analysis:
{
  "performanceLevel": "excellent|good|average|below-average|poor",
  "overallFeedback": "Comprehensive 3-4 sentence assessment",
  "strengths": ["3-4 specific strengths demonstrated"],
  "weaknesses": ["3-4 areas needing improvement"],
  "recommendations": ["5 specific, actionable study recommendations"],
  "studyPlan": {
    "immediate": "What to focus on right now",
    "shortTerm": "Goals for the next week",
    "resources": ["Types of resources to use"]
  },
  "motivationalMessage": "An encouraging, personalized message"
}`;

    const aiResponse = await callClaude(prompt, systemPrompt);
    const cleaned = aiResponse.replace(/```json\n?|\n?```/g, '').trim();
    const analysis = JSON.parse(cleaned);

    res.json({ success: true, analysis });
  } catch (error) {
    console.error('AI Analyze Performance Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// @route   POST /api/ai/suggest-questions
// @desc    AI suggests additional questions to improve a quiz
router.post('/suggest-questions', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { quizId, count = 5 } = req.body;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

    const existingQuestions = quiz.questions.map(q => q.questionText).join('\n');

    const systemPrompt = `You are an expert quiz question creator. Generate diverse, high-quality questions. Always respond with valid JSON only.`;

    const prompt = `I have a quiz titled "${quiz.title}" about ${quiz.topic} in ${quiz.subject}.

Existing questions:
${existingQuestions}

Generate ${count} NEW questions that:
1. Don't overlap with existing questions
2. Cover different aspects of the topic
3. Include a mix of difficulties
4. Are clear and unambiguous

Return JSON array:
[{
  "questionText": "Question here",
  "questionType": "multiple-choice",
  "difficulty": "easy|medium|hard",
  "points": 10,
  "explanation": "Why this matters",
  "options": [
    { "text": "Option", "isCorrect": false }
  ]
}]`;

    const aiResponse = await callClaude(prompt, systemPrompt);
    const cleaned = aiResponse.replace(/```json\n?|\n?```/g, '').trim();
    const suggestions = JSON.parse(cleaned);

    res.json({ success: true, suggestions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// @route   POST /api/ai/chat
// @desc    AI tutor chat
router.post('/chat', protect, async (req, res) => {
  try {
    const { message, context, history = [] } = req.body;

    const systemPrompt = `You are a helpful AI tutor for a quiz learning platform. Help students understand concepts, explain answers, and guide their learning. Be encouraging, clear, and educational. Keep responses concise (2-4 sentences unless more detail is needed).`;

    const messages = [
      ...history.slice(-10).map(h => ({
        role: h.role,
        content: h.content
      })),
      {
        role: 'user',
        content: context ? `Context: ${context}\n\nQuestion: ${message}` : message
      }
    ];

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 500,
        system: systemPrompt,
        messages
      })
    });

    const data = await response.json();
    const reply = data.content[0].text;

    res.json({ success: true, reply });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
