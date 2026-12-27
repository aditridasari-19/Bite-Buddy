import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchRestaurantById, fetchRestaurantMenu } from '../services/restaurantService';
import FoodCard from '../components/FoodCard';
import OrderFoodModal from '../components/OrderFoodModal';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

function RestaurantDetails() {
  const { id } = useParams();

  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function loadRestaurant() {
    setLoading(true);
    setError('');
    Promise.all([fetchRestaurantById(id), fetchRestaurantMenu(id)])
      .then(([restData, menuData]) => {
        setRestaurant(restData);
        setMenu(menuData);
      })
      .catch(() => setError('Could not load this restaurant menu.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadRestaurant();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) return <Loading message="Loading menu..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadRestaurant} />;
  if (!restaurant) return null;

  return (
    <div className="page-stack">
      <Link to="/restaurants" className="muted-link">
        ← Back to Menus
      </Link>

      <div className="restaurant-banner">
        <img src={restaurant.imageUrl} alt={restaurant.name} />
        <div className="restaurant-banner-info">
          <div className="card-title-row">
            <h1>{restaurant.name}</h1>
            <span className={`status-badge ${restaurant.open ? 'open' : 'closed'}`}>
              {restaurant.open ? (restaurant.open24Hours ? 'Open 24/7' : 'Open') : 'Closed'}
            </span>
          </div>
          <p className="muted-text">{restaurant.description}</p>
          <div className="banner-meta">
            <span>★ {restaurant.rating}</span>
            <span>{restaurant.cuisine}</span>
            <span>{restaurant.estimatedDeliveryMinutes} mins</span>
            <span>Min ₹{restaurant.minimumOrderAmount}</span>
          </div>
          {restaurant.fssaiLicense && (
            <div className="hygiene-panel">
              <strong>Hygiene Info:</strong> FSSAI {restaurant.fssaiLicense} •{' '}
              {restaurant.hygieneNote}
              {restaurant.tamperEvidentPackaging && ' • Tamper-evident packaging'}
            </div>
          )}
          <p className="muted-small">
            Tap any dish below to <strong>Order Now</strong>, add to <strong>MealPass</strong>,{' '}
            schedule with <strong>TimeLock</strong>, or start a <strong>Group Order</strong>.
          </p>
        </div>
      </div>

      {notice && <div className="alert-success">{notice}</div>}

      <section>
        <h2 style={{ marginBottom: 14 }}>Menu ({menu.length} items)</h2>
        {!restaurant.open && (
          <div className="alert-error" style={{ marginBottom: 16 }}>
            This restaurant is currently closed and not accepting orders.
          </div>
        )}
        <div className="card-grid">
          {menu.map((food) => (
            <FoodCard
              key={food.id}
              food={food}
              buttonLabel="Order"
              onSelect={(f) => setSelectedFood(f)}
            />
          ))}
        </div>
      </section>

      {selectedFood && (
        <OrderFoodModal
          food={selectedFood}
          restaurant={restaurant}
          onClose={() => setSelectedFood(null)}
          onSuccess={(msg) => {
            setNotice(msg);
            setTimeout(() => setNotice(''), 3500);
          }}
        />
      )}
    </div>
  );
}

export default RestaurantDetails;
