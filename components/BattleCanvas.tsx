import React, { useRef, useEffect, useState } from 'react';
import { Fighter, BattlePhase, Particle, HitText } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y } from '../constants';

interface BattleCanvasProps {
  player1: Fighter;
  player2: Fighter;
  phase: BattlePhase;
  onBattleEnd: (winner: Fighter) => void;
  onHpUpdate: (p1Hp: number, p2Hp: number) => void;
}

// Visual constants
const STICKMAN_HEIGHT = 60;
const HEAD_RADIUS = 10;

const BattleCanvas: React.FC<BattleCanvasProps> = ({ player1, player2, phase, onBattleEnd, onHpUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Game state refs (mutable for animation loop)
  const gameState = useRef({
    p1: { x: 100, y: GROUND_Y, vx: 0, vy: 0, hp: player1.maxHp, targetX: 100, state: 'IDLE', timer: 0, facing: 1 },
    p2: { x: 700, y: GROUND_Y, vx: 0, vy: 0, hp: player2.maxHp, targetX: 700, state: 'IDLE', timer: 0, facing: -1 },
    particles: [] as Particle[],
    texts: [] as HitText[],
    shake: 0,
    slowMo: 0,
    finished: false
  });

  useEffect(() => {
    // Reset state on new battle
    gameState.current = {
        p1: { x: 100, y: GROUND_Y, vx: 0, vy: 0, hp: player1.maxHp, targetX: 100, state: 'IDLE', timer: 0, facing: 1 },
        p2: { x: 700, y: GROUND_Y, vx: 0, vy: 0, hp: player2.maxHp, targetX: 700, state: 'IDLE', timer: 0, facing: -1 },
        particles: [],
        texts: [],
        shake: 0,
        slowMo: 0,
        finished: false
    };
  }, [player1.id, player2.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || phase !== BattlePhase.FIGHTING) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();

    const createExplosion = (x: number, y: number, color: string, count: number = 20) => {
      for (let i = 0; i < count; i++) {
        gameState.current.particles.push({
          x, y,
          vx: (Math.random() - 0.5) * 15,
          vy: (Math.random() - 0.5) * 15,
          life: 1.0,
          color: color,
          size: Math.random() * 4 + 2
        });
      }
    };

    const addText = (x: number, y: number, text: string, color: string, scale: number = 1) => {
        gameState.current.texts.push({
            x, y, text, color, life: 1.0, scale
        });
    };

    const updateFighterAI = (actor: any, opponent: any, stats: any, isP1: boolean) => {
        // Simple AI State Machine
        const dist = Math.abs(actor.x - opponent.x);
        
        // State transitions
        if (actor.state === 'IDLE') {
            if (dist > 60) {
                actor.state = 'RUN';
            } else {
                // Chance to attack based on speed
                if (Math.random() * 100 < stats.speed * 0.1) {
                    actor.state = 'ATTACK_WINDUP';
                    actor.timer = 10 + (100 - stats.speed) * 0.2; // Higher speed = lower windup
                }
            }
        } else if (actor.state === 'RUN') {
            // Move towards enemy
            const dir = opponent.x > actor.x ? 1 : -1;
            actor.facing = dir;
            const speed = 5 + (stats.speed * 0.1);
            actor.vx = dir * speed;
            actor.x += actor.vx;
            
            if (dist <= 60) {
                actor.state = 'IDLE';
                actor.vx = 0;
            }
        } else if (actor.state === 'ATTACK_WINDUP') {
            actor.timer--;
            if (actor.timer <= 0) {
                actor.state = 'ATTACKING';
                actor.timer = 5; // Active frames
                // Dash forward slightly
                actor.vx = actor.facing * 15;
            }
        } else if (actor.state === 'ATTACKING') {
            actor.x += actor.vx;
            actor.vx *= 0.8; // Friction
            actor.timer--;
            
            // Check Hit
            if (actor.timer > 0 && dist < 80 && opponent.state !== 'HIT' && opponent.state !== 'DODGE') {
                // Roll for Dodge
                const dodgeChance = (opponent === gameState.current.p1 ? player1.stats.speed : player2.stats.speed) * 0.3;
                if (Math.random() * 100 < dodgeChance) {
                    opponent.state = 'DODGE';
                    opponent.timer = 15;
                    opponent.vx = -actor.facing * 15; // Jump back
                    opponent.vy = -5;
                    addText(opponent.x, opponent.y - 50, "MISS", "#fff", 0.8);
                } else {
                    // HIT!
                    opponent.state = 'HIT';
                    opponent.timer = 10;
                    opponent.vx = actor.facing * 10; // Knockback
                    
                    // Damage Calc
                    const defense = opponent === gameState.current.p1 ? player1.stats.defense : player2.stats.defense;
                    const damage = Math.max(10, (stats.strength * 2) - (defense * 0.5) + (Math.random() * 20));
                    opponent.hp -= damage;
                    
                    // Visuals
                    gameState.current.shake = 10;
                    createExplosion((actor.x + opponent.x)/2, actor.y - 30, '#fff', 10);
                    createExplosion((actor.x + opponent.x)/2, actor.y - 30, isP1 ? player1.color : player2.color, 15);
                    addText(opponent.x, opponent.y - 80, Math.floor(damage).toString(), "#ff0000", 1.5 + (damage/50));

                    // Crit logic
                    if (Math.random() < 0.1) {
                         addText(opponent.x, opponent.y - 120, "CRIT!", "#ffff00", 2.0);
                         gameState.current.shake = 20;
                         gameState.current.slowMo = 10; // Slow motion frames
                    }
                }
            }

            if (actor.timer <= 0) {
                actor.state = 'RECOVERY';
                actor.timer = 20 - (stats.speed * 0.1);
            }
        } else if (actor.state === 'RECOVERY') {
            actor.vx = 0;
            actor.timer--;
            if (actor.timer <= 0) actor.state = 'IDLE';
        } else if (actor.state === 'HIT') {
            actor.x += actor.vx;
            actor.vx *= 0.9;
            actor.timer--;
            if (actor.timer <= 0) actor.state = 'IDLE';
        } else if (actor.state === 'DODGE') {
            actor.x += actor.vx;
            actor.vx *= 0.85;
            actor.timer--;
            if (actor.timer <= 0) actor.state = 'IDLE';
        }

        // Boundaries
        if (actor.x < 20) actor.x = 20;
        if (actor.x > CANVAS_WIDTH - 20) actor.x = CANVAS_WIDTH - 20;
    };

    const drawStickman = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string, facing: number, state: string, timer: number) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(facing, 1); // Flip if facing left

        // Aura
        ctx.shadowBlur = 15;
        ctx.shadowColor = color;

        // Legs
        ctx.beginPath();
        if (state === 'RUN') {
            const time = performance.now() * 0.02;
            ctx.moveTo(0, -20);
            ctx.lineTo(-10 + Math.sin(time) * 15, 0); // Back leg
            ctx.moveTo(0, -20);
            ctx.lineTo(10 - Math.sin(time) * 15, 0); // Front leg
        } else if (state === 'ATTACKING') {
            ctx.moveTo(0, -20);
            ctx.lineTo(-15, 0);
            ctx.moveTo(0, -20);
            ctx.lineTo(20, 0);
        } else {
             ctx.moveTo(0, -20);
             ctx.lineTo(-10, 0);
             ctx.moveTo(0, -20);
             ctx.lineTo(10, 0);
        }
        ctx.stroke();

        // Body
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(0, -50);
        ctx.stroke();

        // Arms
        ctx.beginPath();
        if (state === 'ATTACKING') {
             ctx.moveTo(0, -45);
             ctx.lineTo(25, -45); // Punch!
        } else if (state === 'IDLE') {
             ctx.moveTo(0, -45);
             ctx.lineTo(10, -30);
             ctx.moveTo(0, -45);
             ctx.lineTo(-10, -30);
        } else if (state === 'RUN') {
             const time = performance.now() * 0.02;
             ctx.moveTo(0, -45);
             ctx.lineTo(15 * Math.sin(time), -30);
             ctx.moveTo(0, -45);
             ctx.lineTo(-15 * Math.sin(time), -30);
        }
        ctx.stroke();

        // Head
        ctx.beginPath();
        ctx.arc(0, -60, HEAD_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = '#000';
        ctx.fill();
        ctx.stroke();

        // Eyes (Anime flare)
        ctx.fillStyle = color;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        if (state === 'ATTACKING' || state === 'ATTACK_WINDUP') {
             ctx.moveTo(5, -62);
             ctx.lineTo(12, -62);
             ctx.lineTo(5, -58);
        } else {
            ctx.arc(6, -62, 2, 0, Math.PI*2);
        }
        ctx.fill();

        ctx.restore();
    };

    const loop = (timestamp: number) => {
      // Delta time control for consistent speed (simplified here)
      const dt = timestamp - lastTime;
      
      if (gameState.current.slowMo > 0) {
          gameState.current.slowMo--;
          // Skip every other frame effectively or just update logic less often
          if (gameState.current.slowMo % 2 !== 0) {
              animationFrameId = requestAnimationFrame(loop);
              return; 
          }
      }

      lastTime = timestamp;

      // Clear
      ctx.fillStyle = '#111827'; // Dark gray bg
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Background Grid/Effect
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for(let i=0; i<CANVAS_WIDTH; i+=50) { ctx.moveTo(i,0); ctx.lineTo(i, CANVAS_HEIGHT); }
      for(let i=0; i<CANVAS_HEIGHT; i+=50) { ctx.moveTo(0,i); ctx.lineTo(CANVAS_WIDTH, i); }
      ctx.stroke();

      // Shake effect
      const shakeX = (Math.random() - 0.5) * gameState.current.shake;
      const shakeY = (Math.random() - 0.5) * gameState.current.shake;
      ctx.save();
      ctx.translate(shakeX, shakeY);
      if (gameState.current.shake > 0) gameState.current.shake *= 0.9;
      if (gameState.current.shake < 0.5) gameState.current.shake = 0;

      // Logic Updates
      if (!gameState.current.finished) {
          updateFighterAI(gameState.current.p1, gameState.current.p2, player1.stats, true);
          updateFighterAI(gameState.current.p2, gameState.current.p1, player2.stats, false);
      }

      // Check Death
      if (!gameState.current.finished) {
          if (gameState.current.p1.hp <= 0) {
              gameState.current.p1.hp = 0;
              gameState.current.finished = true;
              onBattleEnd(player2);
          } else if (gameState.current.p2.hp <= 0) {
              gameState.current.p2.hp = 0;
              gameState.current.finished = true;
              onBattleEnd(player1);
          }
          // Sync HP to React State
          onHpUpdate(gameState.current.p1.hp, gameState.current.p2.hp);
      }

      // Draw Floor
      ctx.fillStyle = '#374151';
      ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 10);

      // Draw Fighters
      drawStickman(ctx, gameState.current.p1.x, gameState.current.p1.y, player1.color, gameState.current.p1.facing, gameState.current.p1.state, gameState.current.p1.timer);
      drawStickman(ctx, gameState.current.p2.x, gameState.current.p2.y, player2.color, gameState.current.p2.facing, gameState.current.p2.state, gameState.current.p2.timer);

      // Particles
      for (let i = gameState.current.particles.length - 1; i >= 0; i--) {
        const p = gameState.current.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
        p.vy += 0.5; // Gravity
        
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;

        if (p.life <= 0 || p.y > GROUND_Y) gameState.current.particles.splice(i, 1);
      }

      // Floating Text
      for (let i = gameState.current.texts.length - 1; i >= 0; i--) {
          const t = gameState.current.texts[i];
          t.y -= 2; // Float up
          t.life -= 0.02;
          
          ctx.save();
          ctx.translate(t.x, t.y);
          ctx.scale(t.scale, t.scale);
          ctx.fillStyle = t.color;
          ctx.font = "bold 24px 'Courier New', sans-serif";
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 3;
          ctx.strokeText(t.text, 0, 0);
          ctx.fillText(t.text, 0, 0);
          ctx.restore();

          if (t.life <= 0) gameState.current.texts.splice(i, 1);
      }

      ctx.restore(); // Undo shake

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [phase, player1, player2]);

  return (
    <div className="relative w-full flex justify-center shadow-2xl shadow-black/50 border-4 border-gray-800 rounded-lg overflow-hidden bg-gray-900">
      <canvas 
        ref={canvasRef} 
        width={CANVAS_WIDTH} 
        height={CANVAS_HEIGHT} 
        className="w-full h-auto max-w-[800px]"
      />
      {/* Speed Lines Overlay (CSS Animation) for intensity */}
      {gameState.current.shake > 5 && (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,black_100%)] opacity-20 pointer-events-none mix-blend-overlay"></div>
      )}
    </div>
  );
};

export default BattleCanvas;
