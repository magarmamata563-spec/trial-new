import { Star, ShoppingCart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import toast from 'react-hot-toast'

function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  // Safe access to product properties with fallback values
  const imageUrl = product?.images?.[0]?.url || 'https://via.placeholder.com/300x200/7c3aed/ffffff?text=No+Image'
  const productName = product?.name || 'Unnamed Product'
  const productDescription = product?.description || 'No description available'
  const productPrice = product?.price ?? 0
  const productStock = product?.stock ?? 0

  // Format price safely
  const formattedPrice = typeof productPrice === 'number' 
    ? productPrice.toLocaleString() 
    : '0'

  const handleCardClick = () => {
    if (product?._id) {
      navigate(`/products/${product._id}`);
    }
  };

  const handleAddToCartClick = (e) => {
    e.stopPropagation(); // Prevent navigation when clicking Add to Cart button
    
    if (productStock === 0) {
      toast.error('Product is out of stock');
      return;
    }
    
    addToCart(product);
    toast.success(`${productName} added to cart!`);
  };

  return (
    <div className="product-card" onClick={handleCardClick} style={{ cursor: 'pointer' }}>
      <div className="product-image">
        <div className="product-badge-line"></div>
        <img src={imageUrl} alt={productName} />
        
        {productStock === 0 && (
          <span className="badge badge-danger">Out of Stock</span>
        )}
        {productStock > 0 && productStock < 10 && (
          <span className="badge badge-warning">Low Stock</span>
        )}
      </div>

      <div className="product-info">
        <h3>{productName}</h3>
        <p className="product-description">{productDescription}</p>

        <div className="product-rating">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={16} fill="#fbbf24" color="#fbbf24" />
          ))}
          <span>(4.8)</span>
        </div>

        <div className="product-bottom">
          <span className="product-price">Rs. {formattedPrice}</span>
          <span className="product-stock">Stock: {productStock}</span>
        </div>

        <button 
          className="add-to-cart-btn"
          disabled={productStock === 0}
          onClick={handleAddToCartClick}
        >
          <ShoppingCart size={20} />
          {productStock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  )
}

export default ProductCard