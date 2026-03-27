const Quiz = require("../models/Quiz");

exports.getQuiz = async (req, res) => {
  const questions = await Quiz.find();
  res.json(questions);
};