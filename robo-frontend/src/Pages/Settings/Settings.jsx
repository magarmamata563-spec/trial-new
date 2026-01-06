import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import { Settings as SettingsIcon, User, Lock, Bell, Shield } from 'lucide-react';

/**
 * Settings Page
 * 
 * User account settings and preferences
 * TODO: Connect to backend API to save/load settings
 */
const Settings = () => {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('profile');

    useEffect(() => {
        // Check if user is logged in
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
        
        if (!token) {
            navigate('/login');
        } else {
            setIsLoggedIn(true);
            if (userStr) {
                try {
                    setUser(JSON.parse(userStr));
                } catch (error) {
                    console.error('Error parsing user data:', error);
                }
            }
        }
    }, [navigate]);

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'security', label: 'Security', icon: Lock },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'privacy', label: 'Privacy', icon: Shield }
    ];

    if (!isLoggedIn) {
        return null; // Will redirect
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-3xl font-bold mb-6 text-[var(--color-text-primary)]">
                        Settings
                    </h1>

                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Sidebar Navigation */}
                        <div className="w-full md:w-64">
                            <div className="bg-white rounded-lg shadow-md p-4">
                                <nav className="space-y-2">
                                    {tabs.map((tab) => {
                                        const IconComponent = tab.icon;
                                        return (
                                            <button
                                                key={tab.id}
                                                onClick={() => setActiveTab(tab.id)}
                                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                                                    activeTab === tab.id
                                                        ? 'bg-[var(--color-primary)] text-white'
                                                        : 'hover:bg-gray-100 text-gray-700'
                                                }`}>
                                                <IconComponent className="icon-sm" />
                                                <span>{tab.label}</span>
                                            </button>
                                        );
                                    })}
                                </nav>
                            </div>
                        </div>

                        {/* Content Area */}
                        <div className="flex-1">
                            <div className="bg-white rounded-lg shadow-md p-6">
                                {activeTab === 'profile' && (
                                    <div>
                                        <h2 className="text-2xl font-semibold mb-6">Profile Settings</h2>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium mb-2">Full Name</label>
                                                <input
                                                    type="text"
                                                    defaultValue={user?.fullName || user?.fullname || ''}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-2">Email</label>
                                                <input
                                                    type="email"
                                                    defaultValue={user?.email || ''}
                                                    disabled
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                                                />
                                                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                                            </div>
                                            <button className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-full hover:bg-[var(--color-primary-dark)] transition">
                                                Save Changes
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'security' && (
                                    <div>
                                        <h2 className="text-2xl font-semibold mb-6">Security Settings</h2>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium mb-2">Current Password</label>
                                                <input
                                                    type="password"
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-2">New Password</label>
                                                <input
                                                    type="password"
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-2">Confirm New Password</label>
                                                <input
                                                    type="password"
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                                                />
                                            </div>
                                            <button className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-full hover:bg-[var(--color-primary-dark)] transition">
                                                Update Password
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'notifications' && (
                                    <div>
                                        <h2 className="text-2xl font-semibold mb-6">Notification Settings</h2>
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-medium">Email Notifications</p>
                                                    <p className="text-sm text-gray-600">Receive updates via email</p>
                                                </div>
                                                <input type="checkbox" defaultChecked className="w-5 h-5" />
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-medium">Order Updates</p>
                                                    <p className="text-sm text-gray-600">Get notified about order status</p>
                                                </div>
                                                <input type="checkbox" defaultChecked className="w-5 h-5" />
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-medium">Promotional Emails</p>
                                                    <p className="text-sm text-gray-600">Receive offers and promotions</p>
                                                </div>
                                                <input type="checkbox" className="w-5 h-5" />
                                            </div>
                                            <button className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-full hover:bg-[var(--color-primary-dark)] transition">
                                                Save Preferences
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'privacy' && (
                                    <div>
                                        <h2 className="text-2xl font-semibold mb-6">Privacy Settings</h2>
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-medium">Profile Visibility</p>
                                                    <p className="text-sm text-gray-600">Make your profile visible to others</p>
                                                </div>
                                                <input type="checkbox" className="w-5 h-5" />
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-medium">Data Sharing</p>
                                                    <p className="text-sm text-gray-600">Allow data sharing for analytics</p>
                                                </div>
                                                <input type="checkbox" className="w-5 h-5" />
                                            </div>
                                            <button className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-full hover:bg-[var(--color-primary-dark)] transition">
                                                Save Privacy Settings
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Settings;








