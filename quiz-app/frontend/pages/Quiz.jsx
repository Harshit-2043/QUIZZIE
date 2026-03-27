import { useEffect, useState } from "react";
import axios from "axios";
import QuestionCard from "../components/QuestionCard";

export default function Quiz() {
  const [questions, setQuestions] = useState([]);
  const [score, setScore] = useState(0);

  useEffect(() => {
    axios.get("http://localhost:5000/quiz")
      .then(res => setQuestions(res.data));
  }, []);

  const handleAnswer = (selected, correct) => {
    if (selected === correct) {
      setScore(prev => prev + 1);
    }
  };

  return (
    <div>
      <h2>Score: {score}</h2>
      {questions.map((q, i) => (
        <QuestionCard
          key={i}
          question={q.question}
          options={q.options}
          onAnswer={(ans) => handleAnswer(ans, q.answer)}
        />
      ))}
    </div>
  );
}