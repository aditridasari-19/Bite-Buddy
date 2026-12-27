import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { fetchRestaurants, fetchFoodItems } from '../services/restaurantService';
import { useAuth } from '../context/AuthContext';
import RestaurantCard from '../components/RestaurantCard';
import FoodCard from '../components/FoodCard';

const CATEGORIES = [
  { name: 'Breakfast', emoji: '🥞' },
  { name: 'Lunch', emoji: '🍛' },
  { name: 'Dinner', emoji: '🍲' },
  { name: 'Snacks', emoji: '🥪' },
  { name: 'Beverages', emoji: '☕' },
  { name: 'Midnight Meals', emoji: '🌙' },
];

function Home() {
  const { user } = useAuth();
  const [searchText, setSearchText] = useState('');
  const [backendOnline, setBackendOnline] = useState(null);
  const [openRestaurants, setOpenRestaurants] = useState([]);
  const [specials, setSpecials] = useState([]);
  const navigate = useNavigate();

  // Check backend health and load live open restaurants + today's specials
  useEffect(() => {
    api
      .get('/health')
      .then(() => {
        setBackendOnline(true);
        return Promise.all([
          fetchRestaurants({ openOnly: true }),
          fetchFoodItems({ specialsOnly: true }),
        ]);
      })
      .then(([restData, specialData]) => {
        if (restData) setOpenRestaurants(restData.slice(0, 3));
        if (specialData) setSpecials(specialData.slice(0, 3));
      })
      .catch(() => setBackendOnline(false));
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    const trimmed = searchText.trim();
    if (trimmed) {
      navigate(`/restaurants?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/restaurants');
    }
  }

  return (
    <div>
      {/* Hero Banner */}
      <section className="hero">
        <div>
          <div className="location-pill">
            📍 {user ? `${user.hostelName} • ${user.collegeName}` : 'Hostel / PG Delivery • Campus Area'}
          </div>
          <h1>
            {user ? `Hi ${user.name.split(' ')[0]}, hungry?` : 'Good Food. Fair Prices. Anytime.'}
          </h1>
          <p>
            Welcome to BiteBuddy — affordable, hygienic food ordering designed
            for college students. Order together, plan meals, or schedule deliveries.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search for Veg Thali, Biryani, Dosa, or a restaurant..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </form>
        </div>

        <div className="hero-visual">
          <div className="hero-stat-card">
            <strong>Together</strong>
            <span>Split bills & unlock up to 10% group discount</span>
          </div>
          <div className="hero-stat-card">
            <strong>MealPass</strong>
            <span>Book 3, 5, or 7 days with daily discounts</span>
          </div>
          <div className="hero-stat-card">
            <strong>TimeLock</strong>
            <span>Schedule delivery 30 mins to 5 hours ahead</span>
          </div>
          <div className="hero-stat-card">
            <strong>24/7 Ready</strong>
            <span>Late-night cravings beyond mess timings</span>
          </div>
        </div>
      </section>

      {/* Backend Connection Status */}
      <div className="backend-status">
        <div>
          <span className={`status-dot ${backendOnline ? 'online' : 'offline'}`} />
          {backendOnline === null && 'Checking Spring Boot backend connection...'}
          {backendOnline === true && 'Connected to Spring Boot backend (localhost:8080)'}
          {backendOnline === false &&
            'Backend not connected yet — start Spring Boot on port 8080 after installing Java, Maven, and MySQL.'}
        </div>
        <span className="pill">Phase 3</span>
      </div>

      {/* Food Categories */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2>Food Categories</h2>
            <p>Pick a meal time to explore student-friendly dishes.</p>
          </div>
          <Link to="/restaurants" className="btn btn-secondary">
            View All
          </Link>
        </div>

        <div className="category-grid">
          {CATEGORIES.map((category) => (
            <Link
              key={category.name}
              to={`/restaurants?category=${encodeURIComponent(category.name)}`}
              className="category-card"
            >
              <span className="category-emoji">{category.emoji}</span>
              <span>{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Three Unique Features */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2>Special Student Features</h2>
            <p>Built specifically to solve hostel and PG food problems.</p>
          </div>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <span className="feature-badge">Special Feature 1</span>
            <h3>👥 BiteBuddy Together</h3>
            <p>
              Combine orders with students from other hostels at the same
              restaurant, unlock group discounts, and get individual bills.
            </p>
            <Link to="/groups" className="btn btn-primary">
              Explore Group Orders
            </Link>
          </div>

          <div className="feature-card">
            <span className="feature-badge orange">Special Feature 2</span>
            <h3>📅 BiteBuddy MealPass</h3>
            <p>
              Book your favorite meal for 3, 5, or 7 days. Regular price stays
              transparent while daily discounts are tracked separately.
            </p>
            <Link to="/mealpass" className="btn btn-primary">
              Plan Your Meals
            </Link>
          </div>

          <div className="feature-card">
            <span className="feature-badge">Special Feature 3</span>
            <h3>⏰ BiteBuddy TimeLock</h3>
            <p>
              Order now and schedule delivery between 30 minutes and 5 hours
              later so food arrives right after class.
            </p>
            <Link to="/timelock" className="btn btn-primary">
              Schedule an Order
            </Link>
          </div>
        </div>
      </section>

      {/* Budget Finder */}
      <section className="section">
        <div className="info-grid">
          <div className="card">
            <h3>💰 Budget-Friendly Finder</h3>
            <p>Quickly filter tasty meals that fit a student pocket.</p>
            <div className="budget-pills">
              <Link to="/restaurants?maxPrice=50" className="pill">Under ₹50</Link>
              <Link to="/restaurants?maxPrice=100" className="pill">Under ₹100</Link>
              <Link to="/restaurants?maxPrice=150" className="pill">Under ₹150</Link>
            </div>
          </div>

          <div className="card">
            <h3>🔥 Today's Special Offers</h3>
            <p>Daily discounted dishes loaded directly from MySQL.</p>
          </div>

          <div className="card">
            <h3>🌙 24/7 Food Availability</h3>
            <p>Night Owl 24/7 Canteen stays open for exam-night snacks and beverages.</p>
          </div>
        </div>
      </section>

      {/* Popular Open Restaurants */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2>Popular Open Restaurants</h2>
            <p>Only restaurants currently accepting orders appear here.</p>
          </div>
          <Link to="/restaurants" className="btn btn-secondary btn-sm">
            See All
          </Link>
        </div>

        {openRestaurants.length > 0 ? (
          <div className="card-grid">
            {openRestaurants.map((rest) => (
              <RestaurantCard key={rest.id} restaurant={rest} />
            ))}
          </div>
        ) : (
          <div className="placeholder-box">
            <h3>Start Spring Boot + MySQL to load live restaurants</h3>
            <p>Once the backend is running on port 8080, open restaurants and daily specials will appear here automatically.</p>
          </div>
        )}
      </section>

      {/* Today's Specials */}
      {specials.length > 0 && (
        <section className="section">
          <div className="section-header">
            <div>
              <h2>Today's Special Offers</h2>
              <p>Limited daily discounts — regular prices are always shown clearly.</p>
            </div>
          </div>
          <div className="card-grid">
            {specials.map((food) => (
              <FoodCard
                key={food.id}
                food={food}
                buttonLabel="View Menu"
                onAddToCart={() => navigate(`/restaurants/${food.restaurant.id}`)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default Home;
