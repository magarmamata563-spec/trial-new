import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Star, ShoppingCart, Package, CheckCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`http://localhost:5000/products/${id}`);
      if (response.data.success) {
        setProduct(response.data.data);
      } else {
        setError('Product not found');
      }
    } catch (error) {
      console.error('Error loading product:', error);
      setError('Failed to load product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    
    if (product.stock === 0) {
      toast.error('Product is out of stock');
      return;
    }
    
    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };

  if (loading) {
    return (
      <div className="product-detail-page">
        <Header />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading product details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-page">
        <Header />
        <div className="error-container">
          <h2>Product Not Found</h2>
          <p>{error || 'The product you are looking for does not exist.'}</p>
          <button className="btn-back" onClick={() => navigate('/products')}>
            <ArrowLeft size={18} />
            Back to Products
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  // Ensure we have exactly 4 images (pad with placeholder if needed)
  const productImages = product.images && product.images.length > 0 
    ? product.images.map(img => img.url)
    : [];
  
  // Pad to exactly 4 images with placeholders
  const images = [];
  for (let i = 0; i < 4; i++) {
    images.push(productImages[i] || 'https://via.placeholder.com/600x600/7c3aed/ffffff?text=No+Image');
  }

  const mainImage = images[selectedImageIndex] || images[0];
  const formattedPrice = typeof product.price === 'number' 
    ? product.price.toLocaleString() 
    : '0';
  const features = Array.isArray(product.features) 
    ? product.features 
    : (product.features ? product.features.split(',').map(f => f.trim()) : []);

  return (
    <div className="product-detail-page">
      <Header />
      <div className="product-detail-container">
        <button className="btn-back-top" onClick={() => navigate('/products')}>
          <ArrowLeft size={18} />
          Back to Products
        </button>

        <div className="product-detail-content">
          {/* Image Gallery */}
          <div className="product-images-section">
            <div className="main-image-container">
              <img src={mainImage} alt={product.name} className="main-image" />
              {product.stock === 0 && (
                <span className="badge badge-danger-large">Out of Stock</span>
              )}
              {product.stock > 0 && product.stock < 10 && (
                <span className="badge badge-warning-large">Low Stock</span>
              )}
            </div>
            
            <div className="thumbnail-gallery">
              {images.map((img, index) => (
                <div
                  key={index}
                  className={`thumbnail ${selectedImageIndex === index ? 'active' : ''}`}
                  onClick={() => setSelectedImageIndex(index)}
                >
                  <img src={img} alt={`${product.name} ${index + 1}`} />
                </div>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="product-info-section">
            <div className="product-header">
              <span className="product-category">{product.category}</span>
              <h1 className="product-title">{product.name}</h1>
              
              <div className="product-rating">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={20} fill="#fbbf24" color="#fbbf24" />
                ))}
                <span className="rating-text">(4.8) • 120 Reviews</span>
              </div>
            </div>

            <div className="product-price-section">
              <span className="price-label">Price</span>
              <span className="product-price-large">Rs. {formattedPrice}</span>
              {product.stock > 0 && (
                <span className="stock-info">
                  <Package size={18} />
                  {product.stock} in stock
                </span>
              )}
            </div>

            <div className="product-description-section">
              <h3>Description</h3>
              <p>{product.description || 'No description available.'}</p>
            </div>

            {features.length > 0 && (
              <div className="product-features-section">
                <h3>Key Features</h3>
                <ul className="features-list">
                  {features.map((feature, index) => (
                    <li key={index}>
                      <CheckCircle size={18} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* {product.specifications && (
              <div className="product-specifications-section">
                <h3>Specifications</h3>
                <div className="specifications-grid">
                  {product.specifications.weight && (
                    <div className="spec-item">
                      <span className="spec-label">Weight:</span>
                      <span className="spec-value">{product.specifications.weight}</span>
                    </div>
                  )}
                  {product.specifications.dimensions && (
                    <div className="spec-item">
                      <span className="spec-label">Dimensions:</span>
                      <span className="spec-value">{product.specifications.dimensions}</span>
                    </div>
                  )}
                  {product.specifications.power && (
                    <div className="spec-item">
                      <span className="spec-label">Power:</span>
                      <span className="spec-value">{product.specifications.power}</span>
                    </div>
                  )}
                  {product.specifications.compatibility && 
                   Array.isArray(product.specifications.compatibility) && 
                   product.specifications.compatibility.length > 0 && (
                    <div className="spec-item">
                      <span className="spec-label">Compatibility:</span>
                      <span className="spec-value">
                        {product.specifications.compatibility.join(', ')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )} */}

            <div className="product-actions">
              <button
                className="btn-add-to-cart"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <ShoppingCart size={20} />
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button className="btn-buy-now" disabled={product.stock === 0}>
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProductDetail;

