import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { MealPlanProvider } from './context/MealPlanContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Loading from './components/Loading';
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
import NotFound from './pages/NotFound';

function App() {
  const [showSplash, setShowSplash] = useState(true);

  // Brief playful branded splash screen on first load
  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 900);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <Loading fullScreen />;
  }

  return (
    <AuthProvider>
      <CartProvider>
        <MealPlanProvider>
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
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>

            <Footer />
          </div>
          </BrowserRouter>
        </MealPlanProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
