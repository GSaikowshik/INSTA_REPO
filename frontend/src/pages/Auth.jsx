import React from 'react';
import { Navigate, useSearchParams, useLocation } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';

const Auth = () => {
  const { isSignedIn, isLoaded } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isSignedIn) {
    return <Navigate to="/dashboard" replace />;
  }

  const isSignUp = searchParams.get('mode') === 'sign-up' || location.pathname === '/signup';
  return <Navigate to={isSignUp ? "/?sign_up=true" : "/?sign_in=true"} replace />;
};

export default Auth;
