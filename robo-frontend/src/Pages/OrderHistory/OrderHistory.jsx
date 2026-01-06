import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import { Package, Clock, CheckCircle, XCircle } from 'lucide-react';

/**
 * Order History Page
 * 
 * Displays user's order history
 * TODO: Connect to backend API to fetch real order data
 */
const OrderHistory = () => {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        // Check if user is logged in
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (!token) {
            navigate('/login');
        } else {
            setIsLoggedIn(true);
        }
    }, [navigate]);

    // Sample order data - Replace with API call
    const orders = [
        {
            id: 'ORD-001',
            date: '2024-01-15',
            status: 'Delivered',
            total: 'NPR 7,499',
            items: ['AI Robot Kit Pro']
        },
        {
            id: 'ORD-002',
            date: '2024-01-10',
            status: 'Processing',
            total: 'NPR 16,249',
            items: ['Vision Camera', 'Wireless Module']
        },
        {
            id: 'ORD-003',
            date: '2024-01-05',
            status: 'Cancelled',
            total: 'NPR 11,249',
            items: ['Motor Set Premium']
        }
    ];

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Delivered':
                return <CheckCircle className="icon-sm text-green-500" />;
            case 'Processing':
                return <Clock className="icon-sm text-yellow-500" />;
            case 'Cancelled':
                return <XCircle className="icon-sm text-red-500" />;
            default:
                return <Package className="icon-sm" />;
        }
    };

    if (!isLoggedIn) {
        return null; // Will redirect
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-3xl font-bold mb-6 text-[var(--color-text-primary)]">
                        Order History
                    </h1>

                    {orders.length === 0 ? (
                        <div className="text-center py-12">
                            <Package className="icon-lg mx-auto mb-4 text-gray-400" />
                            <p className="text-gray-600">No orders found</p>
                            <button
                                onClick={() => navigate('/')}
                                className="mt-4 px-6 py-2 bg-[var(--color-primary)] text-white rounded-full">
                                Start Shopping
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {orders.map((order) => (
                                <div
                                    key={order.id}
                                    className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-lg font-semibold">Order {order.id}</h3>
                                            <p className="text-sm text-gray-600">Placed on {order.date}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {getStatusIcon(order.status)}
                                            <span className={`font-medium ${
                                                order.status === 'Delivered' ? 'text-green-600' :
                                                order.status === 'Processing' ? 'text-yellow-600' :
                                                'text-red-600'
                                            }`}>
                                                {order.status}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <div className="mb-4">
                                        <p className="text-sm text-gray-600 mb-2">Items:</p>
                                        <ul className="list-disc list-inside">
                                            {order.items.map((item, idx) => (
                                                <li key={idx} className="text-sm">{item}</li>
                                            ))}
                                        </ul>
                                    </div>
                                    
                                    <div className="flex justify-between items-center">
                                        <span className="text-lg font-bold">{order.total}</span>
                                        <button className="px-4 py-2 border border-[var(--color-primary)] text-[var(--color-primary)] rounded-full hover:bg-[var(--color-primary)] hover:text-white transition">
                                            View Details
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default OrderHistory;








