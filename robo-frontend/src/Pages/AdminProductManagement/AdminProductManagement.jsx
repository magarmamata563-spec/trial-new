import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import './AdminProductManagement.css';

const AdminProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Kits',
    stock: '',
    features: '',
    specifications: JSON.stringify({
      weight: '',
      dimensions: '',
      power: '',
      compatibility: []
    })
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  useEffect(() => {
    loadProducts();
  }, []);

  const getAuthToken = () => {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  };

  const getAuthHeaders = () => {
    const token = getAuthToken();
    return {
      'Authorization': `Bearer ${token}`
      // Don't set Content-Type for FormData - axios will set it automatically with boundary
    };
  };

  const loadProducts = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get('http://localhost:5000/admin/products', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.data.success) {
        setProducts(response.data.data);
      }
    } catch (error) {
      console.error('Error loading products:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Unauthorized. Please log in as admin.');
        window.location.href = '/admin/login';
      } else {
        alert('Failed to load products');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Ensure exactly 4 images
    if (files.length !== 4) {
      alert('Please select exactly 4 images for the product.');
      e.target.value = ''; // Reset file input
      return;
    }
    
    setImages(files);
    
    // Create previews
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const removeImagePreview = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setImages(newImages);
    setImagePreviews(newPreviews);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'Kits',
      stock: '',
      features: '',
      specifications: JSON.stringify({
        weight: '',
        dimensions: '',
        power: '',
        compatibility: []
      })
    });
    setImages([]);
    setImagePreviews([]);
    setEditingProduct(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate images - require exactly 4 for new products
    if (!editingProduct && images.length !== 4) {
      alert('Please upload exactly 4 images for the product.');
      return;
    }
    
    try {
      const token = getAuthToken();
      const formDataToSend = new FormData();
      
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('stock', formData.stock);
      formDataToSend.append('features', formData.features);
      formDataToSend.append('specifications', formData.specifications);
      
      images.forEach((image) => {
        formDataToSend.append('images', image);
      });

      if (editingProduct) {
        // Update product
        await axios.put(
          `http://localhost:5000/admin/products/${editingProduct._id}`,
          formDataToSend,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        alert('Product updated successfully!');
      } else {
        // Create product
        await axios.post(
          'http://localhost:5000/admin/products',
          formDataToSend,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        alert('Product created successfully!');
      }

      resetForm();
      loadProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
        url: error.config?.url,
        method: error.config?.method
      });
      
      if (error.response?.status === 404) {
        alert('Route not found. Please make sure the backend server is running and the route is registered.');
      } else if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Unauthorized. Please log in as admin.');
        window.location.href = '/admin/login';
      } else {
        alert(error.response?.data?.message || error.message || 'Failed to save product');
      }
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      category: product.category || 'Kits',
      stock: product.stock || '',
      features: Array.isArray(product.features) ? product.features.join(', ') : product.features || '',
      specifications: typeof product.specifications === 'object' 
        ? JSON.stringify(product.specifications) 
        : product.specifications || JSON.stringify({ weight: '', dimensions: '', power: '', compatibility: [] })
    });
    setImagePreviews(product.images?.map(img => img.url) || []);
    setShowForm(true);
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      const token = getAuthToken();
      await axios.delete(
        `http://localhost:5000/admin/products/${productId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      alert('Product deleted successfully!');
      loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      alert(error.response?.data?.message || 'Failed to delete product');
    }
  };

  const categories = ['Drones', 'Robotic Arms', 'Sensors', 'Kits', 'Other'];

  if (loading) {
    return (
      <div className="admin-page">
        <Header />
        <div className="loading-spinner">Loading...</div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="admin-page">
      <Header />
      <div className="admin-container">
        <div className="admin-header">
          <h1>Product Management</h1>
          <button className="btn-add" onClick={() => { resetForm(); setShowForm(true); }}>
            <Plus size={20} />
            Add New Product
          </button>
        </div>

        {showForm && (
          <div className="product-form-overlay">
            <div className="product-form-container">
              <div className="form-header">
                <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <button className="btn-close" onClick={resetForm}>
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="product-form">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Price (Rs.) *</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Stock *</label>
                    <input
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleInputChange}
                      min="0"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Features (comma-separated)</label>
                  <input
                    type="text"
                    name="features"
                    value={formData.features}
                    onChange={handleInputChange}
                    placeholder="Feature 1, Feature 2, Feature 3"
                  />
                </div>

                <div className="form-group">
                  <label>Images * (Exactly 4 images required)</label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    required={!editingProduct}
                  />
                  <small className="form-hint">
                    {editingProduct 
                      ? 'Select 4 new images to replace existing ones, or leave empty to keep current images.'
                      : 'Please select exactly 4 images for the product.'}
                  </small>
                  {imagePreviews.length > 0 && (
                    <div className="image-previews">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="image-preview">
                          <img src={preview} alt={`Preview ${index + 1}`} />
                          <div className="image-number">{index + 1}</div>
                          <button
                            type="button"
                            className="remove-image"
                            onClick={() => removeImagePreview(index)}
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {!editingProduct && imagePreviews.length !== 4 && imagePreviews.length > 0 && (
                    <div className="image-warning">
                      {imagePreviews.length < 4 
                        ? `Please add ${4 - imagePreviews.length} more image(s).`
                        : 'Please select exactly 4 images.'}
                    </div>
                  )}
                </div>

                <div className="form-actions">
                  <button type="button" className="btn-cancel" onClick={resetForm}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-save">
                    <Save size={18} />
                    {editingProduct ? 'Update Product' : 'Create Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="products-table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-products">
                    No products found. Click "Add New Product" to create one.
                  </td>
                </tr>
              ) : (
                products.map(product => (
                  <tr key={product._id}>
                    <td>
                      <img
                        src={product.images?.[0]?.url || 'https://via.placeholder.com/50'}
                        alt={product.name}
                        className="product-thumbnail"
                      />
                    </td>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>Rs. {product.price?.toLocaleString() || '0'}</td>
                    <td>{product.stock || 0}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn-edit"
                          onClick={() => handleEdit(product)}
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDelete(product._id)}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminProductManagement;

