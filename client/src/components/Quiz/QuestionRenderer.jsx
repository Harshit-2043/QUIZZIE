import React from 'react';

export const QuestionRenderer = ({ question, response, onChange }) => {
  if (!question) return null;

  if (question.type === 'mcq') {
    return (
      <div className="question-container">
        <h2 className="question-text">{question.text}</h2>
        <p className="question-points">Points: {question.points}</p>

        <div className="options-container">
          {question.options.map((option, idx) => (
            <label key={idx} className="option-label">
              <input
                type="radio"
                name={`question-${question._id}`}
                value={option.text}
                checked={response === option.text}
                onChange={(e) => onChange(e.target.value)}
              />
              <span className="option-text">{option.text}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (question.type === 'truefalse') {
    return (
      <div className="question-container">
        <h2 className="question-text">{question.text}</h2>
        <p className="question-points">Points: {question.points}</p>

        <div className="options-container truefalse">
          {question.options.map((option, idx) => (
            <label key={idx} className="option-label">
              <input
                type="radio"
                name={`question-${question._id}`}
                value={option.text}
                checked={response === option.text}
                onChange={(e) => onChange(e.target.value)}
              />
              <span className="option-text">{option.text}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  return <div>Unknown question type</div>;
};
