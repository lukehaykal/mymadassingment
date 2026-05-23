// Metadata for all 7 STEMM Lab activities.
// Screens reference this so the home grid, headers and leaderboard stay in sync.

import { activityColors } from '../theme/theme';

export const ACTIVITIES = [
  {
    id: 'parachute',
    number: 1,
    route: 'ParachuteDrop',
    title: 'Parachute Drop Challenge',
    category: 'Engineering + Physics',
    group: 'Engineering Challenges',
    color: activityColors.parachute,
    icon: '🪂',
    blurb:
      'Design and test a parachute to slow a falling toy. Iterate up to three prototypes.',
    maxScore: 100,
  },
  {
    id: 'sound',
    number: 2,
    route: 'SoundPollution',
    title: 'Sound Pollution Hunter',
    category: 'Environmental Science',
    group: 'Engineering Challenges',
    color: activityColors.sound,
    icon: '🔊',
    blurb:
      'Use the microphone to measure and compare noise levels around the classroom.',
    maxScore: 100,
  },
  {
    id: 'fan',
    number: 3,
    route: 'HandFan',
    title: 'Hand Fan Challenge',
    category: 'Physics – Air Movement',
    group: 'Engineering Challenges',
    color: activityColors.fan,
    icon: '🌬️',
    blurb:
      'Test how moving air bends paper and card. Estimate force from stiffness and bend angle.',
    maxScore: 100,
  },
  {
    id: 'earthquake',
    number: 4,
    route: 'Earthquake',
    title: 'Earthquake-Resistant Structure',
    category: 'Engineering + Earth Science',
    group: 'Engineering Challenges',
    color: activityColors.earthquake,
    icon: '🏗️',
    blurb:
      'Build a structure and use the accelerometer to measure how much it shakes.',
    maxScore: 100,
  },
  {
    id: 'performance',
    number: 5,
    route: 'PerformanceLab',
    title: 'Human Performance Lab',
    category: 'Medical Science + Biomechanics',
    group: 'Health & Medical Sciences',
    color: activityColors.performance,
    icon: '🤸',
    blurb:
      'Measure how smoothly the body moves using the phone vibration sensor.',
    maxScore: 100,
  },
  {
    id: 'reaction',
    number: 6,
    route: 'ReactionBoard',
    title: 'Reaction Board Challenge',
    category: 'Neuroscience + Mathematics',
    group: 'Health & Medical Sciences',
    color: activityColors.reaction,
    icon: '⚡',
    blurb:
      'Test reaction time and coordination with tap, swap-hands and tracing challenges.',
    maxScore: 100,
  },
  {
    id: 'breathing',
    number: 7,
    route: 'BreathingPace',
    title: 'Breathing Pace Trainer',
    category: 'Medical Science',
    group: 'Health & Medical Sciences',
    color: activityColors.breathing,
    icon: '🫁',
    blurb:
      'Count breaths at rest and after exercise using the chest-placed phone sensor.',
    maxScore: 100,
  },
];

export const getActivity = (id) => ACTIVITIES.find((a) => a.id === id);
