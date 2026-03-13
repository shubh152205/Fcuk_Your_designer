'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  LayoutGrid,
  History,
  Settings,
  Zap,
  LogOut,
  LogIn
} from 'lucide-react';
import GeneratorView from '@/components/GeneratorView';
import LibraryView from '@/components/LibraryView';
import RecentView from '@/components/RecentView';
import SettingsView from '@/components/SettingsView';
import PricingView from '@/components/PricingView';
import { useFirebase } from '@/components/FirebaseProvider';

export default function ThumbnailDesigner() {
  const [currentView, setCurrentView] = useState('generator');
  const { user, signInWithGoogle, logout } = useFirebase();

  const renderView = () => {
    switch (currentView) {
      case 'generator':
        return <GeneratorView />;
      case 'library':
        return <LibraryView onNavigate={setCurrentView} />;
      case 'recent':
        return <RecentView onNavigate={setCurrentView} />;
      case 'settings':
        return <SettingsView />;
      case 'pricing':
        return <PricingView />;
      default:
        return <GeneratorView />;
    }
  };

  const getViewTitle = () => {
    switch (currentView) {
      case 'generator': return 'Thumbnail Workspace';
      case 'library': return 'My Library';
      case 'recent': return 'Recent Activity';
      case 'settings': return 'Settings';
      case 'pricing': return 'Pricing Plans';
      default: return 'Thumbnail Workspace';
    }
  };

  return (
    <div className="flex h-screen bg-[#0d0514] text-white font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-[#12081a] border-r border-white/5 flex flex-col justify-between p-4 shrink-0 hidden md:flex">
        <div>
          <div className="flex items-center gap-3 px-2 py-4 mb-6">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#b026ff] to-[#8b26ff] flex items-center justify-center shadow-[0_0_15px_rgba(176,38,255,0.5)]">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg leading-tight">GenVibe</h1>
              <p className="text-purple-400 text-xs font-medium">AI Studio</p>
            </div>
          </div>

          <nav className="space-y-2">
            <button 
              onClick={() => setCurrentView('generator')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                currentView === 'generator' 
                  ? 'bg-gradient-to-r from-[#b026ff] to-[#8b26ff] text-white shadow-[0_4px_20px_rgba(176,38,255,0.3)]' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles className="w-5 h-5" />
              Generator
            </button>
            <button 
              onClick={() => setCurrentView('library')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                currentView === 'library' 
                  ? 'bg-gradient-to-r from-[#b026ff] to-[#8b26ff] text-white shadow-[0_4px_20px_rgba(176,38,255,0.3)]' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutGrid className="w-5 h-5" />
              My Library
            </button>
            <button 
              onClick={() => setCurrentView('recent')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                currentView === 'recent' 
                  ? 'bg-gradient-to-r from-[#b026ff] to-[#8b26ff] text-white shadow-[0_4px_20px_rgba(176,38,255,0.3)]' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <History className="w-5 h-5" />
              Recent
            </button>
            <button 
              onClick={() => setCurrentView('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                currentView === 'settings' 
                  ? 'bg-gradient-to-r from-[#b026ff] to-[#8b26ff] text-white shadow-[0_4px_20px_rgba(176,38,255,0.3)]' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Settings className="w-5 h-5" />
              Settings
            </button>
          </nav>
        </div>

        <div className="flex flex-col gap-4">
          <div className="p-4 rounded-2xl bg-[#1a1124] border border-purple-500/20 relative overflow-hidden">
            <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-purple-500/20 blur-2xl rounded-full"></div>
            <h4 className="text-purple-400 text-xs font-bold tracking-wider mb-2 relative z-10">PRO PLAN</h4>
            <p className="text-gray-300 text-sm mb-4 leading-relaxed relative z-10">Unlimited AI generations and 4K exports.</p>
            <button 
              onClick={() => setCurrentView('pricing')}
              className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#b026ff] to-[#8b26ff] text-white text-sm font-semibold hover:opacity-90 transition-opacity relative z-10 shadow-[0_4px_15px_rgba(176,38,255,0.3)]"
            >
              Upgrade Now
            </button>
          </div>
          
          {user ? (
            <button 
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#2a1b3d] text-gray-300 text-sm font-semibold hover:bg-[#3b2854] hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          ) : (
            <button 
              onClick={signInWithGoogle}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#2a1b3d] text-gray-300 text-sm font-semibold hover:bg-[#3b2854] hover:text-white transition-colors"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Topbar */}
        <header className="h-[72px] flex items-center justify-between px-6 md:px-8 border-b border-white/5 shrink-0 bg-[#12081a]">
          <div className="flex items-center gap-3">
            {currentView === 'library' && <LayoutGrid className="w-6 h-6 text-purple-400" />}
            {currentView === 'settings' && <Settings className="w-6 h-6 text-purple-400" />}
            <h2 className="text-xl font-bold text-white">{getViewTitle()}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#1a1124] border border-purple-500/20 text-purple-400 text-sm font-medium shadow-[0_0_10px_rgba(168,85,247,0.1)]">
              <Zap className="w-4 h-4 text-purple-400 fill-purple-400" />
              124 Credits
            </div>
            <div className="w-10 h-10 rounded-full bg-gray-700 overflow-hidden border border-white/10 shrink-0">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-purple-500/20 text-purple-400">
                  {user?.displayName?.charAt(0) || 'U'}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          {renderView()}
        </div>
      </main>
    </div>
  );
}
