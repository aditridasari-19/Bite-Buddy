import React, { useEffect, useState } from 'react';
import { BiteLogoMark, LoadingFoodIllustration } from './FoodDoodles';

const FUN_MESSAGES = [
  'Cooking something delicious...',
  'Your bites are getting ready!',
  'Almost ready to serve!',
];

// Custom branded BiteBuddy loading screen with playful animated food doodles.
// Supports both inline section loading and full-screen page transition loading.
function Loading({ message, fullScreen = false }) {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    if (message) return undefined;
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % FUN_MESSAGES.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [message]);

  const activeMessage = message || FUN_MESSAGES[msgIndex];

  return (
    <div className={fullScreen ? 'bb-loader-fullscreen' : 'bb-loader-card'} role="status" aria-live="polite">
      <div className="bb-loader-brand">
        <BiteLogoMark size={38} />
        <span>BiteBuddy</span>
      </div>

      <LoadingFoodIllustration size={fullScreen ? 200 : 150} />

      <h3 className="bb-loader-title">{activeMessage}</h3>

      <div className="bb-progress-track" aria-hidden="true">
        <div className="bb-progress-fill" />
      </div>
    </div>
  );
}

export default Loading;
