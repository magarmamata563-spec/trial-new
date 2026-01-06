import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, Check } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import './Cart.css';

const Cart = () => {
  const navigate = useNavigate();
  const { 
    cartItems, 
    removeFromCart, 
    updateQuantity, 
    clearCart
  } = useCart();
  
  const [selectedItems, setSelectedItems] = useState(new Set());

  // Initialize all items as selected by default
  useEffect(() => {
    if (cartItems.length > 0 && selectedItems.size === 0) {
      setSelectedItems(new Set(cartItems.map(item => item._id)));
    }
  }, [cartItems]);

  const handleQuantityChange = (productId, newQuantity) => {
    updateQuantity(productId, newQuantity);
  };

  const handleSelectItem = (productId) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedItems.size === cartItems.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(cartItems.map(item => item._id)));
    }
  };

  // Get selected items
  const getSelectedItems = () => {
    return cartItems.filter(item => selectedItems.has(item._id));
  };

  // Calculate totals for selected items only
  const getSelectedSubtotal = () => {
    return getSelectedItems().reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getSelectedShippingFee = () => {
    const subtotal = getSelectedSubtotal();
    return subtotal >= 10000 ? 0 : 500;
  };

  const getSelectedTotal = () => {
    return getSelectedSubtotal() + getSelectedShippingFee();
  };

  const handleProceedToCheckout = () => {
    if (selectedItems.size === 0) {
      alert('Please select at least one product to proceed to checkout.');
      return;
    }
    
    // Store selected items in sessionStorage for checkout page
    const selectedCartItems = getSelectedItems();
    sessionStorage.setItem('checkoutItems', JSON.stringify(selectedCartItems));
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <Header />
        <div className="cart-container">
          <div className="empty-cart">
            <ShoppingBag size={80} className="empty-cart-icon" />
            <h2>Your cart is empty</h2>
            <p>Add some products to your cart to get started!</p>
            <button className="btn-shop-now" onClick={() => navigate('/products')}>
              Shop Now
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="cart-page">
      <Header />
      <div className="cart-container">
        <div className="cart-header">
          <button className="btn-back" onClick={() => navigate('/products')}>
            <ArrowLeft size={18} />
            Continue Shopping
          </button>
          <h1>Shopping Cart</h1>
          <p className="cart-item-count">{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart</p>
        </div>

        <div className="cart-content">
          {/* Cart Details Section */}
          <div className="cart-details-section">
            <div className="section-header">
              <div className="select-all-container">
                <button 
                  className={`select-all-btn ${selectedItems.size === cartItems.length && cartItems.length > 0 ? 'selected' : ''}`}
                  onClick={handleSelectAll}
                >
                  <div className="checkbox-custom">
                    {selectedItems.size === cartItems.length && cartItems.length > 0 && (
                      <Check size={16} />
                    )}
                  </div>
                  <span>Select All ({cartItems.length})</span>
                </button>
              </div>
              {cartItems.length > 0 && (
                <button className="btn-clear-cart" onClick={clearCart}>
                  Clear Cart
                </button>
              )}
            </div>

            <div className="cart-items-list">
              {cartItems.map(item => (
                <div key={item._id} className={`cart-item ${selectedItems.has(item._id) ? 'selected' : ''}`}>
                  <div className="cart-item-checkbox">
                    <button
                      className={`checkbox-custom ${selectedItems.has(item._id) ? 'checked' : ''}`}
                      onClick={() => handleSelectItem(item._id)}
                    >
                      {selectedItems.has(item._id) && <Check size={16} />}
                    </button>
                  </div>
                  
                  <div className="cart-item-image">
                    <img src={item.image} alt={item.name} />
                  </div>

                  <div className="cart-item-info">
                    <h3>{item.name}</h3>
                    <p className="cart-item-price">Rs. {item.price.toLocaleString()}</p>
                    <p className="cart-item-stock">Stock: {item.stock}</p>
                  </div>

                  <div className="cart-item-quantity">
                    <label>Quantity</label>
                    <div className="quantity-controls">
                      <button
                        className="quantity-btn"
                        onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={16} />
                      </button>
                      <span className="quantity-value">{item.quantity}</span>
                      <button
                        className="quantity-btn"
                        onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-total">
                    <span className="total-label">Total</span>
                    <span className="total-value">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                  </div>

                  <button
                    className="btn-remove-item"
                    onClick={() => removeFromCart(item._id)}
                    title="Remove item"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary Section */}
          <div className="order-summary-section">
            <div className="order-summary-card">
              <h2>Order Summary</h2>

              {getSelectedItems().length > 0 ? (
                <>
                  <div className="selected-items-info">
                    <p>{getSelectedItems().length} {getSelectedItems().length === 1 ? 'item' : 'items'} selected</p>
                  </div>

                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>Rs. {getSelectedSubtotal().toLocaleString()}</span>
                  </div>

                  <div className="summary-row">
                    <span>Shipping Fee</span>
                    <span>
                      {getSelectedShippingFee() === 0 ? (
                        <span className="free-shipping">Free</span>
                      ) : (
                        `Rs. ${getSelectedShippingFee().toLocaleString()}`
                      )}
                    </span>
                  </div>

                  {getSelectedSubtotal() < 10000 && (
                    <div className="shipping-note">
                      <p>Add Rs. {(10000 - getSelectedSubtotal()).toLocaleString()} more for free shipping!</p>
                    </div>
                  )}

                  <div className="summary-divider"></div>

                  <div className="summary-row total-row">
                    <span>Total Cost</span>
                    <span className="total-cost">Rs. {getSelectedTotal().toLocaleString()}</span>
                  </div>

                  <button
                    className="btn-proceed-checkout"
                    onClick={handleProceedToCheckout}
                    disabled={selectedItems.size === 0}
                  >
                    Proceed to Checkout ({getSelectedItems().length})
                  </button>
                </>
              ) : (
                <div className="no-selection">
                  <p>Please select items to proceed to checkout</p>
                </div>
              )}

              <button
                className="btn-continue-shopping"
                onClick={() => navigate('/products')}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Cart;

