import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function Navbar() {
  const { user } = useAuth();
  const { totalItems } = useCart();

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand">
            <span className="brand-icon">🍱</span>
            <span>BiteBuddy</span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" className="nav-link" end>Home</NavLink>
            <NavLink to="/restaurants" className="nav-link">Restaurants</NavLink>
            <NavLink to="/groups" className="nav-link">Group Orders</NavLink>
            <NavLink to="/mealpass" className="nav-link">MealPass</NavLink>
            <NavLink to="/timelock" className="nav-link">TimeLock</NavLink>
            <NavLink to="/orders" className="nav-link">My Orders</NavLink>
            <NavLink to={user ? '/profile' : '/login'} className="nav-link">
              {user ? user.name.split(' ')[0] : 'Login'}
            </NavLink>
          </nav>

          <Link to="/cart" className="nav-cart">
            🛒 Cart {totalItems > 0 && `(${totalItems})`}
          </Link>
        </div>
      </header>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <NavLink to="/" className="mobile-nav-link" end><span>🏠</span><span>Home</span></NavLink>
        <NavLink to="/restaurants" className="mobile-nav-link"><span>🍽️</span><span>Food</span></NavLink>
        <NavLink to="/groups" className="mobile-nav-link"><span>👥</span><span>Groups</span></NavLink>
        <NavLink to="/cart" className="mobile-nav-link">
          <span>🛒</span><span>Cart{totalItems > 0 ? ` (${totalItems})` : ''}</span>
        </NavLink>
        <NavLink to={user ? '/profile' : '/login'} className="mobile-nav-link">
          <span>👤</span><span>{user ? 'Profile' : 'Login'}</span>
        </NavLink>
      </nav>
    </>
  );
}

export default Navbar;
