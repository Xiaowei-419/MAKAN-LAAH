/**
 * MAKAN LAAH! microcopy — one place for the app's voice.
 *
 * Personality: Malaysian best friend. Casual, warm, a bit cheeky, light
 * slang (lah / jom / alamak). The humour never replaces real data:
 * ratings, durations and prices stay accurate and visible next to it.
 */
export const copy = {
  // Homepage / hero
  homeTitle: 'Hungry ah?',
  homeSubtitle: 'Jom settle your makan.',
  homeIntro:
    'Tell us where you are and what you feel like eating. We find real places nearby and show how to get there — walking, car or public transport.',

  // Search controls
  cuisine: "What's the craving?",
  budget: 'How much can you spend?',
  transport: 'How are we going?',
  radius: 'How far can you go?',
  mainSearch: 'FIND MY MAKAN!',

  // States
  loading: 'Finding your makan...',
  coldStart: 'Waking up our kitchen...',
  coldStartDetail:
    'The backend is starting up after some idle time. This can take up to a minute on the free hosting tier — hang tight, your search is preserved.',
  noResults: 'Alamak, no makan found here.',
  noResultsDetail:
    'Nothing matched these filters. Try a wider radius, a different food type, or turn off open-now.',
  locationError: "We can't find you lah. Enter your location instead.",

  // Actions
  save: 'Keep this makan!',
  saved: 'Makan kept!',
  roulette: 'PICK MY FOOD LAH!',
  rouletteAgain: 'Spin again lah',

  // Footer notes
  honestNote:
    'We never invent a restaurant, rating or travel time. If Google data is unavailable, we say so.',
} as const

/**
 * Lazy Meter — playful journey descriptions on REAL route durations.
 * The actual duration always stays visible next to the label.
 */
export function lazyMeterLabel(minutes: number): string {
  if (minutes < 10) return 'Just go lah!'
  if (minutes <= 20) return 'Easy trip lah.'
  if (minutes <= 35) return 'Can lah, worth the makan.'
  if (minutes <= 60) return 'Dedicated foodie behaviour.'
  return 'You REALLY want this food ah?'
}
