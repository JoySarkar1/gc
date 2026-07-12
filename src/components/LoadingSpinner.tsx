import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-600">
      <img
        src="/logo.png?v=2"
        alt="GC BAZAR Logo"
        className="h-48 w-auto animate-pulse-logo mb-4"
        width="192"
        height="192"
        loading="eager"
      />
    </div>
  );
};

export default LoadingSpinner;