import type { OnboardingConfigDto, GuidesDto } from '@/features/onboarding/data/dto/onboarding.dto';

const avatar = (n: number) => `https://i.pravatar.cc/200?img=${n}`;

export const onboardingConfigFixture: OnboardingConfigDto = {
  goals: [
    { id: 'deep-sleep', label: 'Deep sleep' },
    { id: 'less-anxiety', label: 'Less anxiety' },
    { id: 'focus', label: 'Focus' },
    { id: 'spiritual-growth', label: 'Spiritual growth' },
    { id: 'energy-healing', label: 'Energy healing' },
    { id: 'emotional-release', label: 'Emotional release' },
    { id: 'self-love', label: 'Self love' },
    { id: 'breathwork', label: 'Breathwork' },
  ],
  practices: [
    { id: 'meditations', label: 'Meditations' },
    { id: 'yoga', label: 'Yoga' },
    { id: 'breathwork', label: 'Breathwork' },
    { id: 'sound-healing', label: 'Sound healing' },
    { id: 'movement', label: 'Movement' },
    { id: 'light-language', label: 'Light language' },
  ],
  experience_levels: [
    { id: 'sprout', icon: 'Sprout', title: "I've started exploring", description: 'Curious and just beginning' },
    { id: 'flower', icon: 'Flower2', title: 'I have a regular practice', description: 'A steady weekly rhythm' },
    { id: 'devoted', icon: 'Sparkles', title: "I'm deep in the work", description: 'Devoted and advanced' },
  ],
  guidance_styles: [
    { id: 'gentle', icon: 'Feather', title: 'Gentle & calming', description: 'Soft, nurturing, spacious' },
    { id: 'direct', icon: 'Zap', title: 'Direct & clear', description: 'No fluff, straight to it' },
    { id: 'mystical', icon: 'Moon', title: 'Wise & mystical', description: 'Poetic, deep, esoteric' },
    { id: 'uplifting', icon: 'Sun', title: 'Uplifting & joyful', description: 'Warm, bright, encouraging' },
  ],
  reminder_options: [
    { id: 'morning', icon: 'Bell', label: 'Morning · 7:00' },
    { id: 'midday', icon: 'Bell', label: 'Midday · 12:30' },
    { id: 'evening', icon: 'Bell', label: 'Evening · 21:00' },
    { id: 'none', icon: 'BellOff', label: 'No reminder' },
  ],
};

export const guidesFixture: GuidesDto = {
  guides: [
    { id: 'blaze', name: 'Blaze', role: 'Grounding & clarity', blurb: 'Direct, grounded and clear', avatar: avatar(11) },
    { id: 'seraphina', name: 'Seraphina', role: 'Breath & body', blurb: 'Gentle, intuitive and nurturing', avatar: avatar(5) },
    { id: 'kira', name: 'Kira', role: 'Exploration', blurb: 'Expansive and exploratory', avatar: avatar(32) },
    { id: 'oryn', name: 'Oryn', role: 'Focus & structure', blurb: 'Structured and focused', avatar: avatar(13) },
    { id: 'soleil', name: 'Soleil', role: 'Light & sound', blurb: 'Uplifting and radiant', avatar: avatar(45) },
  ],
};
