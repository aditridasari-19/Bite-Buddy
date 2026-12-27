import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchRestaurants, fetchFoodItems } from '../services/restaurantService';
import RestaurantCard from '../components/RestaurantCard';
import FoodCard from '../components/FoodCard';
import OrderFoodModal from '../components/OrderFoodModal';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

const CATEGORY_OPTIONS = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Beverages', 'Midnight Meals'];

function RestaurantList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [openOnly, setOpenOnly] = useState(false);
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openOnly, category, maxPrice]);

  async function loadData(searchTerm = search) {
    setLoading(true);
    setError('');
    try {
      const [restData, foodData] = await Promise.all([
        fetchRestaurants({ openOnly, search: searchTerm }),
        fetchFoodItems({
          search: searchTerm,
          category: category === 'All' ? '' : category,
          maxPrice,
        }),
      ]);
      setRestaurants(restData);
      setFoods(foodData);
    } catch {
      setError('Could not load restaurants right now. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    const nextParams = {};
    if (search.trim()) nextParams.search = search.trim();
    if (category !== 'All') nextParams.category = category;
    if (maxPrice) nextParams.maxPrice = maxPrice;
    setSearchParams(nextParams);
    loadData(search.trim());
  }

  function handleClearFilters() {
    setSearch('');
    setCategory('All');
    setMaxPrice('');
    setOpenOnly(false);
    setSearchParams({});
    loadData('');
  }

  return (
    <div className="page-stack">
      <div className="section-header">
        <div>
          <h1>Restaurants & Campus Food</h1>
          <p>Search by restaurant, dish name, category, or student budget.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearFilters}>
          Reset Filters
        </button>
      </div>

      {/* Filter Bar */}
      <div className="filter-panel">
        <form className="search-row" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Search Veg Thali, Biryani, Dosa, or restaurant..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        <div className="filter-row">
          <div className="chip-group">
            {CATEGORY_OPTIONS.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="chip-group">
            {['50', '100', '150'].map((price) => (
              <button
                key={price}
                type="button"
                className={`chip orange ${maxPrice === price ? 'active' : ''}`}
                onClick={() => setMaxPrice(maxPrice === price ? '' : price)}
              >
                Under ₹{price}
              </button>
            ))}
            <button
              type="button"
              className={`chip ${openOnly ? 'active' : ''}`}
              onClick={() => setOpenOnly(!openOnly)}
            >
              Open Only
            </button>
          </div>
        </div>
      </div>

      <ErrorMessage message={error} />
      {loading && <Loading message="Loading restaurants and dishes..." />}

      {!loading && !error && (
        <>
          <section className="section">
            <h2 style={{ marginBottom: 14 }}>Restaurants ({restaurants.length})</h2>
            {restaurants.length === 0 ? (
              <div className="placeholder-box">
                <h3>No restaurants found</h3>
                <p>Try clearing your search or turning off the Open Only filter.</p>
              </div>
            ) : (
              <div className="card-grid">
                {restaurants.map((rest) => (
                  <RestaurantCard key={rest.id} restaurant={rest} />
                ))}
              </div>
            )}
          </section>

          <section className="section">
            <h2 style={{ marginBottom: 14 }}>
              Matching Dishes ({foods.length})
              {maxPrice && <span className="muted-small"> • Under ₹{maxPrice}</span>}
              {category !== 'All' && <span className="muted-small"> • {category}</span>}
            </h2>
            {foods.length === 0 ? (
              <div className="placeholder-box">
                <h3>No dishes match your filter</h3>
                <p>Try a different category or higher budget limit.</p>
              </div>
            ) : (
              <div className="card-grid">
                {foods.map((food) => (
                  <FoodCard
                    key={food.id}
                    food={food}
                    buttonLabel="Order"
                    onSelect={(f) => setSelectedFood(f)}
                  />
                ))}
              </div>
            )}
          </section>
        </>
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

export default RestaurantList;
