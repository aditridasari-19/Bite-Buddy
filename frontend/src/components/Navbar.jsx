import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useMealPlan } from '../context/MealPlanContext';
import { BiteLogoMark } from './FoodDoodles';

// Simplified, focused navigation centered around one unified ordering experience.
// Regular Orders, MealPass, TimeLock, and Group Orders all live under Explore + Orders.
function Navbar() {
  const { user } = useAuth();
  const { totalItems } = useCart();
  const { draftDays } = useMealPlan();

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand">
            <BiteLogoMark size={36} />
            <span>BiteBuddy</span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" className="nav-link" end>Explore</NavLink>
            <NavLink to="/restaurants" className="nav-link">Menus</NavLink>
            <NavLink to="/mealpass" className="nav-link">
              MealPass{draftDays.length > 0 ? ` (${draftDays.length})` : ''}
            </NavLink>
            <NavLink to="/orders" className="nav-link">My Orders</NavLink>
            <NavLink to={user ? '/profile' : '/login'} className="nav-link">
              {user ? user.name.split(' ')[0] : 'Login'}
            </NavLink>
          </nav>

          <Link to="/cart" className="nav-cart">
            Cart{totalItems > 0 ? ` (${totalItems})` : ''}
          </Link>
        </div>
      </header>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <NavLink to="/" className="mobile-nav-link" end><span>Explore</span></NavLink>
        <NavLink to="/restaurants" className="mobile-nav-link"><span>Menus</span></NavLink>
        <NavLink to="/mealpass" className="mobile-nav-link">
          <span>Pass{draftDays.length > 0 ? `(${draftDays.length})` : ''}</span>
        </NavLink>
        <NavLink to="/orders" className="mobile-nav-link"><span>Orders</span></NavLink>
        <NavLink to={user ? '/profile' : '/login'} className="mobile-nav-link">
          <span>{user ? 'Profile' : 'Login'}</span>
        </NavLink>
      </nav>
    </>
  );
}

export default Navbar;
