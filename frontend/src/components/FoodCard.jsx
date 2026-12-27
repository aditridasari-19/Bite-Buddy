import React from 'react';

function FoodCard({ food, onAddToCart, onSelect, buttonLabel = 'Order' }) {
  const hasDiscount = Number(food.dailyDiscount) > 0;
  const finalPrice = hasDiscount
    ? Number(food.price) - Number(food.dailyDiscount)
    : Number(food.price);

  function handlePrimaryClick() {
    if (onSelect) {
      onSelect(food);
    } else if (onAddToCart) {
      onAddToCart(food);
    }
  }

  return (
    <div className="food-card">
      <div className="card-image-wrap" onClick={handlePrimaryClick} style={{ cursor: 'pointer' }}>
        <img src={food.imageUrl} alt={food.name} className="card-image" />
        {hasDiscount && (
          <span className="discount-badge">Save ₹{food.dailyDiscount}</span>
        )}
      </div>

      <div className="card-body">
        <div className="card-title-row">
          <h3>{food.name}</h3>
          <span className="muted-small">{food.portionSize}</span>
        </div>

        <p className="muted-text">{food.description}</p>

        <div className="food-footer">
          <div className="price-group">
            <strong className="price">₹{finalPrice.toFixed(0)}</strong>
            {hasDiscount && (
              <span className="price-strike">₹{Number(food.price).toFixed(0)}</span>
            )}
          </div>

          {food.available ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handlePrimaryClick}
            >
              {buttonLabel}
            </button>
          ) : (
            <span className="unavailable-pill">Unavailable</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default FoodCard;
