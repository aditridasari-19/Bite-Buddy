import React from 'react';
import { Link } from 'react-router-dom';

// Simple placeholder component for routes that will be built in upcoming phases.
function ComingSoon({ title, phase, description }) {
  return (
    <div className="placeholder-box" style={{ marginTop: 24 }}>
      <span className="pill" style={{ marginBottom: 14, display: 'inline-block' }}>
        Scheduled for {phase}
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      <Link to="/" className="btn btn-primary">
        Back to Home
      </Link>
    </div>
  );
}

export default ComingSoon;
