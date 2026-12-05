/**
 * MAKAN LAAH! microcopy — one place for the app's voice.
 *
 * Personality: Malaysian best friend. Casual, warm, a bit cheeky. Slang
 * (jom / alamak / ah) is a seasoning, not the dish — roughly 80% natural
 * English, 20% Malaysian flavour. The humour never replaces real data:
 * ratings, durations and prices stay accurate and visible next to it.
 */
export const copy = {
  // Homepage / hero
  homeTitle: 'Hungry ah?',
  homeSubtitle: "Let's find your next favourite makan.",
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
  noResults: 'No food spots found nearby.',
  noResultsDetail:
    'Nothing matched these filters. Try another area, a wider radius, a different food type, or turn off open-now.',
  locationError: "Couldn't find your location. Enter an area instead.",

  // Actions
  save: 'Keep this makan!',
  saved: 'Makan kept!',
  roulette: 'PICK MY FOOD!',
  rouletteAgain: 'Spin again',

  // Transport flavour — shown next to real durations, never instead of them.
  transportWalk: 'A little walk before makan.',
  transportDrive: 'Aircon on. Let\u2019s go.',
  transportTransit: 'Adventure first, makan later.',

  // Footer notes
  honestNote:
    'We never invent a restaurant, rating or travel time. If Google data is unavailable, we say so.',

  // Photo honesty
  photoDisclaimer:
    'Some restaurant photos may not be available in this demo because of limitations in our current Google Places API configuration. Restaurant information and available details are retrieved separately. Illustrative images may be used where actual restaurant photos are unavailable.',
  photoIllustrative: 'Illustrative image — not an actual restaurant photo.',
  photoUnavailable: 'Photo unavailable.',
} as const

/**
 * Lazy Meter — playful journey descriptions on REAL route durations.
 * The actual duration always stays visible next to the label.
 */
export function lazyMeterLabel(minutes: number): string {
  if (minutes < 10) return 'Quick trip.'
  if (minutes <= 20) return 'Easy trip.'
  if (minutes <= 35) return 'Can lah, worth the makan.'
  if (minutes <= 60) return 'Dedicated foodie behaviour.'
  return 'Alamak, that\u2019s quite far!'
}
