import React from 'react';
import { Link } from 'react-router-dom';

function RestaurantCard({ restaurant }) {
  return (
    <Link to={`/restaurants/${restaurant.id}`} className="restaurant-card">
      <div className="card-image-wrap">
        <img
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="card-image"
        />
        <span className={`status-badge ${restaurant.open ? 'open' : 'closed'}`}>
          {restaurant.open ? (restaurant.open24Hours ? 'Open 24/7' : 'Open') : 'Closed'}
        </span>
      </div>

      <div className="card-body">
        <div className="card-title-row">
          <h3>{restaurant.name}</h3>
          <span className="rating-badge">★ {restaurant.rating}</span>
        </div>

        <p className="muted-text">{restaurant.cuisine}</p>

        <div className="card-meta">
          <span>⏱ {restaurant.estimatedDeliveryMinutes} mins</span>
          <span>Min ₹{restaurant.minimumOrderAmount}</span>
        </div>

        {restaurant.fssaiLicense && (
          <div className="hygiene-tag">
            FSSAI: {restaurant.fssaiLicense}
            {restaurant.tamperEvidentPackaging ? ' • Sealed Pack' : ''}
          </div>
        )}
      </div>
    </Link>
  );
}

export default RestaurantCard;
