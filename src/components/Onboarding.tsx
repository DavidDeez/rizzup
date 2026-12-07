import { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { MotivationStyle } from '../types/models';

const MOTIVATION_OPTIONS: { value: MotivationStyle; label: string; desc: string }[] = [
  { value: 'direct', label: 'Direct', desc: 'Crisp, action-first nudges that cut through overthinking.' },
  { value: 'stoic', label: 'Stoic', desc: 'Grounded reminders focused on composure and self-respect.' },
  { value: 'energetic', label: 'Energetic', desc: 'High-momentum encouragement to keep your streak alive.' },
  { value: 'warm', label: 'Warm', desc: 'Curiosity and genuine human connection over pressure.' },
];

function getConfidenceLabel(level: number): string {
  if (level <= 2) return 'Just getting started';
  if (level <= 4) return 'Building momentum';
  if (level <= 6) return 'Stepping out steadily';
  if (level <= 8) return 'Comfortable initiating';
  return 'Naturally outgoing';
}

export function Onboarding() {
  const { updateSettings } = useApp();
  const [dailyQuota, setDailyQuota] = useState(2);
  const [startingConfidence, setStartingConfidence] = useState(4);
  const [motivationStyle, setMotivationStyle] = useState<MotivationStyle>('direct');

  const handleComplete = () => {
    updateSettings({
      dailyQuota,
      startingConfidence,
      motivationStyle,
      onboardingCompleted: true,
    });
  };

  const handleSkip = () => {
    updateSettings({
      onboardingCompleted: true,
    });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-xl rounded-3xl border p-6 sm:p-8 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-2xl"
              style={{
                background: 'linear-gradient(135deg, #F97316, #F59E0B)',
                boxShadow: '0 8px 24px rgba(249, 115, 22, 0.35)',
              }}
            >
              <Flame className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="font-display text-xl font-extrabold tracking-tight">RIZZUP</span>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Stop overthinking. Start connecting.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="rounded-xl px-3 py-1.5 text-sm font-medium transition-colors hover:bg-white/5"
            style={{ color: 'var(--text-secondary)' }}
          >
            Skip
          </button>
        </div>

        <div className="mt-7">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Set up your daily training
          </h1>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Confidence is a muscle. Pick your daily approach quota and coaching tone—you can adjust everything later in Settings.
          </p>
        </div>

        {/* Daily Approach Target */}
        <div className="mt-7 space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="onboarding-quota" className="text-sm font-semibold">
              Daily approach target
            </label>
            <span
              className="rounded-full px-3 py-0.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
            >
              {dailyQuota} {dailyQuota === 1 ? 'approach' : 'approaches'} / day
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((num) => {
              const active = dailyQuota === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setDailyQuota(num)}
                  className="rounded-xl border py-2.5 text-sm font-bold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-input)',
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    color: active ? '#ffffff' : 'var(--text-primary)',
                  }}
                >
                  {num}
                  {num === 2 && (
                    <span className="block text-[10px] font-medium opacity-85">Default</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Starting Confidence Level */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="onboarding-confidence" className="text-sm font-semibold">
              Starting confidence level
            </label>
            <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              {startingConfidence} / 10 — {getConfidenceLabel(startingConfidence)}
            </span>
          </div>
          <input
            id="onboarding-confidence"
            type="range"
            min={1}
            max={10}
            value={startingConfidence}
            onChange={(e) => setStartingConfidence(Number(e.target.value))}
            className="w-full accent-orange-500 cursor-pointer"
          />
          <div className="flex justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>1 · Anxious</span>
            <span>5 · Steady</span>
            <span>10 · Fearless</span>
          </div>
        </div>

        {/* Motivational Style */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" style={{ color: 'var(--accent-amber)' }} />
            <span className="text-sm font-semibold">Preferred motivational style</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {MOTIVATION_OPTIONS.map((opt) => {
              const active = motivationStyle === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMotivationStyle(opt.value)}
                  className="rounded-2xl border p-3.5 text-left transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-input)',
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="text-sm font-semibold">{opt.label}</div>
                  <p className="mt-0.5 text-xs leading-snug" style={{ color: 'var(--text-secondary)' }}>
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="mt-6 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: 'var(--success)' }} />
          <span>
            100% private. Everything you log stays locally on your device—no cloud tracking or public leaderboards.
          </span>
        </div>

        <button
          type="button"
          onClick={handleComplete}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-transform active:scale-[0.99]"
          style={{
            background: 'linear-gradient(135deg, #F97316, #EA580C)',
            boxShadow: '0 10px 28px rgba(249, 115, 22, 0.35)',
          }}
        >
          Start my streak
          <ArrowRight className="h-4 w-4" />
        </button>
      </motion.div>
    </div>
  );
}
