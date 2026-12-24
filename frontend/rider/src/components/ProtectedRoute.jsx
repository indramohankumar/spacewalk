import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    const token = localStorage.getItem('token');

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-white">
                <p className="text-xl font-semibold text-gray-500 animate-pulse">Loading...</p>
            </div>
        );
    }

    if (!token && !user) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;
