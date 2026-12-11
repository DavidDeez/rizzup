export type SpotId =
  | 'class'
  | 'street'
  | 'church'
  | 'mosque'
  | 'cafe'
  | 'gym'
  | 'event'
  | 'anywhere';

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
      'Sit nearby or catch her right before or after class. Never talk over the lecturer.',
      'Use something in front of both of you, like the notes or the assignment, so it feels natural.',
      'Keep your voice relaxed, smile, and tell her your name early.',
      'If she has headphones in or looks busy, keep it short and let her get back to work.',
    ],
    starters: [
      'Hey, did you catch what the lecturer said about the deadline? I am [Your Name] by the way.',
      'Quick question, are you actually liking this class or just trying to pass it?',
      'I have seen you around this building a few times and figured I should finally say hi.',
      'Your notes look way neater than mine. How do you keep up in here?',
      'Do you know if there is a decent place to grab food near this hall?',
      'Hey, is anyone sitting here? I am trying to stay awake today.',
      'Wait, did we have a quiz today or am I stressing for nothing?',
      'Hey, I like your bag. What are you studying here?',
      'Do you actually understand this topic, or is everyone just nodding along?',
      'Hi, I am [Your Name]. I am trying to meet more people in this department.',
    ],
  },
  {
    id: 'street',
    label: 'Street / Walking',
    shortDesc: 'Sidewalk, mall, or transit',
    guidelines: [
      'Come from the front or side so you do not startle her. Never block her way.',
      'Make eye contact, smile, and leave comfortable space between you.',
      'Be upfront since it is out of the blue. Direct and polite works best here.',
      'Keep it under a minute unless she slows down and keeps talking.',
    ],
    starters: [
      'Hey, I know this is random, I liked your style and wanted to say hi before you walked off.',
      'Excuse me for a second. You have great energy and I wanted to introduce myself.',
      'Hey, I will keep this quick since you are heading somewhere. I noticed your outfit and had to say hi.',
      'Hi, completely out of nowhere, you caught my eye and I wanted to meet you.',
      'Hey, got 30 seconds? I am [Your Name], I just walked past and wanted to say hello.',
      'Excuse me, I like your sneakers. Where did you get them?',
      'Hey, sorry to stop you, you looked really friendly and I figured I would say hi.',
      'Hi! I am trying to stop walking past cool people without saying anything. I am [Your Name].',
      'Excuse me, you have a really nice smile. Are you heading somewhere busy right now?',
      'Hey, random question, do you live around this area or just passing through?',
    ],
  },
  {
    id: 'church',
    label: 'Church / Community',
    shortDesc: 'After service, fellowship, or lobby',
    guidelines: [
      'Wait until after service or during fellowship time. Keep it warm and respectful.',
      'Be genuinely friendly and ask about the service or how long she has been coming.',
      'Skip cheesy lines. Being normal and polite goes a long way here.',
      'If the chat goes well, ask for her number so you can say hi next week.',
    ],
    starters: [
      'Hey! Have you been coming to this church for a while, or are you new here too?',
      'Hi, I am [Your Name]. What did you think of the sermon today?',
      'I do not think we have met yet. Are you in any of the groups here?',
      'Great service today. I am trying to actually meet people instead of rushing straight home.',
      'Hi, I noticed you during worship and wanted to come say hello. I am [Your Name].',
      'Hey, do you know if they still do the youth hangout after service?',
      'Good morning! You look familiar, do you come to the first service usually?',
      'Hey, I really liked the choir today. Do you sing or serve in any unit here?',
      'Hi, I am [Your Name]. How has your week been treating you?',
      'Hey, nice outfit for Sunday. Did you come with family or friends today?',
    ],
  },
  {
    id: 'mosque',
    label: 'Mosque / Community',
    shortDesc: 'After prayers, courtyard, or event',
    guidelines: [
      'Wait until after prayers in the courtyard or at a community gathering. Keep everything respectful and modest.',
      'Start with a warm Salaam and a polite, friendly tone.',
      'Be genuine and direct about wanting to get to know her respectfully. Skip cheesy pickup lines.',
      'Keep comfortable space and respect her boundaries and family context.',
    ],
    starters: [
      'As-salamu alaykum! Do you come to this masjid regularly or are you visiting?',
      'Salaam, I am [Your Name]. What did you think of the khutbah today?',
      'As-salamu alaykum, are you part of any of the youth or community programs here?',
      'Salaam! Great gathering today. I am trying to actually meet more people in the community.',
      'As-salamu alaykum, I noticed you at the event and wanted to say hello politely. I am [Your Name].',
      'Salaam, do you know if they are hosting the community dinner again this month?',
      'As-salamu alaykum, how has your week been going so far?',
      'Salaam! Did you come with family or friends for the program today?',
      'As-salamu alaykum, I am new to this area and looking to connect with good people here. I am [Your Name].',
      'Salaam, that was a really good reminder today. Do you attend the study circles here too?',
    ],
  },
  {
    id: 'cafe',
    label: 'Cafe / Restaurant',
    shortDesc: 'Coffee line, table, or bookstore',
    guidelines: [
      'Wait for a natural moment, like standing in line or when she looks up from her screen.',
      'Do not hover if she is on a call or locked into work.',
      'Mention her drink, book, or the spot itself, then introduce yourself.',
      'If she smiles and chats back, ask if you can sit for a minute or grab her number.',
    ],
    starters: [
      'Hey, what did you order? That looks way better than what I was going to get.',
      'Is that book actually good or are you just pretending to be productive?',
      'Hi, I am [Your Name]. Taking a quick break from my phone and wanted to say hello.',
      'Is this your regular coffee spot or your first time here?',
      'Excuse me, I like your jacket. Had to say hi before I grab my drink.',
      'Hey, do you know if the food here is actually worth the wait?',
      'Quick question, what is the best thing on this menu?',
      'Hi, you look super focused. What are you working on today?',
      'Hey, is the Wi-Fi in here actually decent or should I give up now?',
      'Excuse me, I like the vibe you have going on. Mind if I say hi for a second?',
    ],
  },
  {
    id: 'gym',
    label: 'Gym / Fitness',
    shortDesc: 'Between sets, lobby, or juice bar',
    guidelines: [
      'Never interrupt mid-set. Wait until she is resting, getting water, or in the lobby.',
      'Keep it light and short so she never feels trapped during her workout.',
      'Compliment her consistency or shoes rather than her body.',
      'If she gives a short reply, smile, wish her a good workout, and move on.',
    ],
    starters: [
      'Hey, between sets, are you training for something specific or just staying consistent?',
      'I have seen you put in work here a few times and figured I should say hi. I am [Your Name].',
      'Respect for showing up today. What are you hitting, legs or upper body?',
      'Random question, is the smoothie bar here actually any good?',
      'Hi, I will not hold up your workout, just wanted to say hello since we are always on the same schedule.',
      'Hey, are you using this bench after this set? By the way, I am [Your Name].',
      'Nice sneakers, are those good for lifting?',
      'How do you stay motivated to come in at this hour?',
      'Hey, you look like you know what you are doing in here. How long have you been training?',
      'Hi! Quick hello before I head out, I am [Your Name].',
    ],
  },
  {
    id: 'event',
    label: 'Event / Party',
    shortDesc: 'Mixer, concert, or gathering',
    guidelines: [
      'Stand tall, keep your shoulders relaxed, and smile when you make eye contact.',
      'People come to events to talk, so walk over right away instead of circling the room.',
      'Ask how she knows the host or what brought her out tonight.',
      'Actually listen to her answer instead of thinking about your next line.',
    ],
    starters: [
      'Hey! How do you know the host, or did you just come for the music?',
      'Hi, I am [Your Name]. What has been the best part of your night so far?',
      'You look like you are actually having a good time. What brought you out tonight?',
      'Quick question, is this DJ carrying the night or does the playlist need help?',
      'Hey, I noticed you from across the room and wanted to come introduce myself.',
      'Hi, have you tried the food here yet or should I skip it?',
      'Hey, are you here with a big group or just a few friends?',
      'I am trying to meet at least three new people tonight. Hi, I am [Your Name].',
      'Wait, I love your outfit. Did you plan that for tonight?',
      'Hey, how are you liking this spot so far?',
    ],
  },
  {
    id: 'anywhere',
    label: 'Anywhere',
    shortDesc: 'Park, store, airport, or random spot',
    guidelines: [
      'Move within a few seconds before you talk yourself out of it.',
      'Breathe out, stand relaxed, smile, and speak clearly without rushing.',
      'Say something about what is happening right around you, then share your name.',
      'A polite hello is always fine as long as you read her vibe and respect her space.',
    ],
    starters: [
      'Hey, this is random, you seemed really approachable and I wanted to say hi. I am [Your Name].',
      'Hi! Quick question, do you always dress this well on a normal day?',
      'Excuse me, I am trying to stop staring at my phone in public. Hi, I am [Your Name].',
      'Hey, I noticed your style from over there and figured I would come say hello.',
      'Hi, completely out of the blue, how is your day going so far?',
      'Hey, you have really good energy. Mind if I introduce myself?',
      'Excuse me, quick question, are you from around here?',
      'Hi! I was about to walk right past and figured why not say hello. I am [Your Name].',
      'Hey, I like your vibe. What are you up to today?',
      'Hello! Sorry for the random intro, I just wanted to say hi and meet you.',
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
      headline: `${rating}/10. Big league pull`,
      body: 'Most guys freeze up and just stare when someone is a 9 or 10. You actually walked over, stayed cool, and got her number.',
      encouragement:
        'Great job. Text her within 24 hours and mention something simple from your chat.',
    };
  }
  if (rating >= 7) {
    return {
      headline: `${rating}/10. Solid connection`,
      body: 'You did not wait for a lucky moment. You walked over, started a real conversation, and left with her number.',
      encouragement:
        'Big win for your confidence today. Send a relaxed first text while she still remembers the vibe.',
    };
  }
  if (rating >= 5) {
    return {
      headline: `${rating}/10. Good rep`,
      body: 'Real chemistry often shows up once you start talking, and every number makes the next approach even easier.',
      encouragement:
        'You stepped up and closed cleanly. Keep stacking these reps.',
    };
  }
  return {
    headline: `${rating}/10. Warm up rep done`,
    body: 'Not every chat has to be a movie scene. Practicing warmth and getting numbers keeps your confidence sharp.',
    encouragement:
      'You took action and stayed respectful. Keep your momentum going.',
  };
}

