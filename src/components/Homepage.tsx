import React, { useState, useCallback } from 'react';
import { Header } from './Header';
import { FeatureCard } from './FeatureCard';
import { StatusIndicator } from './StatusIndicator';
import { ActionButton } from './ActionButton';
import { 
  getActiveTab, 
  getStorageItem, 
  startDOMInspection, 
  stopDOMInspection, 
  getSelectedElementInfo,
  isExtensionContextValid
} from '../utils';

export const Homepage: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [inspectionActive, setInspectionActive] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedElement, setSelectedElement] = useState<any>(null);

  const features = [
    {
      id: 'tabs',
      icon: '🗂️',
      title: 'Tab Management',
      description: 'Get active tabs, create new ones, and manage your browser tabs programmatically',
      gradient: 'bg-gradient-to-br from-primary-500/80 to-primary-700/80'
    },
    {
      id: 'storage',
      icon: '💾',
      title: 'Storage Utils',
      description: 'Store and retrieve data using Chrome\'s sync, local, and session storage APIs',
      gradient: 'bg-gradient-to-br from-secondary-500/80 to-secondary-700/80'
    },
    {
      id: 'messaging',
      icon: '📡',
      title: 'Messaging System',
      description: 'Send messages between popup, background, and content scripts seamlessly',
      gradient: 'bg-gradient-to-br from-accent-500/80 to-accent-700/80'
    },
    {
      id: 'inspector',
      icon: '🔍',
      title: 'DOM Inspector',
      description: 'Inspect and select DOM elements with visual highlighting and detailed information',
      gradient: 'bg-gradient-to-br from-success-500/80 to-success-700/80'
    }
  ];

  const checkChromeAPI = useCallback(async () => {
    try {
      return isExtensionContextValid();
    } catch {
      return false;
    }
  }, []);

  const checkTabsAPI = useCallback(async () => {
    try {
      if (!chrome?.tabs) return false;
      await getActiveTab();
      return true;
    } catch {
      return false;
    }
  }, []);

  const checkStorageAPI = useCallback(async () => {
    try {
      if (!chrome?.storage) return false;
      await getStorageItem('test');
      return true;
    } catch {
      return false;
    }
  }, []);

  const handleFeatureClick = async (featureId: string) => {
    setActiveFeature(featureId);
    setLoading(true);

    try {
      switch (featureId) {
        case 'tabs': {
          const activeTab = await getActiveTab();
          console.log('Active tab:', activeTab);
          break;
        }
        
        case 'storage':
          await getStorageItem('demo-key');
          console.log('Storage API tested');
          break;
        
        case 'messaging':
          console.log('Messaging system ready');
          break;
        
        case 'inspector':
          if (!inspectionActive) {
            await startDOMInspection();
            setInspectionActive(true);
          } else {
            await stopDOMInspection();
            setInspectionActive(false);
            setSelectedElement(null);
          }
          break;
      }
    } catch (error) {
      console.error(`Error with ${featureId}:`, error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetSelectedElement = async () => {
    setLoading(true);
    try {
      const element = await getSelectedElementInfo();
      setSelectedElement(element);
      console.log('Selected element:', element);
    } catch (error) {
      console.error('Error getting selected element:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6 overflow-hidden">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-500/10 rounded-full blur-3xl animate-float animation-delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-accent-500/10 rounded-full blur-2xl animate-pulse-slow"></div>
      </div>

      <div className="relative z-10 max-w-md mx-auto">
        <Header />

        {/* API Status */}
        <div className="mb-6 space-y-2 animate-slide-up animation-delay-300">
          <StatusIndicator
            label="Chrome Extension API"
            checkFunction={checkChromeAPI}
          />
          <StatusIndicator
            label="Tabs API"
            checkFunction={checkTabsAPI}
          />
          <StatusIndicator
            label="Storage API"
            checkFunction={checkStorageAPI}
          />
        </div>

        {/* Features Grid */}
        <div className="flex flex-col gap-4 mb-6 animate-slide-up animation-delay-400">
          {features.map((feature) => (
            <FeatureCard
              key={feature.id}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              gradient={feature.gradient}
              isActive={activeFeature === feature.id}
              onClick={() => handleFeatureClick(feature.id)}
            />
          ))}
        </div>

        {/* Inspector Controls */}
        {activeFeature === 'inspector' && (
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4 mb-6 animate-scale-in">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">DOM Inspector</h3>
              <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                inspectionActive ? 'bg-success-500/20 text-success-300' : 'bg-gray-600/50 text-gray-400'
              }`}>
                {inspectionActive ? 'Active' : 'Inactive'}
              </div>
            </div>

            
            <div className="space-y-2">
              <ActionButton
                onClick={() => handleFeatureClick('inspector')}
                variant={inspectionActive ? 'warning' : 'success'}
                size="sm"
                loading={loading}
                className="w-full"
              >
                {inspectionActive ? 'Stop Inspection' : 'Start Inspection'}
              </ActionButton>
              
              {inspectionActive && (
                <ActionButton
                  onClick={handleGetSelectedElement}
                  variant="primary"
                  size="sm"
                  loading={loading}
                  className="w-full"
                >
                  Get Selected Element
                </ActionButton>
              )}
            </div>

            {selectedElement && (
              <div className="mt-3 space-y-2">
                <div className="p-3 bg-gray-900/50 rounded-lg border border-gray-600/30">
                  <div className="text-xs text-gray-400 mb-1">Selected Element</div>
                  <div className="text-sm text-white font-mono">
                    {selectedElement.tagName.toLowerCase()}
                    {selectedElement.id && `#${selectedElement.id}`}
                    {selectedElement.className && `.${selectedElement.className.split(' ').slice(0, 2).join('.')}`}
                  </div>
                </div>

                {selectedElement.xpath && (
                  <div className="p-3 bg-gray-900/50 rounded-lg border border-gray-600/30">
                    <div className="text-xs text-gray-400 mb-1">XPath</div>
                    <div className="text-xs text-green-300 font-mono break-all">
                      {selectedElement.xpath}
                    </div>
                  </div>
                )}

                {selectedElement.cssSelector && (
                  <div className="p-3 bg-gray-900/50 rounded-lg border border-gray-600/30">
                    <div className="text-xs text-gray-400 mb-1">CSS Selector</div>
                    <div className="text-xs text-purple-300 font-mono break-all">
                      {selectedElement.cssSelector}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-gray-800/30 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-4 animate-slide-up animation-delay-500">
          <h3 className="text-sm font-semibold text-white mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            <ActionButton
              onClick={() => handleFeatureClick('tabs')}
              variant="primary"
              size="sm"
              loading={loading && activeFeature === 'tabs'}
            >
              Get Active Tab
            </ActionButton>
            <ActionButton
              onClick={() => handleFeatureClick('storage')}
              variant="secondary"
              size="sm"
              loading={loading && activeFeature === 'storage'}
            >
              Test Storage
            </ActionButton>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 animate-fade-in animation-delay-600">
          <p className="text-xs text-gray-500">
            Built with React 19 + TypeScript + Vite + TailwindCSS
          </p>
          <div className="flex justify-center items-center gap-1 mt-2">
            <div className="w-1 h-1 bg-primary-400 rounded-full animate-pulse"></div>
            <div className="w-1 h-1 bg-secondary-400 rounded-full animate-pulse animation-delay-200"></div>
            <div className="w-1 h-1 bg-accent-400 rounded-full animate-pulse animation-delay-400"></div>
          </div>
        </div>
      </div>
    </div>
  );
};