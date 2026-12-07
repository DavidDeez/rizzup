import type { MotivationStyle } from '../types/models';

const MOTIVATION_BY_STYLE: Record<MotivationStyle, string[]> = {
  stoic: [
    'Confidence comes from doing the thing, not thinking about it.',
    'A no just tells you she is not the one. It says nothing about your worth.',
    'You control whether you walk over, not how she replies.',
    'Being calm and normal beats rehearsed lines every time.',
    'A little discomfort now buys a lot of self respect later.',
    'Aim for a real conversation, not a performance.',
  ],
  energetic: [
    'Two chats today makes tomorrow way easier.',
    'Momentum beats waiting for the perfect moment.',
    'Every good story starts with a simple hello.',
    'Stand tall, smile, and bring good energy into the room.',
    'Get your reps in and watch the streak grow.',
    'Walking over kills nerves faster than thinking ever will.',
  ],
  direct: [
    'You do not need a smooth line. You just need to start talking.',
    'Stop rehearsing in your head and walk over within three seconds.',
    'One honest hello beats ten minutes of staring at your phone.',
    'Confidence is a skill you train, not something you wait for.',
    'Keep it simple, stay relaxed, and respect her answer.',
    'Done is better than smooth. Go get the rep.',
  ],
  warm: [
    'Treat every approach like meeting a cool new person, not a test.',
    'Being genuinely curious about her takes all the pressure off you.',
    'A real compliment can brighten someone’s whole afternoon.',
    'Show up with the same warmth you would want from a friend.',
    'Actually listening is rarer than you think.',
    'Every respectful chat is a win no matter how it ends.',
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
    title: 'Start a conversation with someone new',
    tip: 'Keep it light and mention something happening around you.',
  },
  {
    id: 'genuine_compliment',
    title: 'Give a real compliment',
    tip: 'Notice something specific like her style, sneakers, or a book she has.',
  },
  {
    id: 'confident_intro',
    title: 'Introduce yourself clearly',
    tip: 'Hold eye contact, smile, and say your name without rushing.',
  },
  {
    id: 'interesting_question',
    title: 'Ask one good question',
    tip: 'Skip boring small talk and ask what she is looking forward to this week.',
  },
  {
    id: 'active_listening',
    title: 'Really listen to her answer',
    tip: 'Follow up on the last thing she said instead of planning your next line.',
  },
  {
    id: 'three_second_rule',
    title: 'Walk over within three seconds',
    tip: 'Move before your brain has time to make up an excuse.',
  },
  {
    id: 'graceful_exit',
    title: 'End a chat on a good note',
    tip: 'Wish her a great day and walk away relaxed, whatever happens.',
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
