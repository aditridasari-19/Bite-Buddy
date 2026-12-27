import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchRestaurantById, fetchRestaurantMenu } from '../services/restaurantService';
import { useCart } from '../context/CartContext';
import FoodCard from '../components/FoodCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

function RestaurantDetails() {
  const { id } = useParams();
  const { addItem } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([fetchRestaurantById(id), fetchRestaurantMenu(id)])
      .then(([restData, menuData]) => {
        setRestaurant(restData);
        setMenu(menuData);
      })
      .catch(() => setError('Could not load this restaurant menu.'))
      .finally(() => setLoading(false));
  }, [id]);

  function handleAddToCart(food) {
    if (!restaurant.open) {
      setError('This restaurant is currently closed.');
      return;
    }
    const added = addItem(food, restaurant);
    if (added) {
      setNotice(`Added ${food.name} to your cart!`);
      setTimeout(() => setNotice(''), 2500);
    }
  }

  if (loading) return <Loading message="Loading menu..." />;
  if (error) return <ErrorMessage message={error} />;
  if (!restaurant) return null;

  return (
    <div className="page-stack">
      <Link to="/restaurants" className="muted-link">
        ← Back to Restaurants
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
          <p>{restaurant.description}</p>
          <div className="banner-meta">
            <span>★ {restaurant.rating}</span>
            <span>🍽 {restaurant.cuisine}</span>
            <span>⏱ {restaurant.estimatedDeliveryMinutes} mins</span>
            <span>Min Order ₹{restaurant.minimumOrderAmount}</span>
          </div>
          {restaurant.fssaiLicense && (
            <div className="hygiene-panel">
              <strong>Hygiene Info:</strong> FSSAI {restaurant.fssaiLicense} •{' '}
              {restaurant.hygieneNote}
              {restaurant.tamperEvidentPackaging && ' • Tamper-evident packaging'}
            </div>
          )}
          <div className="banner-actions">
            <Link to={`/groups?restaurantId=${restaurant.id}`} className="btn btn-primary btn-sm">
              👥 Start a Group Order
            </Link>
            <Link to={`/timelock?restaurantId=${restaurant.id}`} className="btn btn-secondary btn-sm">
              ⏰ Schedule for Later
            </Link>
          </div>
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
            <FoodCard key={food.id} food={food} onAddToCart={handleAddToCart} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default RestaurantDetails;
