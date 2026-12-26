import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import DriverAuthContext from '../context/DriverAuthContext';
import { BrandLogo } from './AutomotiveArt';

const DriverProtectWrapper = ({ children }) => {
  const { driver, loading } = useContext(DriverAuthContext);
  const token = localStorage.getItem('token');

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-[#080808] gap-4">
        <BrandLogo size="md" showTagline />
        <div className="w-36 h-[2px] bg-[#252525] overflow-hidden rounded-full">
          <div className="w-1/2 h-full bg-[#FFD400] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!token && !driver) {
    return <Navigate to="/driverlogin" replace />;
  }

  return children;
};

export default DriverProtectWrapper;
