import React, { useState, useEffect } from 'react';

interface StatusIndicatorProps {
  label: string;
  checkFunction: () => Promise<boolean>;
  className?: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  label,
  checkFunction,
  className = ''
}) => {
  const [status, setStatus] = useState<'checking' | 'available' | 'unavailable'>('checking');

  useEffect(() => {
    let mounted = true;
    
    const checkStatus = async () => {
      try {
        const isAvailable = await checkFunction();
        if (mounted) {
          setStatus(isAvailable ? 'available' : 'unavailable');
        }
      } catch (error) {
        if (mounted) {
          setStatus('unavailable');
        }
      }
    };

    checkStatus();
    
    return () => {
      mounted = false;
    };
  }, [checkFunction]);

  const getStatusIcon = () => {
    switch (status) {
      case 'checking':
        return <div className="w-2 h-2 rounded-full bg-warning-400 animate-pulse" />;
      case 'available':
        return <div className="w-2 h-2 rounded-full bg-success-400 animate-pulse" />;
      case 'unavailable':
        return <div className="w-2 h-2 rounded-full bg-danger-400" />;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'checking':
        return 'Checking...';
      case 'available':
        return 'Available';
      case 'unavailable':
        return 'Unavailable';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'checking':
        return 'text-warning-300';
      case 'available':
        return 'text-success-300';
      case 'unavailable':
        return 'text-danger-300';
    }
  };

  return (
    <div className={`flex items-center justify-between py-2 px-3 rounded-lg bg-gray-800/50 border border-gray-700/50 ${className}`}>
      <span className="text-xs text-gray-300 font-medium">{label}</span>
      <div className="flex items-center gap-2">
        {getStatusIcon()}
        <span className={`text-xs font-medium ${getStatusColor()}`}>
          {getStatusText()}
        </span>
      </div>
    </div>
  );
};