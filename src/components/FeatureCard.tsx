import React from 'react';

interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  gradient: string;
  onClick?: () => void;
  isActive?: boolean;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  icon,
  title,
  description,
  gradient,
  onClick,
  isActive = false
}) => {
  return (
    <div 
      className={`
        relative p-6 rounded-2xl cursor-pointer transition-all duration-300 transform hover:scale-105
        ${gradient} 
        ${isActive ? 'scale-105 shadow-hard' : 'shadow-soft hover:shadow-medium'}
        backdrop-blur-sm border border-white/10
        group
      `}
      onClick={onClick}
    >
      <div className="relative z-10">
        <div className="text-3xl mb-3 group-hover:animate-bounce-slow">
          {icon}
        </div>
        <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-white/90 transition-colors">
          {title}
        </h3>
        <p className="text-sm text-white/80 leading-relaxed group-hover:text-white/70 transition-colors">
          {description}
        </p>
      </div>
      
      {/* Hover effect overlay */}
      <div className="absolute inset-0 rounded-2xl bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      {/* Active indicator */}
      {isActive && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-success-400 rounded-full animate-pulse shadow-glow" />
      )}
    </div>
  );
};