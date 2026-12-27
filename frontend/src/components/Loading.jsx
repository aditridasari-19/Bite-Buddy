import React from 'react';

function Loading({ message = 'Loading...' }) {
  return (
    <div className="state-box">
      <div className="spinner" />
      <p>{message}</p>
    </div>
  );
}

export default Loading;
