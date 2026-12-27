import React from 'react';
import { Link } from 'react-router-dom';
import { LostBiteIllustration } from '../components/FoodDoodles';

// Playful 404 page matching BiteBuddy's cream + lime green visual theme.
function NotFound() {
  return (
    <div className="bb-notfound">
      <LostBiteIllustration size={210} />

      <h1>
        Oops! This <span className="highlight-lime">bite</span> went missing!
      </h1>

      <p className="bb-notfound-sub">
        Looks like we couldn&apos;t find what you&apos;re looking for.
      </p>

      <Link to="/" className="btn btn-primary btn-lg">
        Back to Home
      </Link>

      <p className="bb-notfound-note">
        Don&apos;t worry, there&apos;s plenty more to munch on!
      </p>
    </div>
  );
}

export default NotFound;
