import { useState, useEffect } from 'react'
import axios from 'axios'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import ProductCard from './ProductCard'

function Product() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Products')

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/products')
      if (response.data.success && response.data.data) {
        // Ensure all products have required fields with defaults
        const productsWithDefaults = response.data.data.map(product => ({
          ...product,
          price: product.price ?? 0,
          stock: product.stock ?? 0,
          name: product.name || 'Unnamed Product',
          description: product.description || '',
          category: product.category || 'Other',
          images: product.images || []
        }))
        setProducts(productsWithDefaults)
      } else {
        console.warn('Unexpected API response format:', response.data)
        setProducts([])
      }
    } catch (error) {
      console.error('Error loading products:', error)
      setProducts([])
      alert('Failed to load products. Make sure backend is running on port 5000')
    } finally {
      setLoading(false)
    }
  }

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase())
    const matchCategory = category === 'All Products' || p.category === category
    return matchSearch && matchCategory
  })

  const categories = ['All Products', 'Drones', 'Robotic Arms', 'Sensors', 'Kits', 'Other']

  return (
    <div className="user-page">
      <Header />

      <div className="banner">
        <div className="banner-content">
          <h2>Advanced Robotics for the Future</h2>
          <p>Discover cutting-edge robotics technology, from industrial automation to AI-powered solutions</p>
          <button className="btn btn-primary">Explore New Arrivals →</button>
        </div>
      </div>

      <div className="main-content">
        <aside className="sidebar">
          <div className="sidebar-section">
            <h3>Categories</h3>
            <ul>
              {categories.map(cat => (
                <li key={cat}>
                  <button
                    className={category === cat ? 'active' : ''}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="sidebar-section">
            <h3>Price Range</h3>
            <ul>
              <li><button>Under Rs. 10,000</button></li>
              <li><button>Rs. 10,000 - Rs. 50,000</button></li>
              <li><button>Rs. 50,000 - Rs. 100,000</button></li>
              <li><button>Over Rs. 100,000</button></li>
            </ul>
          </div>
        </aside>

        <div className="products-section">
          <div className="products-header">
            <h2>{category} ({filtered.length})</h2>
            <select>
              <option>Sort by: Featured</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
              <option>Name: A to Z</option>
            </select>
          </div>

          {loading ? (
            <div className="spinner"></div>
          ) : filtered.length > 0 ? (
            <div className="products-grid">
              {filtered.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📦</div>
              <p>No products found</p>
              <span>Try adjusting your search or filter</span>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default Product