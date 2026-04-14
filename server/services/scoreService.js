export const calculateScore = (responses, questions) => {
  let correctCount = 0;
  let totalPoints = 0;
  let earnedPoints = 0;

  responses.forEach((response) => {
    const question = questions.find(q => q._id.toString() === response.questionId.toString());
    if (!question) return;

    totalPoints += question.points;
    
    if (response.isCorrect) {
      correctCount++;
      earnedPoints += question.points;
    }
  });

  const percentage = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;

  return {
    score: earnedPoints,
    totalPoints,
    percentage: Math.round(percentage * 100) / 100,
    correctAnswers: correctCount,
    totalQuestions: responses.length
  };
};

export const getWeakAreas = (responses, questions) => {
  const weakAreas = {};

  responses.forEach((response) => {
    if (!response.isCorrect) {
      const question = questions.find(q => q._id.toString() === response.questionId.toString());
      if (question) {
        weakAreas[question.text] = (weakAreas[question.text] || 0) + 1;
      }
    }
  });

  return Object.entries(weakAreas)
    .map(([question, count]) => ({ question, incorrectCount: count }))
    .sort((a, b) => b.incorrectCount - a.incorrectCount);
};

export const calculateAnalytics = (quizResults) => {
  if (quizResults.length === 0) {
    return {
      totalAttempts: 0,
      averageScore: 0,
      highestScore: 0,
      lowestScore: 0,
      passCount: 0,
      failCount: 0
    };
  }

  const total = quizResults.length;
  const scores = quizResults.map(r => r.percentage);
  const avgScore = scores.reduce((a, b) => a + b) / total;
  const passCount = quizResults.filter(r => r.isPass).length;

  return {
    totalAttempts: total,
    averageScore: Math.round(avgScore * 100) / 100,
    highestScore: Math.max(...scores),
    lowestScore: Math.min(...scores),
    passCount,
    failCount: total - passCount
  };
};
