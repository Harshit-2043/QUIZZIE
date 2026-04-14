import React, { useState, useEffect } from 'react';

export const QuizTimer = ({ minutes, onTimeExpired }) => {
  const [timeLeft, setTimeLeft] = useState(minutes * 60); // Convert to seconds
  const [isWarning, setIsWarning] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeExpired();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1;
        if (newTime <= 300) { // 5 minutes warning
          setIsWarning(true);
        }
        if (newTime <= 0) {
          onTimeExpired();
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onTimeExpired]);

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  return (
    <div className={`timer ${isWarning ? 'warning' : ''}`}>
      <span className="timer-label">Time Remaining:</span>
      <span className="timer-value">
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </span>
    </div>
  );
};
