import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';

const ProtectedRoute = ({ children }) => {
  const { isLoaded, isSignedIn } = useAuth();
  const location = useLocation();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#ffffff] dark:bg-[#0a0d14]">
        <div className="w-7 h-7 border-2 border-[#1a4be0] dark:border-[#5ab9fc] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isSignedIn) {
    const target = `${location.pathname}${location.search}`;
    const redirectParam = target && target !== '/dashboard' ? `&redirect=${encodeURIComponent(target)}` : '';
    return <Navigate to={`/?sign_in=true${redirectParam}`} replace />;
  }

  return children;
};

export default ProtectedRoute;
