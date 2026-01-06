import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, MapPin, CreditCard, CheckCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import './Checkout.css';

const Checkout = () => {
  const navigate = useNavigate();
  const { removeFromCart } = useCart();
  const [checkoutItems, setCheckoutItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    paymentMethod: 'cash'
  });

  useEffect(() => {
    // Load checkout items from sessionStorage
    const savedItems = sessionStorage.getItem('checkoutItems');
    if (savedItems) {
      try {
        setCheckoutItems(JSON.parse(savedItems));
      } catch (error) {
        console.error('Error loading checkout items:', error);
        toast.error('Error loading checkout items');
        navigate('/cart');
      }
    } else {
      toast.error('No items selected for checkout');
      navigate('/cart');
    }

    // Load user data if logged in
    const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setFormData(prev => ({
          ...prev,
          fullName: user.fullName || user.fullname || '',
          email: user.email || ''
        }));
      } catch (error) {
        console.error('Error loading user data:', error);
      }
    }
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateSubtotal = () => {
    return checkoutItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateShipping = () => {
    const subtotal = calculateSubtotal();
    return subtotal >= 10000 ? 0 : 500;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateShipping();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');

      if (!token) {
        toast.error('Please log in to place an order');
        navigate('/login');
        return;
      }

      const orderData = {
        items: checkoutItems.map(item => ({
          productId: item._id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image
        })),
        shippingAddress: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state
        },
        paymentMethod: formData.paymentMethod,
        subtotal: calculateSubtotal(),
        shippingFee: calculateShipping(),
        total: calculateTotal()
      };

      const response = await axios.post(
        'http://localhost:5000/orders',
        orderData,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        setOrderId(response.data.data._id);
        setOrderPlaced(true);

        // Remove ordered items from cart
        checkoutItems.forEach(item => {
          removeFromCart(item._id);
        });

        // Clear checkout items from sessionStorage
        sessionStorage.removeItem('checkoutItems');

        toast.success('Order placed successfully!');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error(error.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (checkoutItems.length === 0 && !orderPlaced) {
    return (
      <div className="checkout-page">
        <Header />
        <div className="checkout-container">
          <div className="empty-checkout">
            <h2>No items to checkout</h2>
            <p>Please select items from your cart to proceed.</p>
            <button className="btn-back-to-cart" onClick={() => navigate('/cart')}>
              Back to Cart
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="checkout-page">
        <Header />
        <div className="checkout-container">
          <div className="order-success">
            <div className="success-icon">
              <CheckCircle size={80} />
            </div>
            <h1>Order Placed Successfully!</h1>
            <p className="order-id">Order ID: {orderId}</p>
            <p className="success-message">
              Thank you for your order! We'll send you a confirmation email shortly.
            </p>
            <div className="success-actions">
              <button className="btn-view-orders" onClick={() => navigate('/orders')}>
                View My Orders
              </button>
              <button className="btn-continue-shopping" onClick={() => navigate('/products')}>
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <Header />
      <div className="checkout-container">
        <div className="checkout-header">
          <button className="btn-back" onClick={() => navigate('/cart')}>
            <ArrowLeft size={18} />
            Back to Cart
          </button>
          <h1>Checkout</h1>
        </div>

        <div className="checkout-content">
          {/* Shipping Information Form */}
          <div className="checkout-form-section">
            <div className="form-section-header">
              <MapPin size={24} />
              <h2>Shipping Information</h2>
            </div>

            <form onSubmit={handleSubmit} className="checkout-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    pattern="[0-9]{10}"
                    placeholder="10 digit phone number"
                  />
                </div>

                <div className="form-group">
                  <label>City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Street Address *</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                  placeholder="House/Street address"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>State/Province *</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                  />
                </div>

              </div>


              <div className="form-section-header payment-header">
                <CreditCard size={24} />
                <h2>Payment Method</h2>
              </div>

              <div className="payment-methods">
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={formData.paymentMethod === 'cash'}
                    onChange={handleInputChange}
                  />
                  <span>Cash on Delivery</span>
                </label>
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="qr"
                    checked={formData.paymentMethod === 'qr'}
                    onChange={handleInputChange}
                  />
                  <span>QR Scanner</span>
                </label>
              </div>

              {formData.paymentMethod === 'qr' && (
                <div className="qr-code-section" style={{ textAlign: 'center', margin: '20px 0', padding: '20px', border: '1px dashed #ccc', borderRadius: '8px' }}>
                  <h3 style={{ marginBottom: '15px' }}>Scan to Pay</h3>
                  <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=PaymentForOrder" alt="QR Code" style={{ display: 'block', margin: '0 auto' }} />
                  <p style={{ marginTop: '10px', color: '#666' }}>Please scan the QR code to complete your payment.</p>
                </div>
              )}

              <button
                type="submit"
                className="btn-place-order"
                disabled={loading}
              >
                {loading ? 'Placing Order...' : `Place Order - Rs. ${calculateTotal().toLocaleString()}`}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="checkout-summary-section">
            <div className="order-summary-card">
              <h2>Order Summary</h2>

              <div className="checkout-items-list">
                {checkoutItems.map(item => (
                  <div key={item._id} className="checkout-item">
                    <img src={item.image} alt={item.name} className="checkout-item-image" />
                    <div className="checkout-item-info">
                      <h4>{item.name}</h4>
                      <p>Quantity: {item.quantity}</p>
                      <p className="checkout-item-price">Rs. {item.price.toLocaleString()} each</p>
                    </div>
                    <div className="checkout-item-total">
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>

              <div className="summary-divider"></div>

              <div className="summary-row">
                <span>Subtotal</span>
                <span>Rs. {calculateSubtotal().toLocaleString()}</span>
              </div>

              <div className="summary-row">
                <span>Shipping Fee</span>
                <span>
                  {calculateShipping() === 0 ? (
                    <span className="free-shipping">Free</span>
                  ) : (
                    `Rs. ${calculateShipping().toLocaleString()}`
                  )}
                </span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-row total-row">
                <span>Total</span>
                <span className="total-cost">Rs. {calculateTotal().toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div >
      <Footer />
    </div >
  );
};

export default Checkout;


