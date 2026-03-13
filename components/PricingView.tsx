import React from 'react';
import { Check } from 'lucide-react';

export default function PricingView() {
  return (
    <div className="flex flex-col h-full items-center justify-center py-10 overflow-y-auto">
      <div className="text-center mb-16 mt-10">
        <h4 className="text-purple-400 text-sm font-bold tracking-widest uppercase mb-4">Pricing Plans</h4>
        <h2 className="text-5xl font-bold text-white mb-6">Choose your plan</h2>
        <p className="text-gray-400 max-w-2xl mx-auto text-lg">
          Unlock advanced features and scale your productivity with our flexible pricing options tailored for your growth.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto w-full px-4 pb-20">
        {/* Free Plan */}
        <div className="bg-[#150a1d] border border-[#2a1b3d] rounded-3xl p-8 flex flex-col">
          <h3 className="text-2xl font-bold text-white mb-2">Free</h3>
          <div className="flex items-baseline gap-1 mb-4">
            <span className="text-5xl font-bold text-white">$0</span>
            <span className="text-gray-400">/month</span>
          </div>
          <p className="text-gray-400 mb-8 h-12">Perfect for individuals starting their journey.</p>
          <button className="w-full py-3 rounded-xl bg-[#251833] text-white font-semibold hover:bg-[#3b2854] transition-colors mb-8">
            Get Started
          </button>
          <div className="space-y-4 flex-1">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-purple-400" />
              </div>
              <span className="text-gray-300">Basic analytics</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-purple-400" />
              </div>
              <span className="text-gray-300">Up to 3 projects</span>
            </div>
          </div>
        </div>

        {/* Pro Plan */}
        <div className="bg-[#1a1124] border-2 border-purple-500 rounded-3xl p-8 flex flex-col relative transform md:-translate-y-4 shadow-[0_0_40px_rgba(168,85,247,0.15)]">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-[#b026ff] to-[#8b26ff] text-white text-xs font-bold tracking-wider uppercase">
            Best Value
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Pro</h3>
          <div className="flex items-baseline gap-1 mb-4">
            <span className="text-5xl font-bold text-white">$29</span>
            <span className="text-gray-400">/month</span>
          </div>
          <p className="text-gray-400 mb-8 h-12">For power users and growing teams.</p>
          <button className="w-full py-3 rounded-xl bg-gradient-to-r from-[#b026ff] to-[#8b26ff] text-white font-semibold hover:opacity-90 transition-opacity mb-8 shadow-[0_4px_20px_rgba(176,38,255,0.3)]">
            Upgrade Now
          </button>
          <div className="space-y-4 flex-1">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-purple-400" />
              </div>
              <span className="text-gray-300">Advanced analytics</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-purple-400" />
              </div>
              <span className="text-gray-300">Unlimited projects</span>
            </div>
          </div>
        </div>

        {/* Enterprise Plan */}
        <div className="bg-[#150a1d] border border-[#2a1b3d] rounded-3xl p-8 flex flex-col">
          <h3 className="text-2xl font-bold text-white mb-2">Enterprise</h3>
          <div className="flex items-baseline gap-1 mb-4">
            <span className="text-5xl font-bold text-white">$99</span>
            <span className="text-gray-400">/month</span>
          </div>
          <p className="text-gray-400 mb-8 h-12">Robust solutions for large organizations.</p>
          <button className="w-full py-3 rounded-xl bg-[#251833] text-white font-semibold hover:bg-[#3b2854] transition-colors mb-8">
            Contact Sales
          </button>
          <div className="space-y-4 flex-1">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-purple-400" />
              </div>
              <span className="text-gray-300">Dedicated account manager</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-purple-400" />
              </div>
              <span className="text-gray-300">Custom contracts & billing</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
