export type SpotId = 'class' | 'street' | 'church' | 'cafe' | 'gym' | 'event' | 'anywhere';

export interface SpotConfig {
  id: SpotId;
  label: string;
  shortDesc: string;
  guidelines: string[];
  starters: string[];
}

export const APPROACH_SPOTS: SpotConfig[] = [
  {
    id: 'class',
    label: 'Class / Campus',
    shortDesc: 'Lecture hall, library, or hallway',
    guidelines: [
      'Sit nearby or catch her right before or after class—never interrupt mid-lecture.',
      'Use the shared context (professor, notes, assignment) so it feels effortless.',
      'Keep your tone relaxed, smile, and introduce yourself naturally within the first 20 seconds.',
      'If she has headphones on or looks rushed, keep it brief and respect her focus.',
    ],
    starters: [
      'Hey, did you catch what the professor said about the deadline? By the way, I’m [Your Name].',
      'Quick question—are you actually enjoying this class or just surviving it like the rest of us?',
      'I’ve seen you around this building a few times and figured I should finally say hi.',
      'Wait, your notes look way more organized than mine—what’s your secret?',
      'Random question, do you know if there’s a good coffee spot near this hall?',
    ],
  },
  {
    id: 'street',
    label: 'Street / Walking',
    shortDesc: 'Sidewalk, mall, or transit',
    guidelines: [
      'Approach from the front or side—never sneak up from behind or block her path.',
      'Hold relaxed eye contact, smile, and keep a respectful arm-and-a-half distance.',
      'Acknowledge that it’s spontaneous—directness works best when people are on the move.',
      'Keep it under 90 seconds unless she stops and leans into the conversation.',
    ],
    starters: [
      'Hey, I know this is totally random, but I liked your style and wanted to say hi before you disappeared.',
      'Excuse me—quick second! You have really great energy, I would’ve regretted not introducing myself.',
      'Hey, I’m in a bit of a rush too, so I’ll keep this quick—I noticed your jacket and had to say hi.',
      'Hi! Completely out of the blue, but you caught my eye and I wanted to meet you properly.',
      'Hey, do you have 30 seconds? I’m [Your Name], I just walked past and thought I’d say hello.',
    ],
  },
  {
    id: 'church',
    label: 'Church / Community',
    shortDesc: 'After service, fellowship, or lobby',
    guidelines: [
      'Wait until after service or during fellowship/coffee hour—keep it warm and respectful.',
      'Lead with genuine friendliness and curiosity about the community or message.',
      'Be polite, unhurried, and avoid overly flashy pickup lines—authenticity shines here.',
      'Offer to grab coffee with the group or exchange numbers to stay connected for the next event.',
    ],
    starters: [
      'Hey! Have you been coming to this church for a while, or are you pretty new here too?',
      'Hi, I’m [Your Name]—what did you think of today’s message?',
      'I don’t think we’ve met yet! Are you involved in any of the groups here?',
      'Hey, great service today. I’m trying to actually meet more people instead of sneaking out right after.',
      'Hi! I noticed you during worship and wanted to come say hello properly—I’m [Your Name].',
    ],
  },
  {
    id: 'cafe',
    label: 'Cafe / Restaurant',
    shortDesc: 'Coffee line, table, or bookstore',
    guidelines: [
      'Wait for a natural pause—standing in line, grabbing napkins, or when she glances up.',
      'Avoid hovering if she’s deep in a laptop call; read her body language first.',
      'Comment on her drink, book, or the vibe of the cafe, then introduce yourself.',
      'If she’s smiling and engaging, ask if you can join for two minutes or exchange numbers.',
    ],
    starters: [
      'Hey, what did you order? That actually looks way better than what I was about to get.',
      'Quick question—is that book worth reading or are you just pretending to be productive?',
      'Hi, I’m [Your Name]. I’m taking a quick break from my screen and figured I’d say hello.',
      'Is this your go-to coffee spot, or are you trying it out for the first time?',
      'Excuse me, I love the vibe of your outfit—had to say hi before I grab my coffee.',
    ],
  },
  {
    id: 'gym',
    label: 'Gym / Fitness',
    shortDesc: 'Between sets, lobby, or juice bar',
    guidelines: [
      'Never interrupt mid-set or while she has headphones locked in—wait for a clear break or the lobby.',
      'Keep it light, friendly, and brief so she never feels cornered in her workout space.',
      'Avoid commenting on her body; compliment her discipline, sneakers, or routine instead.',
      'If she gives a short answer, smile, wish her a great workout, and move on smoothly.',
    ],
    starters: [
      'Hey, quick question between sets—are you training for something specific or just staying locked in?',
      'I’ve seen you crush workouts here a few times and figured I should finally say hi—I’m [Your Name].',
      'Respect for actually showing up today—what are you hitting, legs or upper body?',
      'Hey, random question, do you know if the smoothie bar here is actually good?',
      'Hi! I won’t hold up your workout, just wanted to say hello since we’re always on the same schedule.',
    ],
  },
  {
    id: 'event',
    label: 'Event / Party',
    shortDesc: 'Mixer, concert, or gathering',
    guidelines: [
      'Use open body language—stand tall, shoulders relaxed, drink at waist level.',
      'People are here to socialize, so smile and open within 3 seconds of making eye contact.',
      'Ask how she knows the host or what brought her out tonight to spark easy flow.',
      'Listen actively and follow up on what she says instead of rehearsing your next line.',
    ],
    starters: [
      'Hey! How do you know the host—or did you just crash for the music like I did?',
      'Hi, I’m [Your Name]. What’s been the highlight of your night so far?',
      'You look like you’re actually having a good time—what brought you out tonight?',
      'Quick debate: is this playlist carrying the night or does it need help?',
      'Hey, I noticed you across the room and wanted to come introduce myself before the night flies by.',
    ],
  },
  {
    id: 'anywhere',
    label: 'Anywhere',
    shortDesc: 'Park, store, airport, or random spot',
    guidelines: [
      'Move within 3 seconds before your brain invents an excuse.',
      'Stand tall, breathe out, smile genuinely, and speak clearly—not too fast.',
      'Use whatever is happening right around you, then pivot cleanly to your name.',
      'Remember: a polite hello is always welcome when you read cues and respect her answer.',
    ],
    starters: [
      'Hey, this is totally spontaneous, but you seemed really approachable and I wanted to say hi—I’m [Your Name].',
      'Hi! Quick question—do you always look this put-together on a normal day, or is there an occasion?',
      'Excuse me, I’m trying to break the habit of staring at my phone in public—hi, I’m [Your Name].',
      'Hey, I noticed your style from over there and figured I’d come say hello.',
      'Hi! Completely random, how’s your day treating you so far?',
    ],
  },
];

