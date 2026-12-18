import React from 'react';
import {Crown, Heart, HeartCrack} from 'lucide-react';
import {SOUND_TRACK_CROWN_POS, getBoardSideSpec} from '../data/cards';
import {getT} from '../data/i18n';
import type {DoubleSoundState, Language} from '../types/game';
import {DoubleSoundBadgeIcon, ProgressPacIcon} from './BrandArt';

interface BoardTracksProps {
  language: Language;
  playerCount: number;
  progressPos: number;
  frustrationPos: number;
  maxFrustration: number;
  doubleSound: DoubleSoundState;
  compact?: boolean;
}

export const BoardTracks: React.FC<BoardTracksProps> = ({
  language,
  playerCount,
  progressPos,
  frustrationPos,
  maxFrustration,
  doubleSound,
  compact = false,
}) => {
  const t = getT(language);
  const spec = getBoardSideSpec(playerCount);
  const progressPct = Math.min(100, (progressPos / SOUND_TRACK_CROWN_POS) * 100);
  const heartsRemaining = Math.max(0, maxFrustration - frustrationPos);
  const frustrationPct = Math.min(100, (frustrationPos / maxFrustration) * 100);

  return (
    <div
      className={`rounded-3xl bg-white dark:bg-[#14263D] border border-[#142B47]/10 dark:border-white/10 ${
        compact ? 'p-3.5 space-y-3' : 'p-4 space-y-4'
      }`}
    >
      {/* Sound Progress Track (0 -> 11..20 -> Crown) */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
          <div className="flex items-center gap-1.5 text-[#142B47] dark:text-[#F2F6FB]">
            <ProgressPacIcon className="h-4 w-4 text-[#EB5E3C]" />
            <span>{t.soundTrackTitle}</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono-num text-[#EB5E3C]">
            <span>
              {progressPos}/{SOUND_TRACK_CROWN_POS}
            </span>
            <Crown className="h-3.5 w-3.5 text-[#E8A025]" />
          </div>
        </div>

        <div className="relative h-6 flex items-center">
          {/* Track Base */}
          <div className="h-2.5 w-full rounded-full bg-[#E8EEF6] dark:bg-[#0B1726] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4B93D4] via-[#EB5E3C] to-[#E8A025] transition-all duration-500 ease-out"
              style={{width: `${progressPct}%`}}
            />
          </div>

          {/* Double sound unlock markers on track */}
          {doubleSound.lightBlue === 'on_board' && (
            <div
              className="absolute -translate-x-1/2 top-0"
              style={{left: `${(spec.lightBlueUnlockProgress / SOUND_TRACK_CROWN_POS) * 100}%`}}
              title="x2"
            >
              <DoubleSoundBadgeIcon variant="light" className="h-4 w-4 drop-shadow-xs" />
            </div>
          )}
          {doubleSound.darkNavy === 'on_board' && (
            <div
              className="absolute -translate-x-1/2 top-0"
              style={{left: `${(spec.darkNavyUnlockProgress / SOUND_TRACK_CROWN_POS) * 100}%`}}
              title="x2"
            >
              <DoubleSoundBadgeIcon variant="dark" className="h-4 w-4 drop-shadow-xs" />
            </div>
          )}

          {/* Moving Progress Marker */}
          <div
            className="absolute -translate-x-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-white dark:bg-[#19304B] shadow-md ring-2 ring-[#EB5E3C] transition-all duration-500 ease-out"
            style={{left: `clamp(12px, ${progressPct}%, calc(100% - 12px))`}}
          >
            {progressPos >= SOUND_TRACK_CROWN_POS ? (
              <Crown className="h-3.5 w-3.5 text-[#E8A025] fill-[#E8A025]" />
            ) : (
              <ProgressPacIcon className="h-3.5 w-3.5 text-[#EB5E3C]" />
            )}
          </div>
        </div>

        {!compact && (
          <div className="mt-1 flex justify-between px-0.5 font-mono-num text-[10px] font-bold text-[#7A90A8] dark:text-[#7E98B5]">
            <span>Start</span>
            <span>11</span>
            <span>14</span>
            <span>16</span>
            <span>20</span>
            <span className="text-[#E8A025]">{t.crownLabel}</span>
          </div>
        )}
      </div>

      {/* Frustration Track (Heart -> Broken Heart) */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
          <div className="flex items-center gap-1.5 text-[#142B47] dark:text-[#F2F6FB]">
            <Heart className="h-4 w-4 text-[#EB5E3C] fill-[#EB5E3C]" />
            <span>{t.frustrationTrackTitle}</span>
          </div>
          <div className="flex items-center gap-1 font-mono-num text-[#4B93D4] dark:text-[#74BAF6]">
            <span>
              {heartsRemaining}/{maxFrustration}
            </span>
          </div>
        </div>

        <div className="relative h-6 flex items-center">
          <div className="h-2.5 w-full rounded-full bg-[#4B93D4]/20 dark:bg-[#0B1726] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4B93D4] to-[#DC3D2E] transition-all duration-500 ease-out"
              style={{width: `${frustrationPct}%`}}
            />
          </div>

          {/* Double sound removal markers */}
          {doubleSound.lightBlue !== 'discarded' && (
            <div
              className="absolute -translate-x-1/2 top-0 opacity-80"
              style={{left: `${(spec.lightBlueRemoveFrustration / maxFrustration) * 100}%`}}
            >
              <div className="h-4 w-4 rounded-full bg-[#5398D4] border border-white flex items-center justify-center text-[8px] font-black text-white">
                ×
              </div>
            </div>
          )}
          {doubleSound.darkNavy !== 'discarded' && (
            <div
              className="absolute -translate-x-1/2 top-0 opacity-85"
              style={{left: `${(spec.darkNavyRemoveFrustration / maxFrustration) * 100}%`}}
            >
              <div className="h-4 w-4 rounded-full bg-[#18375A] border border-white flex items-center justify-center text-[8px] font-black text-white">
                ×
              </div>
            </div>
          )}

          {/* Moving Heart Marker */}
          <div
            className="absolute -translate-x-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-white dark:bg-[#19304B] shadow-md ring-2 ring-[#4B93D4] transition-all duration-500 ease-out"
            style={{left: `clamp(12px, ${frustrationPct}%, calc(100% - 12px))`}}
          >
            {frustrationPos >= maxFrustration ? (
              <HeartCrack className="h-3.5 w-3.5 text-[#DC3D2E]" />
            ) : (
              <Heart className="h-3.5 w-3.5 text-[#EB5E3C] fill-[#EB5E3C]" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
