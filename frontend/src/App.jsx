import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import RestaurantList from './pages/RestaurantList';
import RestaurantDetails from './pages/RestaurantDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import MyOrders from './pages/MyOrders';
import OrderDetails from './pages/OrderDetails';
import GroupOrders from './pages/GroupOrders';
import GroupRoom from './pages/GroupRoom';
import IndividualBills from './pages/IndividualBills';
import MealPass from './pages/MealPass';
import TimeLock from './pages/TimeLock';
import ComingSoon from './pages/ComingSoon';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="app-layout">
            <Navbar />

            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/restaurants" element={<RestaurantList />} />
                <Route path="/restaurants/:id" element={<RestaurantDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order-confirmation/:id" element={<OrderConfirmation />} />
                <Route path="/orders" element={<MyOrders />} />
                <Route path="/orders/:id" element={<OrderDetails />} />
                <Route path="/orders/:id/bills" element={<IndividualBills />} />
                <Route path="/groups" element={<GroupOrders />} />
                <Route path="/groups/:id" element={<GroupRoom />} />
                <Route path="/mealpass" element={<MealPass />} />
                <Route path="/timelock" element={<TimeLock />} />
                <Route
                  path="*"
                  element={
                    <ComingSoon
                      title="404 — Page Not Found"
                      phase="BiteBuddy"
                      description="Sorry, we couldn't find the page you were looking for."
                    />
                  }
                />
              </Routes>
            </main>

            <Footer />
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
