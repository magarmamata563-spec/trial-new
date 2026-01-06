import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Login from "./Pages/Login/Login";
import AdminLogin from "./Pages/AdminLogin/AdminLogin";
import AdminForgotPassword from "./Pages/AdminForgotPassword/AdminForgotPassword";
import AboutUs from "./Pages/AboutUs/AboutUs";
import Signup from "./Pages/Signup/Signup";
import ForgotPassword from "./Pages/ForgotPassword/ForgotPassword";
import LandingPage from "./Pages/LandingPage/LandingPage";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import CustomizeRequest from "./Pages/CustomizeRequest/CustomizeRequest";
import OrderHistory from "./Pages/OrderHistory/OrderHistory";
import CustomizeRequestHistory from "./Pages/CustomizeRequestHistory/CustomizeRequestHistory";
import Settings from "./Pages/Settings/Settings";
import Product from "./Pages/Product/Product";
import ProductDetail from "./Pages/ProductDetail/ProductDetail";
import Cart from "./Pages/Cart/Cart";
import Checkout from "./Pages/Checkout/Checkout";
import AdminProductManagement from "./Pages/AdminProductManagement/AdminProductManagement";

function App() {
  return (
    <>
      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#2a2a3e',
            padding: '12px 20px',
            borderRadius: '8px',
            fontSize: '14px',
            boxShadow: '0 4px 12px rgba(154, 109, 206, 0.15)',
          },
          success: {
            iconTheme: {
              primary: '#9a6dce',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <BrowserRouter>
        <Routes>
          {/* Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Public Routes */}
          <Route path='/' element={<LandingPage />} />
          <Route path="/aboutus" element={<AboutUs />} />
          <Route path='/custom' element={<CustomizeRequest />} />

          {/* Protected User Routes */}
          <Route path="/orders" element={<OrderHistory />} />
          <Route path="/customize-requests" element={<CustomizeRequestHistory />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/products" element={<Product />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />

          {/* Admin Routes */}
          <Route path="/admin/products" element={<AdminProductManagement />} />

          {/* Component Test Routes */}
          <Route path='/header' element={<Header />} />
          <Route path='/footer' element={<Footer />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
