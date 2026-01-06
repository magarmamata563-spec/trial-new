import React, { useEffect, useState } from 'react';
import { ChevronDown, Search, ShoppingCart, User, LogOut, Settings, Package, FileText } from "lucide-react";
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';

/**
 * Header Component with Authentication State Management
 * 
 * Features:
 * - Shows "Sign Up" button when user is not logged in
 * - Shows profile dropdown with username when user is logged in
 * - Profile dropdown includes: Order History, Customize Request History, Settings, Logout
 * - Extensible menu structure for adding more links
 */
const Header = ({ toggleSearch }) => {
    const navigate = useNavigate();
    const { getTotalQuantity } = useCart();
    
    // State management
    const [currentNotification, setCurrentNotification] = useState(0);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userProfile, setUserProfile] = useState(null);
    const [cartQuantity, setCartQuantity] = useState(0);

    const notifications = [
        "🎉 Special Offer: Get 20% off on all robotics kits! Use code: ROBOT20",
        "🚀 New Arrival: Advanced AI Robot Kit now available!",
        "⚡ Flash Sale: 50% off on selected hardware - Limited time only!",
        "🎁 Free Shipping on orders over $100!",
        "🤖 Join our Robotics Workshop this weekend - Register now!"
    ];

    /**
     * Check authentication state on component mount and when storage changes
     * Checks both localStorage and sessionStorage for token and user data
     */
    useEffect(() => {
        checkAuthState();
        
        // Listen for storage changes (e.g., login/logout from another tab)
        window.addEventListener('storage', checkAuthState);
        
        return () => {
            window.removeEventListener('storage', checkAuthState);
        };
    }, []);

    /**
     * Check if user is authenticated by looking for token in storage
     */
    const checkAuthState = () => {
        // Check localStorage first (remember me)
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
        
        if (token && userStr) {
            try {
                const user = JSON.parse(userStr);
                setIsLoggedIn(true);
                setUserProfile({
                    name: user.fullName || user.fullname || 'User',
                    email: user.email || '',
                    role: user.role || 'USER'
                });
            } catch (error) {
                console.error('Error parsing user data:', error);
                setIsLoggedIn(false);
                setUserProfile(null);
            }
        } else {
            setIsLoggedIn(false);
            setUserProfile(null);
        }
    };

    /**
     * Rotate notifications
     */
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentNotification((prev) => (prev + 1) % notifications.length);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    /**
     * Update cart quantity
     */
    useEffect(() => {
        const updateCartQuantity = () => {
            setCartQuantity(getTotalQuantity());
        };
        
        updateCartQuantity();
        
        // Listen for custom cart update event
        const handleCartUpdate = () => {
            updateCartQuantity();
        };
        
        // Listen for storage changes (for updates from other tabs)
        const handleStorageChange = () => {
            updateCartQuantity();
        };
        
        window.addEventListener('cartUpdated', handleCartUpdate);
        window.addEventListener('storage', handleStorageChange);
        
        return () => {
            window.removeEventListener('cartUpdated', handleCartUpdate);
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [getTotalQuantity]);

    /**
     * Close profile menu when clicking outside
     */
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileMenuOpen && !event.target.closest('.profile-dropdown')) {
                setProfileMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [profileMenuOpen]);

    /**
     * Handle logout
     * 1. Call backend logout endpoint (optional, for logging)
     * 2. Clear token and user data from storage
     * 3. Reset auth state
     * 4. Redirect to home page
     */
    const handleLogout = async () => {
        try {
            // Optional: Call backend logout endpoint
            const token = localStorage.getItem('token') || sessionStorage.getItem('token');
            if (token) {
                try {
                    await axios.post('http://localhost:5000/auth/logout', {}, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                } catch (error) {
                    // Continue with logout even if backend call fails
                    console.log('Backend logout call failed, continuing with client-side logout');
                }
            }

            // Clear storage
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('isAdmin');
            sessionStorage.removeItem('token');
            sessionStorage.removeItem('user');
            sessionStorage.removeItem('isAdmin');

            // Reset state
            setIsLoggedIn(false);
            setUserProfile(null);
            setProfileMenuOpen(false);

            // Show success message
            toast.success('Logged out successfully');

            // Redirect to home page
            navigate('/');
        } catch (error) {
            console.error('Logout error:', error);
            toast.error('Error during logout');
        }
    };

    /**
     * Menu items configuration
     * Easy to extend - just add more objects to this array
     */
    const menuItems = [
        {
            id: 'orders',
            label: 'Order History',
            icon: Package,
            path: '/orders',
            description: 'View your order history'
        },
        {
            id: 'customize',
            label: 'Customize Request History',
            icon: FileText,
            path: '/customize-requests',
            description: 'View your customization requests'
        },
        {
            id: 'settings',
            label: 'Settings',
            icon: Settings,
            path: '/settings',
            description: 'Account settings and preferences'
        }
        // Add more menu items here as needed
        // Example:
        // {
        //     id: 'wishlist',
        //     label: 'Wishlist',
        //     icon: Heart,
        //     path: '/wishlist',
        //     description: 'Your saved items'
        // }
    ];

    return (
        <header className="robotics-header">
            {/* Notification Banner */}
            <div className="notification-banner">
                <div className="notification-content">
                    <p className="notification-text" key={currentNotification}>
                        {notifications[currentNotification]}
                    </p>
                </div>
            </div>

            {/* Main Header */}
            <div className="header-main">
                {/* Left Section - Logo */}
                <div className="header-left">
                    <Link to="/" className="logo-container">
                        <div className="logo-image">
                            <img
                                src="/logo_high_png[1].png"
                                alt="Robotics Logo"
                            />
                        </div>
                        <h1 className="logo-text">ROBOTICS</h1>
                    </Link>
                </div>

                {/* Middle Section - Navigation */}
                <nav className="header-middle">
                    <div className="category-dropdown">
                        <button className="category-trigger">
                            <span>Categories</span>
                            <ChevronDown className="icon-sm" />
                        </button>
                        <div className="category-menu">
                            <a href="#starter" className="category-item">Starter Kits</a>
                            <a href="#hardware" className="category-item">Hardware &amp; Parts</a>
                            <a href="#sensors" className="category-item">Sensors &amp; Vision</a>
                            <a href="#learning" className="category-item">Learning Tools</a>
                        </div>
                    </div>
                    <Link to="/aboutus" className="nav-link">About Us</Link>
                    <a href="#contact" className="nav-link">Contact Us</a>
                    <a href="#support" className="nav-link">Support</a>
                </nav>

                {/* Right Section - Actions */}
                <div className="header-right">
                    <button
                        onClick={toggleSearch}
                        className="icon-button"
                        aria-label="Search">
                        <Search className="icon-md" />
                    </button>

                    <button 
                        className="icon-button cart-button" 
                        aria-label="Cart"
                        onClick={() => navigate('/cart')}
                    >
                        <div className="cart-icon-wrapper">
                            <ShoppingCart className="icon-md" />
                            {cartQuantity > 0 && (
                                <span className="cart-badge">{cartQuantity}</span>
                            )}
                        </div>
                        <span className="button-text">Cart</span>
                    </button>

                    {/* Conditional Rendering: Sign Up vs Profile Dropdown */}
                    {!isLoggedIn ? (
                        // For Non-Logged-In Users - Sign Up Button
                        <Link to="/signup">
                            <button className="get-started-btn">Sign Up</button>
                        </Link>
                    ) : (
                        // For Logged-In Users - Profile Dropdown
                        <div className="profile-dropdown">
                            <button
                                className="profile-trigger"
                                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                                aria-label="Profile menu">
                                <div className="profile-avatar">
                                    <User className="icon-md" />
                                </div>
                                <span className="profile-name">{userProfile?.name || 'Account'}</span>
                                <ChevronDown className={`icon-sm profile-chevron ${profileMenuOpen ? 'open' : ''}`} />
                            </button>

                            {/* Profile Dropdown Menu */}
                            {profileMenuOpen && (
                                <div className={`profile-menu ${profileMenuOpen ? 'open' : ''}`}>
                                    {/* Profile Header */}
                                    <div className="profile-menu-header">
                                        <div className="profile-menu-avatar">
                                            <User className="icon-lg" />
                                        </div>
                                        <div className="profile-menu-info">
                                            <p className="profile-menu-name">{userProfile?.name || 'User Name'}</p>
                                            <p className="profile-menu-email">{userProfile?.email || 'user@email.com'}</p>
                                        </div>
                                    </div>

                                    <div className="profile-menu-divider"></div>

                                    {/* Dynamic Menu Items */}
                                    {menuItems.map((item) => {
                                        const IconComponent = item.icon;
                                        return (
                                            <Link
                                                key={item.id}
                                                to={item.path}
                                                className="profile-menu-item"
                                                onClick={() => setProfileMenuOpen(false)}
                                                title={item.description}>
                                                <IconComponent className="icon-sm" />
                                                <span>{item.label}</span>
                                            </Link>
                                        );
                                    })}

                                    <div className="profile-menu-divider"></div>

                                    {/* Logout Button */}
                                    <button 
                                        onClick={handleLogout} 
                                        className="profile-menu-item logout">
                                        <LogOut className="icon-sm" />
                                        <span>Logout</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
