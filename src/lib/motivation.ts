import type { MotivationStyle } from '../types/models';

const MOTIVATION_BY_STYLE: Record<MotivationStyle, string[]> = {
  stoic: [
    'Confidence is built through action.',
    'Rejection is information, not a verdict on your worth.',
    'You control the courage to step forward, not the outcome.',
    'Calm presence speaks louder than rehearsed lines.',
    'Discomfort is the entry fee for self-respect.',
    'Your goal is connection, not conquest.',
  ],
  energetic: [
    'Two conversations today. A more confident version of you tomorrow.',
    'Momentum beats perfection every single time.',
    'Every great story starts with a simple hello.',
    'Step up, smile, and let your energy lead the room.',
    'Show up for the rep. Watch the streak build itself.',
    'Action cures anxiety faster than thinking ever will.',
  ],
  direct: [
    "You don't need a perfect opening. You need the courage to begin.",
    'Stop rehearsing in your head. Walk over within three seconds.',
    'One honest hello beats ten minutes of overthinking.',
    'Confidence is a skill, not a personality trait. Train it.',
    'Keep it simple. Be present. Respect her response.',
    'Done is better than smooth. Log the rep.',
  ],
  warm: [
    'Your goal is connection, not conquest.',
    'Curiosity about another person takes all the pressure off you.',
    'A genuine compliment can brighten someone’s entire afternoon.',
    'Be the kind of person you would genuinely enjoy meeting.',
    'Warmth and active listening are rarer than you think.',
    'Every respectful conversation is a win, regardless of outcome.',
  ],
};

export interface DailyChallenge {
  id: string;
  title: string;
  tip: string;
}

const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'start_new',
    title: 'Start a conversation with someone new.',
    tip: 'Keep it light—comment on something in your shared environment.',
  },
  {
    id: 'genuine_compliment',
    title: 'Give a genuine compliment.',
    tip: 'Notice a specific choice like style, energy, or a book she is reading.',
  },
  {
    id: 'confident_intro',
    title: 'Introduce yourself confidently.',
    tip: 'Make steady eye contact, smile, and share your name clearly.',
  },
  {
    id: 'interesting_question',
    title: 'Ask an interesting question.',
    tip: 'Skip small talk—ask what she is excited about this week.',
  },
  {
    id: 'active_listening',
    title: 'Practice active listening.',
    tip: 'Follow up on the last detail she shared instead of planning your next line.',
  },
  {
    id: 'three_second_rule',
    title: 'Act within three seconds of noticing someone.',
    tip: 'Move before your inner critic has time to invent an excuse.',
  },
  {
    id: 'graceful_exit',
    title: 'End a conversation on a warm, confident note.',
    tip: 'Wish her a great day and leave with composure, whatever the outcome.',
  },
];

function hashDateKey(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getDailyMotivation(dateKey: string, style: MotivationStyle): string {
  const list = MOTIVATION_BY_STYLE[style] || MOTIVATION_BY_STYLE.direct;
  return list[hashDateKey(dateKey) % list.length];
}

export function getDailyChallenge(dateKey: string): DailyChallenge {
  return DAILY_CHALLENGES[hashDateKey(dateKey) % DAILY_CHALLENGES.length];
}
