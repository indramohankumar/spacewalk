import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BrandLogo } from './AutomotiveArt';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const token = localStorage.getItem('token');
  const location = useLocation();

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-[#080808] gap-4">
        <BrandLogo size="md" />
        <div className="w-36 h-[2px] bg-[#252525] overflow-hidden rounded-full">
          <div className="w-1/2 h-full bg-[#FFD400] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!token && !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default ProtectedRoute;
