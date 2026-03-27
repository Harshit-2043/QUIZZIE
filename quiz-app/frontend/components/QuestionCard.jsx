export default function QuestionCard({ question, options, onAnswer }) {
  return (
    <div>
      <h3>{question}</h3>
      {options.map((opt, i) => (
        <button key={i} onClick={() => onAnswer(opt)}>
          {opt}
        </button>
      ))}
    </div>
  );
}