const TURNED_DOWN_MESSAGES = [
  {
    headline: 'Respect for taking the shot',
    body: 'Getting turned down does not make you weak. Standing there doing nothing does. You walked over, handled it well, and it counts toward your daily quota.',
  },
  {
    headline: 'She said no, and you are still fine',
    body: 'She could be taken, busy, or just not in the mood. None of that says anything bad about you. Log the rep and keep moving.',
  },
  {
    headline: 'You already beat most guys',
    body: 'Most people let nerves win before they even say hello. You faced it and walked away with your head high.',
  },
  {
    headline: 'Thick skin comes from reps like this',
    body: 'The awkward feeling fades in two minutes, but the guts you just showed stay with you. Claim your 50 XP.',
  },
  {
    headline: 'Clean attempt, zero regret',
    body: 'You will not go home tonight wondering what would have happened. You found out in 30 seconds and kept your dignity.',
  },
  {
    headline: 'Every confident guy takes nos',
    body: 'Nobody bats 100 percent. Taking a polite no with a smile is literally what real confidence looks like.',
  },
  {
    headline: 'Good practice, move on smoothly',
    body: 'You got the hard part out of the way. The next conversation today is going to feel twice as easy.',
  },
  {
    headline: 'Your quota does not care about the outcome',
    body: 'Showing up is the whole point. You stepped up, kept it respectful, and earned the rep.',
  },
  {
    headline: 'Brush it off and stay warm',
    body: 'One no does not ruin your day unless you let it. Smile, shake it off, and keep your energy up.',
  },
  {
    headline: 'Courage over comfort',
    body: 'You chose to act instead of hiding on your phone. That is a win every single time.',
  },
];

