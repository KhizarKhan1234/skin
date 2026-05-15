import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../Components/Store/Navbar';
import { Check, ShoppingBag, ChevronDown, ChevronUp, Star, Eye, Heart } from 'lucide-react';
import { useCart } from '../Context/CartContext';
import { useWishlist } from '../Context/WishlistContext';
import './ProductDetail.css';

// Mock Product Data for Demonstration
const mockProduct = {
  id: '1',
  name: 'Luminous Hydration Serum',
  tagline: 'Deep Moisture Replenish',
  price: 45.00,
  rating: 4.8,
  reviews: 124,
  description: 'A deeply hydrating serum formulated with hyaluronic acid and botanical extracts. It penetrates deeply to restore moisture, leaving your skin looking plump, radiant, and intensely hydrated. Perfect for all skin types seeking that healthy, luminous glow.',
  benefits: [
    'Provides 24-hour deep hydration',
    'Improves skin elasticity and firmness',
    'Reduces appearance of fine lines',
    'Vegan, cruelty-free, and organic'
  ],
  ingredients: 'Aqua, Hyaluronic Acid, Aloe Barbadensis Leaf Extract, Glycerin, Niacinamide, Panthenol, Camellia Sinensis (Green Tea) Leaf Extract, Phenoxyethanol.',
  howToUse: 'Apply 2-3 drops to clean, slightly damp skin morning and night. Gently massage into face and neck until fully absorbed. Follow with your favorite Glowora moisturizer.',
  images: [
    'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=600&auto=format&fit=crop', 
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=600&auto=format&fit=crop'
  ]
};

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(mockProduct);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState('ingredients');
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleQtyChange = (type) => {
    if (type === 'inc') setQty(prev => prev + 1);
    if (type === 'dec' && qty > 1) setQty(prev => prev - 1);
  };

  const toggleAccordion = (section) => {
    setOpenAccordion(prev => prev === section ? null : section);
  };

  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="product-detail-root storefront-root">
      <Navbar />
      
      <div className="pd-container">
        
        {/* Left: Product Images */}
        <div className="pd-left">
          <div className="pd-main-img-wrap">
            <img 
              src={product.images[activeImage]} 
              alt={product.name} 
              className="pd-main-img" 
            />
          </div>
          <div className="pd-thumbnails">
            {product.images.map((img, index) => (
              <div 
                key={index} 
                className={`pd-thumb ${activeImage === index ? 'active' : ''}`}
                onClick={() => setActiveImage(index)}
              >
                <img src={img} alt={`Thumbnail ${index + 1}`} />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Product Info */}
        <div className="pd-right">
          
          <div className="pd-breadcrumbs">
            <Link to="/" style={{color: 'inherit', textDecoration: 'none'}}>Home</Link> 
            <span>/</span> 
            Shop 
            <span>/</span> 
            {product.name}
          </div>

          <div className="pd-header-row">
            <div>
              <div className="pd-tagline">{product.tagline}</div>
              <h1 className="pd-title">{product.name}</h1>
            </div>
            <button 
              className={`pd-wishlist-btn ${isInWishlist(product.id) ? 'active' : ''}`}
              onClick={() => toggleWishlist(product)}
            >
              <Heart size={24} fill={isInWishlist(product.id) ? "currentColor" : "none"} />
            </button>
          </div>

          <div className="pd-reviews">
            <div className="pd-stars">
              <Star fill="#FFD700" size={18} />
              <Star fill="#FFD700" size={18} />
              <Star fill="#FFD700" size={18} />
              <Star fill="#FFD700" size={18} />
              <Star fill="#FFD700" size={18} />
            </div>
            <span className="pd-review-count">{product.rating} ({product.reviews} reviews)</span>
          </div>

          <LiveViewer />

          <div className="pd-price">${product.price.toFixed(2)}</div>

          <p className="pd-description">{product.description}</p>

          <ul className="pd-benefits">
            {product.benefits.map((benefit, i) => (
              <li key={i}>
                <Check size={16} className="pd-check" />
                {benefit}
              </li>
            ))}
          </ul>

          <div className="pd-actions">
            <div className="pd-qty">
              <button onClick={() => handleQtyChange('dec')}>-</button>
              <span>{qty}</span>
              <button onClick={() => handleQtyChange('inc')}>+</button>
            </div>
            <button className={`pd-add-to-cart ${added ? 'added' : ''}`} onClick={handleAddToCart}>
              {added ? <Check size={20} /> : <ShoppingBag size={20} />}
              {added ? 'Added to Cart' : 'Add to Cart'}
            </button>
          </div>

          {/* Accordions */}
          <div className="pd-accordion">
            <div className="pd-acc-item">
              <div className="pd-acc-header" onClick={() => toggleAccordion('ingredients')}>
                Ingredients
                {openAccordion === 'ingredients' ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}
              </div>
              <div className={`pd-acc-content ${openAccordion === 'ingredients' ? 'open' : ''}`}>
                {product.ingredients}
              </div>
            </div>
            
            <div className="pd-acc-item">
              <div className="pd-acc-header" onClick={() => toggleAccordion('howToUse')}>
                How to Use
                {openAccordion === 'howToUse' ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}
              </div>
              <div className={`pd-acc-content ${openAccordion === 'howToUse' ? 'open' : ''}`}>
                {product.howToUse}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
function LiveViewer() {
  const [viewers, setViewers] = useState(Math.floor(Math.random() * (45 - 12 + 1) + 12))

  useEffect(() => {
    const interval = setInterval(() => {
      const change = Math.floor(Math.random() * 6) - 2
      setViewers(prev => Math.max(8, Math.min(prev + change, 60)))
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="live-viewer">
      <div className="view-icon-wrap">
        <div className="view-pulse" />
        <Eye size={14} />
      </div>
      <p className="view-text"><span>{viewers} people</span> are viewing this right now</p>
    </div>
  )
}
