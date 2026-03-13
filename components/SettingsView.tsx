import React from 'react';
import { Languages, Moon, Key, Copy, Trash2, Plus } from 'lucide-react';

export default function SettingsView() {
  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto w-full">
      <div className="mb-10">
        <h2 className="text-3xl font-bold text-white mb-2">Account Preferences</h2>
        <p className="text-gray-400">Manage your AI generation environment, API keys, and communication settings.</p>
      </div>

      <div className="space-y-10">
        {/* General Section */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[#1a1124] border border-[#3b2854] flex items-center justify-center">
              <Languages className="w-4 h-4 text-purple-400" />
            </div>
            <h3 className="text-lg font-bold text-white">General</h3>
          </div>
          
          <div className="space-y-4">
            <div className="bg-[#150a1d] border border-[#2a1b3d] rounded-xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#1a1124] flex items-center justify-center">
                  <Languages className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h4 className="text-white font-medium">Display Language</h4>
                  <p className="text-sm text-gray-400">Primary language for the interface</p>
                </div>
              </div>
              <select className="bg-[#1a1124] border border-[#3b2854] rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-purple-500/50">
                <option>English (US)</option>
                <option>Spanish</option>
                <option>French</option>
              </select>
            </div>

            <div className="bg-[#150a1d] border border-[#2a1b3d] rounded-xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#1a1124] flex items-center justify-center">
                  <Moon className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h4 className="text-white font-medium">Appearance</h4>
                  <p className="text-sm text-gray-400">Customize how the app looks</p>
                </div>
              </div>
              <div className="flex items-center bg-[#1a1124] border border-[#3b2854] rounded-lg p-1">
                <button className="px-4 py-1.5 rounded-md bg-gradient-to-r from-[#b026ff] to-[#8b26ff] text-white text-sm font-medium">Light</button>
                <button className="px-4 py-1.5 rounded-md text-gray-400 hover:text-white text-sm font-medium transition-colors">Dark</button>
                <button className="px-4 py-1.5 rounded-md text-gray-400 hover:text-white text-sm font-medium transition-colors">System</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
