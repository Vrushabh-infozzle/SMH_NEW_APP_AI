import type { WellnessItemDto } from '@/features/wellness/data/dto/wellness.dto';

const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/1000`;
// Public sample mp4 — safe to stream in expo-video for the mock.
const VID = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

export const exercisesFixture: WellnessItemDto[] = [
  { id: 'cardio-core', title: 'Cardio Core Workout', kicker: 'Cardio', duration: '24 min', image: img('smh-cardio'), kind: 'exercise', video_url: VID },
  { id: 'strength', title: 'Strength Training', kicker: 'Strength', duration: '32 min', image: img('smh-strength'), kind: 'exercise', video_url: VID },
  { id: 'hiit-blast', title: 'HIIT Blast', kicker: 'HIIT', duration: '18 min', image: img('smh-hiit'), kind: 'exercise', video_url: VID },
  { id: 'marathon-prep', title: 'Marathon Prep', kicker: 'Endurance', duration: '45 min', image: img('smh-marathon'), kind: 'exercise', video_url: VID },
];

export const yogaFixture: WellnessItemDto[] = [
  { id: 'cosmic-mother', title: 'The Cosmic Mother', kicker: 'Restorative', duration: '28 min', image: img('smh-cosmic-mother'), kind: 'yoga', video_url: VID },
  { id: 'deep-sleep-yoga', title: 'Deep Sleep', kicker: 'Yin', duration: '22 min', image: img('smh-deep-sleep'), kind: 'yoga', video_url: VID },
  { id: 'chakra-balancing', title: 'Chakra Balancing', kicker: 'Energizing', duration: '35 min', image: img('smh-chakra'), kind: 'yoga', video_url: VID },
  { id: 'yoga-arthritis', title: 'Yoga for Arthritis', kicker: 'Gentle', duration: '18 min', image: img('smh-gentle-yoga'), kind: 'yoga', video_url: VID },
];
