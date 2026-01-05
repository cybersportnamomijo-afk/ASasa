import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { generateFighter, generateBattleCommentary } from './services/geminiService';
import BattleCanvas from './components/BattleCanvas';
import FighterCard from './components/FighterCard';
import { Fighter, BattlePhase } from './types';
import { Swords, RefreshCw, Trophy, Skull } from 'lucide-react';

const App: React.FC = () => {
  const [phase, setPhase] = useState<BattlePhase>(BattlePhase.SETUP);
  const [player1, setPlayer1] = useState<Fighter | null>(null);
  const [player2, setPlayer2] = useState<Fighter | null>(null);
  const [loadingP1, setLoadingP1] = useState(false);
  const [loadingP2, setLoadingP2] = useState(false);
  
  // Real-time HP tracking for UI
  const [hpState, setHpState] = useState({ p1: 1000, p2: 1000, p1Max: 1000, p2Max: 1000 });
  
  const [winner, setWinner] = useState<Fighter | null>(null);
  const [commentary, setCommentary] = useState<string>("");

  useEffect(() => {
    // Initial fetch
    handleGenerateP1();
    handleGenerateP2();
  }, []);

  const handleGenerateP1 = async () => {
    setLoadingP1(true);
    const f = await generateFighter('left');
    setPlayer1(f);
    setHpState(prev => ({ ...prev, p1: f.maxHp, p1Max: f.maxHp }));
    setLoadingP1(false);
  };

  const handleGenerateP2 = async () => {
    setLoadingP2(true);
    const f = await generateFighter('right');
    setPlayer2(f);
    setHpState(prev => ({ ...prev, p2: f.maxHp, p2Max: f.maxHp }));
    setLoadingP2(false);
  };

  const startBattle = () => {
    if (!player1 || !player2) return;
    setPhase(BattlePhase.FIGHTING);
    setWinner(null);
    setCommentary("");
    setHpState({
        p1: player1.maxHp, p1Max: player1.maxHp,
        p2: player2.maxHp, p2Max: player2.maxHp
    });
  };

  const handleBattleEnd = async (winningFighter: Fighter) => {
    setPhase(BattlePhase.VICTORY);
    setWinner(winningFighter);
    
    if (player1 && player2) {
        const loser = winningFighter.id === player1.id ? player2 : player1;
        const text = await generateBattleCommentary(winningFighter, loser);
        setCommentary(text);
    }
  };

  const updateHp = (p1Hp: number, p2Hp: number) => {
      setHpState(prev => ({ ...prev, p1: p1Hp, p2: p2Hp }));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-cyan-500 selection:text-black overflow-x-hidden">
      {/* Navbar */}
      <header className="py-6 border-b border-gray-800 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <h1 className="text-3xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500 animate-pulse">
            ANIME STICK ARENA
          </h1>
          <div className="text-xs text-gray-500 font-mono hidden md:block">
            AI-POWERED BATTLE SIMULATOR
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 relative">
        
        {/* Battle HUD */}
        {(phase === BattlePhase.FIGHTING || phase === BattlePhase.VICTORY) && player1 && player2 && (
            <div className="mb-6 flex justify-between items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                {/* P1 Bar */}
                <div className="flex-1">
                    <div className="flex justify-between mb-1">
                        <span className="font-bold text-cyan-400 italic">{player1.name}</span>
                        <span className="font-mono text-sm">{Math.floor(hpState.p1)} HP</span>
                    </div>
                    <div className="h-4 w-full bg-gray-800 rounded skew-x-[-20deg] overflow-hidden border border-gray-700">
                        <div 
                            className="h-full bg-cyan-500 transition-all duration-100 ease-out" 
                            style={{ width: `${Math.max(0, (hpState.p1 / hpState.p1Max) * 100)}%` }}
                        />
                    </div>
                </div>

                <div className="px-4 font-black text-2xl italic text-gray-600">VS</div>

                {/* P2 Bar */}
                <div className="flex-1">
                    <div className="flex justify-between mb-1">
                        <span className="font-mono text-sm">{Math.floor(hpState.p2)} HP</span>
                        <span className="font-bold text-red-500 italic text-right">{player2.name}</span>
                    </div>
                    <div className="h-4 w-full bg-gray-800 rounded skew-x-[20deg] overflow-hidden border border-gray-700">
                        <div 
                            className="h-full bg-red-500 transition-all duration-100 ease-out float-right" 
                            style={{ width: `${Math.max(0, (hpState.p2 / hpState.p2Max) * 100)}%` }}
                        />
                    </div>
                </div>
            </div>
        )}

        {/* Main Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Player 1 Card */}
            <div className="lg:col-span-3 order-2 lg:order-1 flex flex-col items-center">
                <FighterCard fighter={player1} side="left" loading={loadingP1} />
                {phase === BattlePhase.SETUP && (
                    <button 
                        onClick={handleGenerateP1} 
                        disabled={loadingP1}
                        className="mt-4 flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded text-sm transition-colors"
                    >
                        <RefreshCw size={16} className={loadingP1 ? "animate-spin" : ""} /> Reroll
                    </button>
                )}
            </div>

            {/* Center Arena */}
            <div className="lg:col-span-6 order-1 lg:order-2">
                <div className="relative">
                    {player1 && player2 ? (
                        <BattleCanvas 
                            player1={player1} 
                            player2={player2} 
                            phase={phase} 
                            onBattleEnd={handleBattleEnd}
                            onHpUpdate={updateHp}
                        />
                    ) : (
                        <div className="w-full h-[400px] bg-gray-900 border-4 border-gray-800 rounded-lg flex items-center justify-center text-gray-600">
                            Waiting for fighters...
                        </div>
                    )}

                    {/* Overlay Logic */}
                    {phase === BattlePhase.SETUP && !loadingP1 && !loadingP2 && player1 && player2 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-lg">
                            <button 
                                onClick={startBattle}
                                className="group relative px-8 py-4 bg-gradient-to-r from-pink-600 to-purple-600 rounded transform hover:scale-110 transition-all duration-200 shadow-[0_0_30px_rgba(236,72,153,0.5)] overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 skew-x-12" />
                                <div className="flex items-center gap-3">
                                    <Swords size={32} className="text-white" />
                                    <span className="text-2xl font-black italic text-white uppercase">FIGHT!</span>
                                </div>
                            </button>
                        </div>
                    )}

                    {phase === BattlePhase.VICTORY && winner && (
                         <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md rounded-lg p-6 text-center animate-in zoom-in duration-300">
                            <Trophy size={64} className="text-yellow-400 mb-4 animate-bounce" />
                            <h2 className="text-4xl font-black italic text-white mb-2 uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
                                KO!
                            </h2>
                            <h3 className="text-2xl font-bold text-white mb-4">
                                {winner.name} Wins!
                            </h3>
                            <p className="text-gray-300 max-w-md italic mb-8 border-l-4 border-pink-500 pl-4 text-left">
                                {commentary || "Analyzing battle data..."}
                            </p>
                            <button 
                                onClick={() => setPhase(BattlePhase.SETUP)}
                                className="px-6 py-3 bg-white text-black font-bold uppercase tracking-wider hover:bg-gray-200 transition-colors rounded"
                            >
                                Play Again
                            </button>
                         </div>
                    )}
                </div>
            </div>

            {/* Player 2 Card */}
            <div className="lg:col-span-3 order-3 flex flex-col items-center">
                <FighterCard fighter={player2} side="right" loading={loadingP2} />
                {phase === BattlePhase.SETUP && (
                    <button 
                        onClick={handleGenerateP2} 
                        disabled={loadingP2}
                        className="mt-4 flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded text-sm transition-colors"
                    >
                        <RefreshCw size={16} className={loadingP2 ? "animate-spin" : ""} /> Reroll
                    </button>
                )}
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;
