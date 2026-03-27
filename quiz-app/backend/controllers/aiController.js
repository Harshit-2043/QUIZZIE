const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.generateQuiz = async (req, res) => {
  try {
    const { topic } = req.body;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const result = await model.generateContent(
      `Generate 5 MCQ questions on ${topic} in pure JSON array format ONLY. No markdown, no explanation.`
    );

    let text = result.response.text();


    text = text.replace(/```json|```/g, "");

    const quiz = JSON.parse(text);

    res.json({ quiz });
  } catch (err) {
    console.log(err);
    res.json({ error: err.message });
  }
};