export function getSpotById(id: SpotId): SpotConfig {
  return APPROACH_SPOTS.find((s) => s.id === id) || APPROACH_SPOTS[APPROACH_SPOTS.length - 1];
}

export interface RatingFeedback {
  headline: string;
  body: string;
  encouragement: string;
}

export function getRatingFeedback(rating: number): RatingFeedback {
  if (rating >= 9) {
    return {
      headline: `${rating}/10 — Heavyweight pull`,
      body: 'Most guys freeze up and just stare when someone is a 9 or 10. You actually stepped up, held your composure, and closed the contact.',
      encouragement:
        'Elite execution. Follow up within 24 hours with a light callback to what you talked about—no overthinking.',
    };
  }
  if (rating >= 7) {
    return {
      headline: `${rating}/10 — Strong connection`,
      body: 'High attraction and real momentum. You didn’t wait for a "perfect moment"—you created one and walked away with her contact.',
      encouragement:
        'Big win for your confidence today. Send a relaxed, memorable first text while the vibe is still fresh.',
    };
  }
  if (rating >= 5) {
    return {
      headline: `${rating}/10 — Solid rep & real spark`,
      body: 'Great social rep! Chemistry often grows way faster in real conversation than on first glance, and every number builds your fluency.',
      encouragement:
        'You showed up, initiated, and earned her contact. That’s how real confidence is forged—keep stacking reps.',
    };
  }
  return {
    headline: `${rating}/10 — Warm-up rep locked in`,
    body: 'Not every spark has to be a movie moment—practicing warmth, conversation, and closing keeps your social muscle sharp for when it really counts.',
    encouragement:
      'You still took action and connected respectfully. Keep your standards honest and your momentum high.',
  };
}

const TURNED_DOWN_MESSAGES = [
  {
    headline: 'Respect for taking the shot.',
    body: 'Getting turned down doesn’t make you weak—standing on the sidelines does. You stepped up, stayed composed, and got a real rep in. That counts 100% toward your daily quota.',
  },
  {
    headline: 'Rejection is just data, never a verdict.',
    body: 'She might be taken, busy, or simply not a match—none of that lowers your value. Every confident man has taken dozens of polite "no"s with a smile. Log the rep and keep moving.',
  },
  {
    headline: 'You beat 95% of guys just by walking over.',
    body: 'Most people let fear win before they even say hello. You faced the discomfort head-on and walked away with your self-respect intact. That’s real growth.',
  },
  {
    headline: 'Brush it off—your skin just got thicker.',
    body: 'The sting fades in two minutes, but the courage you just practiced stays with you. Log it, claim your +50 XP, and take the next shot when you see it.',
  },
];

const FROZE_ROASTS = [
  {
    headline: 'Wait… you really folded?',
    body: 'You had the starter, you had the timer, and you still let a 5-second walk defeat you? Your comfort zone is laughing right now. Shake it off and go talk to the next person you see.',
  },
  {
    headline: 'Zero shots taken, zero chance.',
    body: 'You’re overthinking like you’re defusing a bomb—it’s literally just saying hello. Stop letting your brain bully you into staying invisible. Hit "Run it back" and prove you’re not soft.',
  },
  {
    headline: 'Bro, the floor wasn’t even lava.',
    body: 'Every time you chicken out, you train your brain to stay scared. Is that really who you’re trying to be today? Take a breath, reset the timer, and actually move your feet this time.',
  },
  {
    headline: 'Your inner critic just scored an easy win.',
    body: 'You opened RIZZUP to build courage, not to spectate from the bleachers. Nobody is watching you as closely as you think—stop stalling and go get one honest rep.',
  },
];

export function getTurnedDownFeedback(index = 0) {
  return TURNED_DOWN_MESSAGES[Math.abs(index) % TURNED_DOWN_MESSAGES.length];
}

export function getFrozeRoast(index = 0) {
  return FROZE_ROASTS[Math.abs(index) % FROZE_ROASTS.length];
}
