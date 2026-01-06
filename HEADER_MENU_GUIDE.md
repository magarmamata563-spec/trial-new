# Header Profile Menu - Adding New Menu Items Guide

## 📋 Overview

The Header component now includes a dynamic profile dropdown menu that shows when users are logged in. The menu is easily extensible - you can add new items without modifying the core Header component structure.

## 🎯 Current Menu Items

1. **Order History** - `/orders`
2. **Customize Request History** - `/customize-requests`
3. **Settings** - `/settings`
4. **Logout** - Logs out user

## ➕ How to Add New Menu Items

### Step 1: Add Menu Item Configuration

Open `robo-frontend/src/components/Header/Header.jsx` and find the `menuItems` array (around line 100):

```javascript
const menuItems = [
    {
        id: 'orders',
        label: 'Order History',
        icon: Package,
        path: '/orders',
        description: 'View your order history'
    },
    // ... existing items
    // ADD YOUR NEW ITEM HERE
    {
        id: 'wishlist',                    // Unique ID
        label: 'Wishlist',                 // Display name
        icon: Heart,                       // Icon component (from lucide-react)
        path: '/wishlist',                 // Route path
        description: 'Your saved items'    // Tooltip description
    }
];
```

### Step 2: Import Required Icon

At the top of `Header.jsx`, import your icon from `lucide-react`:

```javascript
import { ChevronDown, Search, ShoppingCart, User, LogOut, Settings, Package, FileText, Heart } from "lucide-react";
//                                                                                              ^^^^^ Add your icon here
```

### Step 3: Create the Page Component

Create a new page component in `robo-frontend/src/Pages/YourPageName/YourPageName.jsx`:

```javascript
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';

const YourPageName = () => {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (!token) {
            navigate('/login');
        } else {
            setIsLoggedIn(true);
        }
    }, [navigate]);

    if (!isLoggedIn) {
        return null;
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-8">
                {/* Your page content here */}
            </main>
            <Footer />
        </div>
    );
};

export default YourPageName;
```

### Step 4: Add Route in App.jsx

Open `robo-frontend/src/App.jsx` and add your route:

```javascript
import YourPageName from "./Pages/YourPageName/YourPageName";

// Inside Routes:
<Route path="/wishlist" element={<YourPageName />} />
```

## 📝 Example: Adding a Wishlist Menu Item

### 1. Update Header.jsx menuItems array:

```javascript
const menuItems = [
    // ... existing items
    {
        id: 'wishlist',
        label: 'Wishlist',
        icon: Heart,
        path: '/wishlist',
        description: 'Your saved items'
    }
];
```

### 2. Import Heart icon:

```javascript
import { ..., Heart } from "lucide-react";
```

### 3. Create Wishlist.jsx page (already shown above)

### 4. Add route in App.jsx:

```javascript
import Wishlist from "./Pages/Wishlist/Wishlist";
<Route path="/wishlist" element={<Wishlist />} />
```

## 🎨 Available Icons from lucide-react

Common icons you can use:
- `Heart` - Wishlist, Favorites
- `Star` - Reviews, Ratings
- `CreditCard` - Payment Methods
- `MapPin` - Addresses
- `MessageSquare` - Messages, Support
- `HelpCircle` - Help, FAQ
- `Gift` - Rewards, Gifts
- `TrendingUp` - Analytics, Reports
- `Users` - Friends, Contacts
- `ShoppingBag` - Shopping, Cart

Import them like:
```javascript
import { Heart, Star, CreditCard, MapPin } from "lucide-react";
```

## 🔒 Protected Routes

All menu item pages should check authentication:

```javascript
useEffect(() => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) {
        navigate('/login');
    }
}, [navigate]);
```

## 📍 Menu Item Order

Menu items appear in the order they're defined in the `menuItems` array. The logout button always appears at the bottom after a divider.

## 🎯 Best Practices

1. **Use descriptive IDs**: Use kebab-case for IDs (e.g., `order-history`, not `orderHistory`)
2. **Clear labels**: Keep labels short but descriptive
3. **Consistent icons**: Use icons that match the functionality
4. **Protect routes**: Always check authentication in your pages
5. **Add descriptions**: Help users understand what each menu item does

## 🚀 Quick Reference

**File Locations:**
- Header Component: `robo-frontend/src/components/Header/Header.jsx`
- Routes: `robo-frontend/src/App.jsx`
- Pages: `robo-frontend/src/Pages/[YourPageName]/[YourPageName].jsx`

**Menu Configuration:** Lines ~100-120 in `Header.jsx`

---

**That's it!** The menu system is designed to be simple and extensible. Just add your item to the array and create the corresponding page.








