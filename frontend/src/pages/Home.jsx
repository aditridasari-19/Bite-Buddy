import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { fetchRestaurants, fetchFoodItems } from '../services/restaurantService';
import { useAuth } from '../context/AuthContext';
import RestaurantCard from '../components/RestaurantCard';
import FoodCard from '../components/FoodCard';
import OrderFoodModal from '../components/OrderFoodModal';
import { CategoryDoodle, LoadingFoodIllustration } from '../components/FoodDoodles';

const CATEGORIES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
  'Beverages',
  'Midnight Meals',
];

function Home() {
  const { user } = useAuth();
  const [searchText, setSearchText] = useState('');
  const [backendOnline, setBackendOnline] = useState(null);
  const [openRestaurants, setOpenRestaurants] = useState([]);
  const [specials, setSpecials] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const navigate = useNavigate();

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
      {/* Playful Lime Hero Banner inspired by reference */}
      <section className="hero">
        <div>
          <div className="location-pill">
            Deliver to: {user ? user.hostelName : 'Hostel / PG • Local Area'}
          </div>
          <h1>
            {user ? `Hey ${user.name.split(' ')[0]}, ready to munch?` : 'Good Food. Fair Prices. Anytime.'}
          </h1>
          <p>
            Affordable, hygienic food ordering built for hostel residents, PG
            users, and students. Order together, plan meals, or lock in your delivery time.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search food..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <button type="submit" className="search-circle-btn" aria-label="Search food">
              🔍
            </button>
          </form>
        </div>

        <div className="hero-art">
          <LoadingFoodIllustration size={185} />
          <div className="hero-quick-stats">
            <div className="hero-stat-card">
              <strong>Together</strong>
              <span>Split bills & save up to 10%</span>
            </div>
            <div className="hero-stat-card">
              <strong>MealPass</strong>
              <span>3, 5, or 7-day meal plans</span>
            </div>
          </div>
        </div>
      </section>

      {/* Backend Connection Status */}
      <div className="backend-status">
        <div>
          <span className={`status-dot ${backendOnline ? 'online' : 'offline'}`} />
          {backendOnline === null && 'Checking kitchen connection...'}
          {backendOnline === true && 'Kitchen online — Spring Boot & MySQL connected!'}
          {backendOnline === false && 'Backend offline — start Spring Boot on port 8080 to load live menus.'}
        </div>
        <span className="pill">BiteBuddy</span>
      </div>

      {/* Category Doodle Strip */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2>Categories</h2>
            <p>Pick a craving and start munching.</p>
          </div>
          <Link to="/restaurants" className="see-more-link">
            See more
          </Link>
        </div>

        <div className="category-grid">
          {CATEGORIES.map((name) => (
            <Link
              key={name}
              to={`/restaurants?category=${encodeURIComponent(name)}`}
              className="category-card"
            >
              <CategoryDoodle name={name} size={46} />
              <span>{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Three Special Features as Playful Lime / White / Orange Bento Blocks */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2>Why BiteBuddy?</h2>
            <p>Three smart ways to order around your schedule and budget.</p>
          </div>
        </div>

        <div className="bento-grid">
          <div className="bento-card">
            <span className="feature-badge">Group Orders</span>
            <h3>BiteBuddy Together</h3>
            <p>
              Combine orders with friends and neighbors, unlock up to 10% off,
              and get clear individual bills for everyone.
            </p>
            <Link to="/groups" className="btn btn-secondary">
              Explore Groups
            </Link>
          </div>

          <div className="bento-card cream">
            <span className="feature-badge orange">Subscriptions</span>
            <h3>BiteBuddy MealPass</h3>
            <p>
              Book your favorite meal for 3, 5, or 7 days with simple automatic
              pricing: Daily Price × Number of Days.
            </p>
            <Link to="/mealpass" className="btn btn-primary">
              Plan Your Meals
            </Link>
          </div>

          <div className="bento-card orange">
            <span className="feature-badge">Scheduled</span>
            <h3>BiteBuddy TimeLock</h3>
            <p>
              Order now and schedule delivery 30 minutes to 5 hours later so
              your food arrives right when you want it.
            </p>
            <Link to="/timelock" className="btn btn-primary">
              Schedule Order
            </Link>
          </div>
        </div>
      </section>

      {/* Budget Finder */}
      <section className="section">
        <div className="info-grid">
          <div className="card">
            <h3>Budget Finder</h3>
            <p className="muted-text">Filter tasty meals that fit your daily budget.</p>
            <div className="budget-pills">
              <Link to="/restaurants?maxPrice=50" className="pill">Under ₹50</Link>
              <Link to="/restaurants?maxPrice=100" className="pill">Under ₹100</Link>
              <Link to="/restaurants?maxPrice=150" className="pill">Under ₹150</Link>
            </div>
          </div>

          <div className="card">
            <h3>Today&apos;s Specials</h3>
            <p className="muted-text">Freshly discounted combos loaded straight from MySQL.</p>
          </div>

          <div className="card">
            <h3>24/7 Cravings</h3>
            <p className="muted-text">Late-night snacks and drinks ready whenever mess timings end.</p>
          </div>
        </div>
      </section>

      {/* Popular Open Restaurants */}
      <section className="section">
        <div className="section-header">
          <div>
            <h2>Popular Open Restaurants</h2>
            <p>Ready to cook and deliver right now.</p>
          </div>
          <Link to="/restaurants" className="btn btn-primary btn-sm">
            See more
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
            <h3>No live restaurants loaded yet</h3>
            <p>Start the Spring Boot backend on port 8080 to see open kitchens and menus.</p>
          </div>
        )}
      </section>

      {/* Today's Specials */}
      {specials.length > 0 && (
        <section className="section">
          <div className="section-header">
            <div>
              <h2>Today&apos;s Special Bites</h2>
              <p>Fresh picks loved by hostel and PG foodies.</p>
            </div>
          </div>
          <div className="card-grid">
            {specials.map((food) => (
              <FoodCard
                key={food.id}
                food={food}
                buttonLabel="Order"
                onSelect={(f) => setSelectedFood(f)}
              />
            ))}
          </div>
        </section>
      )}

      {selectedFood && (
        <OrderFoodModal
          food={selectedFood}
          restaurant={selectedFood.restaurant}
          onClose={() => setSelectedFood(null)}
        />
      )}
    </div>
  );
}

export default Home;
