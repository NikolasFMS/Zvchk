import React, {useEffect, useRef} from 'react';
import {Crown, HeartCrack, Home, RotateCcw} from 'lucide-react';
import type {ActiveMatch, Language} from '../types/game';
import {SOUND_TRACK_CROWN_POS} from '../data/cards';
import {getT} from '../data/i18n';
import {feedback} from '../utils/audioHaptics';

interface EndGameScreenProps {
  language: Language;
  match: ActiveMatch;
  variant: 'victory' | 'defeat';
  onPlayAgain: () => void;
  onGoHome: () => void;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  shape: 'rect' | 'circle' | 'triangle';
}

export const EndGameScreen: React.FC<EndGameScreenProps> = ({
  language,
  match,
  variant,
  onPlayAgain,
  onGoHome,
}) => {
  const t = getT(language);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isVictory = variant === 'victory';

  const heartsLeft = Math.max(0, match.maxFrustration - match.frustrationPos);
  const heartRatio = heartsLeft / Math.max(1, match.maxFrustration);

  const rankLabel =
    heartRatio >= 0.75
      ? t.rankLegend
      : heartRatio >= 0.45
        ? t.rankMaster
        : heartRatio >= 0.2
          ? t.rankGreat
          : t.rankClutch;

  // Lightweight zero-dependency Sound Box geometric confetti celebration on Victory
  useEffect(() => {
    if (!isVictory) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const colors = ['#EB5E3C', '#4B93D4', '#F5B23E', '#2C9C79', '#FFFFFF'];
    const shapes: ConfettiPiece['shape'][] = ['rect', 'circle', 'triangle'];

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const pieces: ConfettiPiece[] = Array.from({length: 68}, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * 0.6,
      vx: (Math.random() - 0.5) * 2.2,
      vy: 2.2 + Math.random() * 2.8,
      size: 6 + Math.random() * 7,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.12,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: shapes[Math.floor(Math.random() * shapes.length)],
    }));

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const p of pieces) {
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.5;
        p.y += p.vy;
        p.rotation += p.vRot;

        if (p.y > window.innerHeight + 24) {
          p.y = -20;
          p.x = Math.random() * window.innerWidth;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.88;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.6);
          ctx.lineTo(p.size * 0.55, p.size * 0.5);
          ctx.lineTo(-p.size * 0.55, p.size * 0.5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [isVictory]);

  return (
    <main className="animate-screen-enter relative mx-auto flex w-full max-w-md flex-1 min-h-0 flex-col justify-between px-5 pt-2 pb-safe">
      {isVictory && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 z-10 h-full w-full"
          aria-hidden="true"
        />
      )}

      {/* Center Celebration Hero */}
      <section className="relative z-20 flex flex-1 flex-col items-center justify-center text-center">
        <div className="relative mb-5 flex items-center justify-center">
          {isVictory && (
            <>
              <div className="animate-pulse-ring absolute h-32 w-32 rounded-full border-4 border-[#F5B23E]/60" />
              <div
                style={{animationDelay: '450ms'}}
                className="animate-pulse-ring absolute h-32 w-32 rounded-full border-4 border-[#EB5E3C]/50"
              />
            </>
          )}
          <div
            className={`animate-pop flex h-24 w-24 items-center justify-center rounded-[28px] shadow-2xl ${
              isVictory
                ? 'bg-gradient-to-br from-[#F5B23E] to-[#EB5E3C] text-white'
                : 'bg-gradient-to-br from-[#DC3D2E] to-[#8F2127] text-white'
            }`}
          >
            {isVictory ? (
              <Crown className="h-12 w-12 fill-current" />
            ) : (
              <HeartCrack className="h-12 w-12" />
            )}
          </div>
        </div>

        <h1 className="font-display text-4xl font-black tracking-tight text-[#142B47] dark:text-[#F4F7FB]">
          {isVictory ? t.victoryTitle : t.defeatTitle}
        </h1>
        <p className="mt-2 max-w-[30ch] text-sm font-semibold text-[#556B85] dark:text-[#9CB4CE]">
          {isVictory ? t.victorySubtitle : t.defeatSubtitle}
        </p>

        {isVictory && (
          <div className="mt-4 rounded-2xl bg-[#E8A025]/15 dark:bg-[#E8A025]/20 px-4 py-2 text-center">
            <div className="text-[11px] font-bold text-[#9C6607] dark:text-[#FAD07A]">
              {t.teamRank}
            </div>
            <div className="font-display text-lg font-extrabold text-[#142B47] dark:text-white">
              {rankLabel}
            </div>
          </div>
        )}

        {/* Compact 3-Stat Strip */}
        <div className="mt-5 grid w-full grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white dark:bg-[#14263D] border border-[#142B47]/10 dark:border-white/10 p-3">
            <div className="font-mono-num text-2xl font-extrabold text-[#142B47] dark:text-white">
              {match.round}
            </div>
            <div className="mt-0.5 text-[11px] font-bold text-[#607690] dark:text-[#91AAC6]">
              {t.statRounds}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#14263D] border border-[#142B47]/10 dark:border-white/10 p-3">
            <div className="font-mono-num text-2xl font-extrabold text-[#2C9C79]">
              {match.totalSoundsGuessed}
            </div>
            <div className="mt-0.5 text-[11px] font-bold text-[#607690] dark:text-[#91AAC6]">
              {t.statGuessed}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#14263D] border border-[#142B47]/10 dark:border-white/10 p-3">
            <div className="font-mono-num text-2xl font-extrabold text-[#EB5E3C]">
              {isVictory ? `${heartsLeft}/${match.maxFrustration}` : `${match.progressPos}/${SOUND_TRACK_CROWN_POS}`}
            </div>
            <div className="mt-0.5 text-[11px] font-bold text-[#607690] dark:text-[#91AAC6]">
              {isVictory ? t.statHearts : t.statProgress}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Actions */}
      <section className="relative z-20 flex flex-col gap-2.5 pt-2">
        <button
          type="button"
          onClick={() => {
            feedback.softPop();
            onPlayAgain();
          }}
          className="flex w-full min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-[#EB5E3C] hover:bg-[#DD5230] px-6 py-4 font-display text-base font-extrabold text-white shadow-lg shadow-[#EB5E3C]/25 active:scale-[0.97] transition-transform cursor-pointer"
        >
          <RotateCcw className="h-5 w-5" />
          {t.playAgain}
        </button>
        <button
          type="button"
          onClick={() => {
            feedback.tap();
            onGoHome();
          }}
          className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#E8EEF6] dark:bg-[#192F49] px-6 py-3 font-display text-sm font-bold text-[#142B47] dark:text-[#E2ECF7] active:scale-[0.97] transition-transform cursor-pointer"
        >
          <Home className="h-4 w-4" />
          {t.backHome}
        </button>
      </section>
    </main>
  );
};
