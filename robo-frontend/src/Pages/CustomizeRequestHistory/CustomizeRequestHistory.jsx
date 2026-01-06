import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';
import { FileText, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

/**
 * Customize Request History Page
 * 
 * Displays user's customization request history
 * TODO: Connect to backend API to fetch real request data
 */
const CustomizeRequestHistory = () => {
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

    // Sample request data - Replace with API call
    const requests = [
        {
            id: 'REQ-001',
            date: '2024-01-15',
            status: 'Approved',
            title: 'Custom Robot Design',
            description: 'Request for custom robot with specific sensors and AI capabilities',
            estimatedPrice: 'NPR 25,000'
        },
        {
            id: 'REQ-002',
            date: '2024-01-12',
            status: 'Pending',
            title: 'Modified Kit Configuration',
            description: 'Need to modify existing kit with additional components',
            estimatedPrice: 'NPR 15,000'
        },
        {
            id: 'REQ-003',
            date: '2024-01-08',
            status: 'Rejected',
            title: 'Special Feature Request',
            description: 'Request for special feature implementation',
            estimatedPrice: 'NPR 30,000'
        }
    ];

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Approved':
                return <CheckCircle className="icon-sm text-green-500" />;
            case 'Pending':
                return <Clock className="icon-sm text-yellow-500" />;
            case 'Rejected':
                return <XCircle className="icon-sm text-red-500" />;
            default:
                return <AlertCircle className="icon-sm text-gray-500" />;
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
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">
                            Customize Request History
                        </h1>
                        <button
                            onClick={() => navigate('/custom')}
                            className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-full hover:bg-[var(--color-primary-dark)] transition">
                            New Request
                        </button>
                    </div>

                    {requests.length === 0 ? (
                        <div className="text-center py-12">
                            <FileText className="icon-lg mx-auto mb-4 text-gray-400" />
                            <p className="text-gray-600 mb-4">No customization requests found</p>
                            <button
                                onClick={() => navigate('/custom')}
                                className="px-6 py-2 bg-[var(--color-primary)] text-white rounded-full">
                                Create New Request
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {requests.map((request) => (
                                <div
                                    key={request.id}
                                    className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex-1">
                                            <h3 className="text-lg font-semibold mb-1">{request.title}</h3>
                                            <p className="text-sm text-gray-600 mb-2">Request ID: {request.id}</p>
                                            <p className="text-sm text-gray-500">Submitted on {request.date}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {getStatusIcon(request.status)}
                                            <span className={`font-medium ${
                                                request.status === 'Approved' ? 'text-green-600' :
                                                request.status === 'Pending' ? 'text-yellow-600' :
                                                'text-red-600'
                                            }`}>
                                                {request.status}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <div className="mb-4">
                                        <p className="text-sm text-gray-700">{request.description}</p>
                                    </div>
                                    
                                    <div className="flex justify-between items-center">
                                        <span className="text-lg font-bold">Estimated: {request.estimatedPrice}</span>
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

export default CustomizeRequestHistory;








