import React from 'react';

export const Header: React.FC = () => {
  return (
    <div className="text-center mb-8 animate-fade-in">
      {/* Extension Icon */}
      <div className="flex justify-center mb-4 animate-slide-up">
        <div className="relative">
          <img 
            src="/icons/icon48.png" 
            alt="Extension Icon" 
            className="w-16 h-16 rounded-2xl shadow-medium animate-float"
          />
          <div className="absolute -inset-1 bg-gradient-to-r from-primary-500/20 to-secondary-500/20 rounded-2xl blur opacity-50"></div>
        </div>
      </div>

      <div className="relative inline-block">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-400 via-secondary-400 to-accent-400 bg-clip-text text-white animate-slide-up animation-delay-100">
          Chrome Extension Toolkit
        </h1>
        <div className="absolute -inset-1 bg-gradient-to-r from-primary-600/20 via-secondary-600/20 to-accent-600/20 rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-1000"></div>
      </div>
      
      <p className="text-gray-400 mt-2 text-sm max-w-80 mx-auto animate-slide-up animation-delay-200">
        A powerful React + TypeScript Chrome extension template with comprehensive utilities
      </p>
      
      <div className="flex items-center justify-center gap-2 mt-4 animate-slide-up animation-delay-300">
        <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20">
          <div className="w-2 h-2 rounded-full bg-success-400 animate-pulse"></div>
          <span className="text-xs text-primary-300 font-medium">React 19</span>
        </div>
        <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-secondary-500/10 border border-secondary-500/20">
          <div className="w-2 h-2 rounded-full bg-secondary-400 animate-pulse"></div>
          <span className="text-xs text-secondary-300 font-medium">TypeScript</span>
        </div>
        <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-accent-500/10 border border-accent-500/20">
          <div className="w-2 h-2 rounded-full bg-accent-400 animate-pulse"></div>
          <span className="text-xs text-accent-300 font-medium">Vite</span>
        </div>
      </div>
    </div>
  );
};