const FROZE_ROASTS = [
  {
    headline: 'Wait, you really folded?',
    body: 'You had the starter, you had the timer, and you still let a 5 second walk beat you. Shake it off and go talk to the next girl you see.',
  },
  {
    headline: 'Zero shots, zero chance',
    body: 'You are overthinking like you are defusing a bomb. It is literally just saying hello. Hit run it back and move your feet.',
  },
  {
    headline: 'The floor was not even lava',
    body: 'Every time you back out, you teach your brain to stay scared. Reset the timer and actually walk over this time.',
  },
  {
    headline: 'Your nerves just won for free',
    body: 'You opened this app to build guts, not to watch from the corner. Nobody is staring at you. Go get one honest rep.',
  },
  {
    headline: 'Still hiding behind your screen?',
    body: 'Reading conversation starters does nothing if you never open your mouth. Put the phone down and go say hi.',
  },
  {
    headline: 'You let a 10 second timer scare you',
    body: 'Worst case she says she is busy and you walk away completely fine. Stop acting like it is life or death.',
  },
  {
    headline: 'Comfort zone 1, you 0',
    body: 'Are you really going to let today end like that? Take a breath, restart the timer, and get the score back.',
  },
  {
    headline: 'All that thinking for nothing',
    body: 'While you were planning the perfect opener in your head, the moment walked right past you. Keep it simple next time.',
  },
  {
    headline: 'Do not make freezing a habit',
    body: 'Hesitating gets easier every time you do it. Break the pattern right now on the very next opportunity.',
  },
  {
    headline: 'Come on, you are better than that',
    body: 'You already know you can talk to people. Stop psyching yourself out, hit run it back, and go say hello.',
  },
];

export function getTurnedDownFeedback(index = 0) {
  return TURNED_DOWN_MESSAGES[Math.abs(index) % TURNED_DOWN_MESSAGES.length];
}

export function getFrozeRoast(index = 0) {
  return FROZE_ROASTS[Math.abs(index) % FROZE_ROASTS.length];
}
