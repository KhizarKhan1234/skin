import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../Context/WishlistContext';
import { useCart } from '../Context/CartContext';
import Navbar from '../Components/Store/Navbar';
import { Trash2, ShoppingBag, Heart, ArrowRight, Check } from 'lucide-react';
import './Wishlist.css';

export default function Wishlist() {
  const { wishlistItems, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [addedItems, setAddedItems] = React.useState({});

  const handleAddToCart = (item) => {
    addToCart(item, 1);
    setAddedItems(prev => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedItems(prev => ({ ...prev, [item.id]: false }));
    }, 2000);
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="wishlist-page storefront-root">
        <Navbar />
        <div className="empty-wishlist-container">
          <div className="empty-wishlist-icon">
            <Heart size={64} />
          </div>
          <h2>Your wishlist is empty</h2>
          <p>Save your favorite items here to find them later easily.</p>
          <Link to="/" className="shop-now-btn">
            Explore Products <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-page storefront-root">
      <Navbar />
      <div className="wishlist-container">
        <div className="wishlist-header">
          <h1>My Wishlist</h1>
          <span>{wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved</span>
        </div>

        <div className="wishlist-grid">
          {wishlistItems.map((item) => (
            <div key={item.id} className="wishlist-card">
              <div className="wishlist-card-image">
                <img src={item.images ? item.images[0] : item.image} alt={item.name} />
                <button className="remove-wishlist-btn" onClick={() => toggleWishlist(item)}>
                  <Trash2 size={18} />
                </button>
              </div>
              <div className="wishlist-card-content">
                <div className="wishlist-card-info">
                  <span className="wishlist-card-tagline">{item.tagline || 'Premium Care'}</span>
                  <h3>{item.name}</h3>
                  <p className="wishlist-card-price">${item.price.toFixed(2)}</p>
                </div>
                <button 
                  className={`wishlist-add-to-cart ${addedItems[item.id] ? 'added' : ''}`} 
                  onClick={() => handleAddToCart(item)}
                >
                  {addedItems[item.id] ? <Check size={18} /> : <ShoppingBag size={18} />}
                  {addedItems[item.id] ? 'Added!' : 'Add to Cart'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
