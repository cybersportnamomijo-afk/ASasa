import React from 'react';
import { Fighter } from '../types';
import { Shield, Zap, Sword, Flame } from 'lucide-react';

interface FighterCardProps {
  fighter: Fighter | null;
  side: 'left' | 'right';
  loading?: boolean;
}

const FighterCard: React.FC<FighterCardProps> = ({ fighter, side, loading }) => {
  if (loading) {
    return (
      <div className={`w-full md:w-80 h-96 bg-gray-800 rounded-xl animate-pulse border-2 border-gray-700 flex items-center justify-center`}>
        <span className="text-gray-500 font-mono">Summoning...</span>
      </div>
    );
  }

  if (!fighter) {
    return (
      <div className={`w-full md:w-80 h-96 bg-gray-900/50 rounded-xl border-2 border-dashed border-gray-700 flex items-center justify-center text-gray-500`}>
        No Fighter Selected
      </div>
    );
  }

  return (
    <div 
      className={`w-full md:w-80 bg-gray-900 rounded-xl border-2 overflow-hidden transition-all duration-300 hover:scale-105 shadow-lg relative group`}
      style={{ borderColor: fighter.color, boxShadow: `0 0 20px ${fighter.color}40` }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80 pointer-events-none" />
      
      {/* Header */}
      <div className="p-4 relative z-10">
        <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic" style={{ textShadow: `2px 2px 0px ${fighter.color}` }}>
          {fighter.name}
        </h2>
        <p className="text-sm font-bold opacity-80" style={{ color: fighter.color }}>"{fighter.epithet}"</p>
      </div>

      {/* Stats Grid */}
      <div className="px-4 py-2 space-y-3 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center text-gray-300"><Sword size={16} className="mr-2"/> Strength</div>
          <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-red-500" style={{ width: `${fighter.stats.strength}%` }}></div>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center text-gray-300"><Zap size={16} className="mr-2"/> Speed</div>
          <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-yellow-400" style={{ width: `${fighter.stats.speed}%` }}></div>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center text-gray-300"><Shield size={16} className="mr-2"/> Defense</div>
          <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500" style={{ width: `${fighter.stats.defense}%` }}></div>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center text-gray-300"><Flame size={16} className="mr-2"/> Ki</div>
          <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-purple-500" style={{ width: `${fighter.stats.ki}%` }}></div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 border-t border-gray-800 relative z-10 bg-gray-900/80 mt-4">
        <div className="mb-2">
            <span className="text-xs text-gray-500 uppercase font-bold">Style</span>
            <p className="text-gray-200 text-sm font-semibold">{fighter.style}</p>
        </div>
        <div className="mb-2">
            <span className="text-xs text-gray-500 uppercase font-bold">Ult. Move</span>
            <p className="text-white text-sm font-black italic">{fighter.specialMove}</p>
        </div>
        <div>
             <span className="text-xs text-gray-500 uppercase font-bold">Bio</span>
             <p className="text-xs text-gray-400 leading-tight">{fighter.description}</p>
        </div>
      </div>
      
      {/* Decorative Kanji/Icon BG */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-9xl opacity-5 pointer-events-none font-black text-white select-none">
        闘
      </div>
    </div>
  );
};

export default FighterCard;
