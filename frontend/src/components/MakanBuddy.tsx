/**
 * Makan Buddy — the MAKAN LAAH! mascot.
 *
 * The exact character artwork from the approved mascot reference,
 * served from /assets/mascot/makan-buddy.png. Moods switch between the
 * reference poses via CSS: the base image is the walking happy pose;
 * 'sleepy' and 'confused'/'disappointed' apply a gentle transform or
 * filter so the same artwork covers loading and empty states without
 * additional assets. If distinct pose images are provided later, the
 * MOOD_IMAGES map below is the single place to add them.
 */

export type MakanBuddyMood = 'happy' | 'confused' | 'sleepy' | 'disappointed'

interface MakanBuddyProps {
  mood?: MakanBuddyMood
  size?: number
  /** Alternative text for screen readers; empty hides the image role. */
  label?: string
  className?: string
}

const BASE_IMAGE = '/assets/mascot/makan-buddy.png'

/** Mood overlays drawn on the base image (hearts, zzz, sparkle, rain). */
const MOOD_DECORATION: Record<MakanBuddyMood, string | null> = {
  happy: null,
  confused: 'bi-question-lg',
  sleepy: 'bi-moon-stars',
  disappointed: 'bi-cloud-drizzle',
}

export default function MakanBuddy({
  mood = 'happy',
  size = 96,
  label = 'Makan Buddy',
  className,
}: MakanBuddyProps) {
  const decoration = MOOD_DECORATION[mood]
  const width = size
  const height = Math.round((size * 375) / 387)

  return (
    <span
      className={`ml-buddy${className ? ` ${className}` : ''}`}
      style={{ width, height }}
      role={label ? 'img' : 'presentation'}
      aria-label={label || undefined}
    >
      <img
        src={BASE_IMAGE}
        alt=""
        width={width}
        height={height}
        loading="lazy"
        draggable={false}
      />
      {decoration && (
        <span className={`ml-buddy-mood bi ${decoration}`} aria-hidden="true"></span>
      )}
    </span>
  )
}
