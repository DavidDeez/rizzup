import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CheckCircle2,
  Coffee,
  Compass,
  Dumbbell,
  Flame,
  Footprints,
  HeartHandshake,
  MessageSquare,
  PartyPopper,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Star,
  Timer,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  APPROACH_SPOTS,
  getFrozeRoast,
  getRatingFeedback,
  getSpotById,
  getTurnedDownFeedback,
  type SpotId,
} from '../lib/approachCoach';
import { playCountdownTick, shoutGoGoGo } from '../lib/sounds';
import type { ApproachOutcome } from '../types/models';

interface LiveApproachCoachModalProps {
  open: boolean;
  onClose: () => void;
}

type Step = 'where' | 'prep' | 'result' | 'feedback';
type CoachOutcome = 'collected' | 'friendly' | 'turned_down' | 'froze';

const SPOT_ICONS: Record<SpotId, typeof Compass> = {
  class: BookOpen,
  street: Footprints,
  church: Building2,
  cafe: Coffee,
  gym: Dumbbell,
  event: PartyPopper,
  anywhere: Compass,
};

export function LiveApproachCoachModal({ open, onClose }: LiveApproachCoachModalProps) {
  const { data, logApproach } = useApp();

  const [step, setStep] = useState<Step>('where');
  const [spotId, setSpotId] = useState<SpotId>('anywhere');
  const [starterIdx, setStarterIdx] = useState(0);

  // Short ASAP countdown timer
  const [timerDuration, setTimerDuration] = useState(10);
  const [secondsLeft, setSecondsLeft] = useState(10);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  // Post-approach outcome & feedback state
  const [coachOutcome, setCoachOutcome] = useState<CoachOutcome | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [contactType, setContactType] = useState<'exchanged_numbers' | 'exchanged_social'>(
    'exchanged_numbers'
  );
  const [rejectionType, setRejectionType] = useState<'not_interested' | 'unavailable'>(
    'not_interested'
  );
  const [personName, setPersonName] = useState('');
  const [notes, setNotes] = useState('');
  const [feedbackIdx, setFeedbackIdx] = useState(0);

  // Reset state when opening
  useEffect(() => {
    if (!open) return;
    setStep('where');
    setSpotId('anywhere');
    setStarterIdx(0);
    setTimerDuration(10);
    setSecondsLeft(10);
    setTimerRunning(false);
    setTimerFinished(false);
    setCoachOutcome(null);
    setRating(null);
    setContactType('exchanged_numbers');
    setRejectionType('not_interested');
    setPersonName('');
    setNotes('');
    setFeedbackIdx(Math.floor(Math.random() * 4));
  }, [open]);

  // Countdown tick effect
  useEffect(() => {
    if (!open || !timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      setTimerFinished(true);
      shoutGoGoGo(data.settings.soundEnabled);
      return;
    }

    const id = window.setTimeout(() => {
      const next = secondsLeft - 1;
      setSecondsLeft(next);
      if (next > 0 && next <= 3) {
        playCountdownTick(data.settings.soundEnabled);
      }
      if (next === 0) {
        setTimerRunning(false);
        setTimerFinished(true);
        shoutGoGoGo(data.settings.soundEnabled);
      }
    }, 1000);

    return () => window.clearTimeout(id);
  }, [open, timerRunning, secondsLeft, data.settings.soundEnabled]);

  if (!open) return null;

  const spot = getSpotById(spotId);
  const currentStarter = spot.starters[starterIdx % spot.starters.length];

  const handleSelectSpot = (id: SpotId) => {
    setSpotId(id);
    setStarterIdx(0);
    setTimerRunning(false);
    setTimerFinished(false);
    setSecondsLeft(timerDuration);
    setStep('prep');
  };

  const handleDurationChange = (secs: number) => {
    setTimerDuration(secs);
    setSecondsLeft(secs);
    setTimerRunning(false);
    setTimerFinished(false);
  };

  const handleStartTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(timerDuration);
    }
    setTimerFinished(false);
    setTimerRunning(true);
  };

  const handleSelectOutcome = (outcome: CoachOutcome) => {
    setCoachOutcome(outcome);
    setRating(null);
    setFeedbackIdx((prev) => prev + 1);
    setStep('feedback');
  };

  const handleRunItBack = () => {
    setCoachOutcome(null);
    setSecondsLeft(timerDuration);
    setTimerFinished(false);
    setTimerRunning(true);
    setStep('prep');
  };

  const handleSaveApproach = () => {
    let finalOutcome: ApproachOutcome = 'friendly_conversation';
    if (coachOutcome === 'collected') {
      finalOutcome = contactType;
    } else if (coachOutcome === 'turned_down') {
      finalOutcome = rejectionType;
    }

    logApproach({
      personName: personName.trim() || undefined,
      timestamp: new Date().toISOString(),
      location: spot.label,
      starter: currentStarter,
      notes: notes.trim() || undefined,
      rating: coachOutcome === 'collected' && rating ? rating : undefined,
      outcome: finalOutcome,
    });
    onClose();
  };

  const ratingFeedback = rating ? getRatingFeedback(rating) : null;
  const turnedDownCopy = getTurnedDownFeedback(feedbackIdx);
  const frozeCopy = getFrozeRoast(feedbackIdx);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-coach-title"
    >
      <div
        className="flex max-h-[93vh] w-full sm:max-w-xl flex-col rounded-t-3xl sm:rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-strong)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {step !== 'where' && (
              <button
                type="button"
                onClick={() => {
                  if (step === 'prep') setStep('where');
                  else if (step === 'result') setStep('prep');
                  else if (step === 'feedback') setStep('result');
                }}
                aria-label="Go back"
                className="rounded-xl p-1.5 transition-colors hover:bg-white/10"
                style={{ color: 'var(--text-secondary)' }}
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                <h2 id="live-coach-title" className="truncate text-lg font-extrabold tracking-tight">
                  {step === 'where' && 'Where are you right now?'}
                  {step === 'prep' && `${spot.label} — Game plan`}
                  {step === 'result' && 'How did it go?'}
                  {step === 'feedback' &&
                    (coachOutcome === 'collected'
                      ? 'Contact collected'
                      : coachOutcome === 'turned_down'
                        ? 'Respect for stepping up'
                        : coachOutcome === 'froze'
                          ? 'Reality check'
                          : 'Great rep')}
                </h2>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {step === 'where' && 'Pick your spot for instant guidelines, a starter, and a countdown.'}
                {step === 'prep' && 'Read the quick cues, start the timer, and move before overthinking.'}
                {step === 'result' && 'Be honest—every real attempt counts toward your mission.'}
                {step === 'feedback' && 'Lock in your feedback and keep your momentum moving.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close approach coach"
            className="rounded-xl p-2 transition-colors hover:bg-white/10"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-5">
          {/* STEP 1: WHERE ARE YOU? */}
          {step === 'where' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {APPROACH_SPOTS.map((item) => {
                const Icon = SPOT_ICONS[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSpot(item.id)}
                    className="flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-colors hover:bg-white/[0.04]"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold">{item.label}</div>
                      <div className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                        {item.shortDesc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* STEP 2: GUIDELINES + STARTER + SHORT ASAP TIMER */}
          {step === 'prep' && (
            <>
              {/* Short ASAP Countdown Timer */}
              <div
                className="rounded-2xl border p-5 text-center space-y-4"
                style={{
                  backgroundColor: timerFinished ? 'var(--accent-soft)' : 'var(--bg-input)',
                  borderColor: timerFinished || timerRunning ? 'var(--accent-primary)' : 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    <Timer className="h-4 w-4" />
                    ASAP Go-Timer
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[5, 10, 15].map((secs) => (
                      <button
                        key={secs}
                        type="button"
                        onClick={() => handleDurationChange(secs)}
                        className="rounded-lg px-2.5 py-1 text-xs font-bold transition-colors"
                        style={{
                          backgroundColor:
                            timerDuration === secs ? 'var(--accent-primary)' : 'var(--bg-card)',
                          color: timerDuration === secs ? '#ffffff' : 'var(--text-secondary)',
                        }}
                      >
                        {secs}s
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  {timerFinished ? (
                    <div className="space-y-1">
                      <div
                        className="font-display text-4xl font-extrabold tracking-tight animate-pulse"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        GO! GO! GO!
                      </div>
                      <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                        Walk over, smile, and say hi before your brain talks you out of it.
                      </p>
                    </div>
                  ) : (
                    <div className="font-display text-5xl font-extrabold tabular-nums tracking-tight">
                      {secondsLeft}
                      <span className="text-xl font-bold ml-1" style={{ color: 'var(--text-muted)' }}>
                        s
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-center gap-2.5">
                  {!timerRunning ? (
                    <button
                      type="button"
                      onClick={handleStartTimer}
                      className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold text-white shadow-md"
                      style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {timerFinished ? 'Restart timer' : 'Start countdown'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setTimerRunning(false)}
                      className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold"
                      style={{ borderColor: 'var(--border-strong)' }}
                    >
                      Pause
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerFinished(false);
                      setSecondsLeft(timerDuration);
                    }}
                    aria-label="Reset timer"
                    className="rounded-xl border p-2.5 transition-colors hover:bg-white/5"
                    style={{ borderColor: 'var(--border-strong)', color: 'var(--text-secondary)' }}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Conversation Starter */}
              <div
                className="rounded-2xl border p-4 space-y-2.5"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--accent-amber)' }}>
                    <Sparkles className="h-4 w-4" />
                    Conversation starter
                  </span>
                  <button
                    type="button"
                    onClick={() => setStarterIdx((i) => i + 1)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-white/5"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Shuffle
                  </button>
                </div>
                <p className="text-sm font-semibold leading-relaxed">“{currentStarter}”</p>
              </div>

              {/* Tailored Guidelines */}
              <div
                className="rounded-2xl border p-4 space-y-2.5"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <span className="block text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  Guidelines for {spot.label}
                </span>
                <ul className="space-y-2">
                  {spot.guidelines.map((line, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--success)' }} />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Done / Report Outcome CTA */}
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setStep('result');
                }}
                className="w-full rounded-2xl px-5 py-3.5 text-sm font-extrabold text-white shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.99]"
                style={{
                  background: 'linear-gradient(135deg, #F97316, #EA580C)',
                  boxShadow: '0 8px 24px rgba(249, 115, 22, 0.3)',
                }}
              >
                I’m done — Report how it went
              </button>
            </>
          )}

          {/* STEP 3: HOW DID IT GO? */}
          {step === 'result' && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => handleSelectOutcome('collected')}
                className="flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors hover:bg-white/[0.04]"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--success)',
                }}
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
                >
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold">I got her number / socials</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Rate out of 10, get feedback, and claim +75 XP
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectOutcome('friendly')}
                className="flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors hover:bg-white/[0.04]"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                >
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold">Had a friendly conversation</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Good vibe, didn’t exchange contacts — still counts (+50 XP)
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectOutcome('turned_down')}
                className="flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors hover:bg-white/[0.04]"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-amber)' }}
                >
                  <HeartHandshake className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold">She turned me down / unavailable</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    You took the shot — counts 100% toward your daily quota (+50 XP)
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectOutcome('froze')}
                className="flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors hover:bg-red-500/10"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--danger-soft)',
                }}
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
                >
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold">I couldn’t approach (froze up)</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Need a tough-love wake-up call to run it back
                  </div>
                </div>
              </button>
            </div>
          )}

          {/* STEP 4: OUTCOME-SPECIFIC FEEDBACK */}
          {step === 'feedback' && coachOutcome === 'collected' && (
            <div className="space-y-5">
              {/* Rating 1 - 10 */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                    <Star className="h-4 w-4" style={{ color: 'var(--accent-gold)' }} />
                    Rate her out of 10
                  </span>
                  {rating && (
                    <span className="text-xs font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                      {rating} / 10
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                    const active = rating === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setRating(num)}
                        className="rounded-xl border py-2.5 text-sm font-extrabold transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-input)',
                          borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                          color: active ? '#ffffff' : 'var(--text-primary)',
                        }}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tailored Rating Feedback + Number Encouragement */}
              {ratingFeedback && (
                <div
                  className="rounded-2xl border p-4 space-y-2"
                  style={{
                    backgroundColor: 'var(--success-soft)',
                    borderColor: 'var(--success)',
                  }}
                >
                  <div className="text-sm font-extrabold" style={{ color: 'var(--success)' }}>
                    {ratingFeedback.headline}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {ratingFeedback.body}
                  </p>
                  <p className="text-xs font-semibold pt-1" style={{ color: 'var(--text-secondary)' }}>
                    {ratingFeedback.encouragement}
                  </p>
                </div>
              )}

              {/* Quick Save Fields */}
              <div className="space-y-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setContactType('exchanged_numbers')}
                    className="flex-1 rounded-xl border py-2 text-xs font-bold transition-colors"
                    style={{
                      backgroundColor:
                        contactType === 'exchanged_numbers' ? 'var(--accent-soft)' : 'var(--bg-input)',
                      borderColor:
                        contactType === 'exchanged_numbers'
                          ? 'var(--accent-primary)'
                          : 'var(--border-subtle)',
                      color:
                        contactType === 'exchanged_numbers'
                          ? 'var(--accent-primary)'
                          : 'var(--text-secondary)',
                    }}
                  >
                    Phone number
                  </button>
                  <button
                    type="button"
                    onClick={() => setContactType('exchanged_social')}
                    className="flex-1 rounded-xl border py-2 text-xs font-bold transition-colors"
                    style={{
                      backgroundColor:
                        contactType === 'exchanged_social' ? 'var(--accent-soft)' : 'var(--bg-input)',
                      borderColor:
                        contactType === 'exchanged_social'
                          ? 'var(--accent-primary)'
                          : 'var(--border-subtle)',
                      color:
                        contactType === 'exchanged_social'
                          ? 'var(--accent-primary)'
                          : 'var(--text-secondary)',
                    }}
                  >
                    Social media
                  </button>
                </div>

                <input
                  type="text"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  placeholder="Her name or nickname (optional — adds to People tracker)"
                  maxLength={80}
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />

                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Quick note to remember (optional)"
                  maxLength={240}
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <button
                type="button"
                disabled={!rating}
                onClick={handleSaveApproach}
                className="flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold text-white shadow-lg transition-opacity disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}
              >
                <Zap className="h-4 w-4" />
                {rating ? 'Save approach & claim +75 XP' : 'Select a rating (1–10) to continue'}
              </button>
            </div>
          )}

          {step === 'feedback' && coachOutcome === 'friendly' && (
            <div className="space-y-4">
              <div
                className="rounded-2xl border p-4 space-y-1.5"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-ring)',
                }}
              >
                <div className="text-sm font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                  Clean rep! You broke the ice.
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  You don’t need a number for an approach to be a win. Every friendly conversation wires your brain for confidence.
                </p>
              </div>

              <input
                type="text"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="Her name or nickname (optional)"
                maxLength={80}
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />

              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Brief note about the chat (optional)"
                maxLength={240}
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />

              <button
                type="button"
                onClick={handleSaveApproach}
                className="flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}
              >
                <Zap className="h-4 w-4" />
                Save approach & claim +50 XP
              </button>
            </div>
          )}

          {step === 'feedback' && coachOutcome === 'turned_down' && (
            <div className="space-y-4">
              <div
                className="rounded-2xl border p-5 space-y-2"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-ring)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold" style={{ color: 'var(--accent-primary)' }}>
                    {turnedDownCopy.headline}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFeedbackIdx((i) => i + 1)}
                    aria-label="Another boost"
                    className="rounded-lg p-1.5 hover:bg-white/10"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {turnedDownCopy.body}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRejectionType('not_interested')}
                  className="flex-1 rounded-xl border py-2 text-xs font-bold transition-colors"
                  style={{
                    backgroundColor:
                      rejectionType === 'not_interested' ? 'var(--accent-soft)' : 'var(--bg-input)',
                    borderColor:
                      rejectionType === 'not_interested'
                        ? 'var(--accent-primary)'
                        : 'var(--border-subtle)',
                    color:
                      rejectionType === 'not_interested'
                        ? 'var(--accent-primary)'
                        : 'var(--text-secondary)',
                  }}
                >
                  Not interested
                </button>
                <button
                  type="button"
                  onClick={() => setRejectionType('unavailable')}
                  className="flex-1 rounded-xl border py-2 text-xs font-bold transition-colors"
                  style={{
                    backgroundColor:
                      rejectionType === 'unavailable' ? 'var(--accent-soft)' : 'var(--bg-input)',
                    borderColor:
                      rejectionType === 'unavailable'
                        ? 'var(--accent-primary)'
                        : 'var(--border-subtle)',
                    color:
                      rejectionType === 'unavailable'
                        ? 'var(--accent-primary)'
                        : 'var(--text-secondary)',
                  }}
                >
                  She was unavailable
                </button>
              </div>

              <button
                type="button"
                onClick={handleSaveApproach}
                className="flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}
              >
                <Zap className="h-4 w-4" />
                Log the rep (+50 XP)
              </button>
            </div>
          )}

          {step === 'feedback' && coachOutcome === 'froze' && (
            <div className="space-y-4">
              <div
                className="rounded-2xl border p-5 space-y-2.5"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  borderColor: 'var(--danger)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold" style={{ color: 'var(--danger)' }}>
                    {frozeCopy.headline}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFeedbackIdx((i) => i + 1)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold hover:bg-white/10"
                    style={{ color: 'var(--danger)' }}
                  >
                    <RefreshCw className="h-3 w-3" />
                    Roast me again
                  </button>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {frozeCopy.body}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleRunItBack}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold text-white shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}
                >
                  <Flame className="h-4 w-4" />
                  Run it back (restart timer)
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-2xl border px-4 py-3.5 text-xs font-semibold transition-colors hover:bg-white/5"
                  style={{ borderColor: 'var(--border-strong)', color: 'var(--text-secondary)' }}
                >
                  Close for now
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
