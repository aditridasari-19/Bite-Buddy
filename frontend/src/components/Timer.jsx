import React, { useEffect, useState } from 'react';

// Counts down using the backend's stored expiryTime timestamp.
// Because it compares against expiryTime instead of starting from "15:00",
// refreshing the browser does NOT reset the timer.
function Timer({ expiryTime, onExpire }) {
  function calcSecondsLeft() {
    if (!expiryTime) return 0;
    const diffMs = new Date(expiryTime).getTime() - Date.now();
    return Math.max(0, Math.floor(diffMs / 1000));
  }

  const [secondsLeft, setSecondsLeft] = useState(calcSecondsLeft);

  useEffect(() => {
    setSecondsLeft(calcSecondsLeft());
    const interval = setInterval(() => {
      const next = calcSecondsLeft();
      setSecondsLeft(next);
      if (next === 0 && onExpire) {
        onExpire();
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiryTime]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <span className={`timer-pill ${secondsLeft < 120 ? 'urgent' : ''}`}>
      ⏱ {secondsLeft === 0 ? 'EXPIRED' : `${mins}:${secs} left`}
    </span>
  );
}

export default Timer;
