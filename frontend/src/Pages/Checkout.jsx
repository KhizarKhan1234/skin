import React, { useState } from 'react';
import { useCart } from '../Context/CartContext';
import Navbar from '../Components/Store/Navbar';
import { ChevronLeft, ShieldCheck, Truck, CreditCard } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import './Checkout.css';

export default function Checkout() {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    zipCode: '',
    country: 'United States',
    paymentMethod: 'card'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate payment process
    setTimeout(() => {
      setLoading(false);
      alert('Order placed successfully! Thank you for shopping with Glowora.');
      clearCart();
      navigate('/');
    }, 2000);
  };

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page storefront-root">
        <Navbar />
        <div className="empty-checkout">
          <h2>Your cart is empty</h2>
          <p>You need to add some products to your cart before checking out.</p>
          <Link to="/" className="shop-now-btn">Return to Shop</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page storefront-root">
      <Navbar />
      
      <div className="checkout-container">
        <div className="checkout-header">
          <Link to="/cart" className="back-to-cart">
            <ChevronLeft size={20} /> Back to Cart
          </Link>
          <h1>Checkout</h1>
        </div>

        <div className="checkout-grid">
          {/* Left: Form */}
          <div className="checkout-main">
            <form onSubmit={handleSubmit}>
              <section className="checkout-section">
                <div className="section-header">
                  <span className="section-num">01</span>
                  <h2>Contact Information</h2>
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    name="email" 
                    required 
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>
              </section>

              <section className="checkout-section">
                <div className="section-header">
                  <span className="section-num">02</span>
                  <h2>Shipping Address</h2>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name</label>
                    <input 
                      type="text" 
                      name="firstName" 
                      required 
                      value={formData.firstName}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <input 
                      type="text" 
                      name="lastName" 
                      required 
                      value={formData.lastName}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input 
                    type="text" 
                    name="address" 
                    required 
                    placeholder="House number and street name"
                    value={formData.address}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input 
                      type="text" 
                      name="city" 
                      required 
                      value={formData.city}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Zip Code</label>
                    <input 
                      type="text" 
                      name="zipCode" 
                      required 
                      value={formData.zipCode}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </section>

              <section className="checkout-section">
                <div className="section-header">
                  <span className="section-num">03</span>
                  <h2>Payment Method</h2>
                </div>
                <div className="payment-options">
                  <label className={`payment-option ${formData.paymentMethod === 'card' ? 'active' : ''}`}>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="card"
                      checked={formData.paymentMethod === 'card'}
                      onChange={handleInputChange}
                    />
                    <div className="option-content">
                      <CreditCard size={20} />
                      <span>Credit Card</span>
                    </div>
                  </label>
                  <label className={`payment-option ${formData.paymentMethod === 'paypal' ? 'active' : ''}`}>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="paypal"
                      checked={formData.paymentMethod === 'paypal'}
                      onChange={handleInputChange}
                    />
                    <div className="option-content">
                      <ShieldCheck size={20} />
                      <span>PayPal</span>
                    </div>
                  </label>
                </div>

                {formData.paymentMethod === 'card' && (
                  <div className="card-details animate-fade">
                    <div className="form-group">
                      <label>Card Number</label>
                      <input type="text" placeholder="0000 0000 0000 0000" />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Expiry Date</label>
                        <input type="text" placeholder="MM/YY" />
                      </div>
                      <div className="form-group">
                        <label>CVC</label>
                        <input type="text" placeholder="123" />
                      </div>
                    </div>
                  </div>
                )}
              </section>

              <button type="submit" className="place-order-btn" disabled={loading}>
                {loading ? 'Processing...' : `Pay $${getCartTotal().toFixed(2)}`}
              </button>
            </form>
          </div>

          {/* Right: Summary */}
          <div className="checkout-sidebar">
            <div className="order-summary-box">
              <h3>Order Summary</h3>
              <div className="checkout-items">
                {cartItems.map(item => (
                  <div key={item.id} className="checkout-item-sm">
                    <div className="item-img-sm">
                      <img src={item.images ? item.images[0] : item.image} alt={item.name} />
                      <span className="item-qty-badge">{item.quantity}</span>
                    </div>
                    <div className="item-info-sm">
                      <h4>{item.name}</h4>
                      <p>${item.price.toFixed(2)}</p>
                    </div>
                    <div className="item-total-sm">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="summary-details">
                <div className="summary-line">
                  <span>Subtotal</span>
                  <span>${getCartTotal().toFixed(2)}</span>
                </div>
                <div className="summary-line">
                  <span>Shipping</span>
                  <span className="free-txt">Free</span>
                </div>
                <div className="summary-line total">
                  <span>Total</span>
                  <span>${getCartTotal().toFixed(2)}</span>
                </div>
              </div>

              <div className="checkout-trust-badges">
                <div className="trust-badge">
                  <Truck size={18} />
                  <span>Free Express Shipping</span>
                </div>
                <div className="trust-badge">
                  <ShieldCheck size={18} />
                  <span>2-Year Warranty</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
