/**
 * Makan Buddy — the MAKAN LAAH! mascot, drawn to match the approved
 * mascot sheet: a cute white cat-chef with a big round head, pink cheeks,
 * whiskers, a red chef's hat with a white location pin, a red scarf, and —
 * in the full pose — a smartphone showing a location pin and a yellow
 * backpack with a fork sticking out.
 *
 * Drawn inline so there are no image requests and it scales crisply at any
 * size. Four expressions cover the app's states; the props appear only in
 * the default full pose so small uses (badges, fallback tier) stay clean.
 */

export type MakanBuddyMood = 'happy' | 'confused' | 'sleepy' | 'disappointed'

interface MakanBuddyProps {
  mood?: MakanBuddyMood
  size?: number
  /** Alternative text for screen readers; empty hides the image role. */
  label?: string
  className?: string
  /** Show the phone and backpack from the mascot sheet (default true). */
  withProps?: boolean
}

/** Left and right eyes per mood; the left is the winking one when happy. */
const EYES: Record<MakanBuddyMood, { left: string; right: string }> = {
  happy: {
    // One open eye with a sparkle + one wink (a nearly-closed arc).
    left: 'M30 47 a4.5 4.5 0 1 0 0.1 0',
    right: 'M48 50 q4.5 -5 9 0',
  },
  confused: {
    left: 'M30 47 a4.5 4.5 0 1 0 0.1 0',
    right: 'M52 47 a4.5 4.5 0 1 0 0.1 0',
  },
  sleepy: {
    left: 'M28 50 q4.5 5 9 0',
    right: 'M46 50 q4.5 5 9 0',
  },
  disappointed: {
    left: 'M28 45 q4.5 4 9 0',
    right: 'M46 45 q4.5 4 9 0',
  },
}

/** Mouth shape per mood. */
const MOUTH: Record<MakanBuddyMood, string> = {
  // Wide open grin from the sheet.
  happy: 'M34 58 q8 9 16 0 q-8 3 -16 0 Z',
  confused: 'M36 60 a4 4 0 1 0 0.1 0',
  sleepy: 'M36 59 a4 3 0 1 0 0.1 0',
  disappointed: 'M34 63 q8 -7 16 0',
}

/** Extras drawn on top (sparkles, brow, hearts) per mood. */
const EXTRAS: Record<MakanBuddyMood, string[]> = {
  happy: [],
  confused: ['M30 44 a1.6 1.6 0 1 0 0.1 0', 'M52 44 a1.6 1.6 0 1 0 0.1 0', 'M22 34 l3 -2 M20 38 l3 1'],
  sleepy: ['M24 54 q3 1 5 0', 'M55 54 q-3 1 -5 0'],
  disappointed: ['M26 38 q4 1 6 0', 'M54 38 q-4 1 -6 0'],
}

export default function MakanBuddy({
  mood = 'happy',
  size = 96,
  label = 'Makan Buddy',
  className,
  withProps = true,
}: MakanBuddyProps) {
  const eyes = EYES[mood]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role={label ? 'img' : 'presentation'}
      aria-label={label || undefined}
      className={className}
    >
      {/* cat ears (behind the hat brim) */}
      <path
        d="M24 38 q-8 -16 6 -19 q5 7 6 16 Z"
        fill="#ffffff"
        stroke="#2b2320"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M76 38 q8 -16 -6 -19 q-5 7 -6 16 Z"
        fill="#ffffff"
        stroke="#2b2320"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* backpack with fork (left, behind the body) */}
      {withProps && (
        <g>
          <rect x="2" y="62" width="16" height="20" rx="5" fill="#eac94d" stroke="#2b2320" strokeWidth="2" />
          <text x="10" y="76" fontSize="9" fontWeight="900" textAnchor="middle" fill="#ffffff">
            M
          </text>
          <path d="M14 62 l0 -9 M12 55 l4 0" stroke="#8a7a72" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* phone with location pin (right hand) */}
      {withProps && (
        <g>
          <rect x="78" y="58" width="12" height="19" rx="3" fill="#2b2320" />
          <path
            d="M84 62 a2.6 2.6 0 0 1 2.6 2.6 q0 1.8 -2.6 4 q-2.6 -2.2 -2.6 -4 A2.6 2.6 0 0 1 84 62 Z"
            fill="#ffffff"
          />
          <circle cx="84" cy="64.6" r="1" fill="#d9411e" />
        </g>
      )}

      {/* big round head */}
      <ellipse
        cx="50"
        cy="54"
        rx="34"
        ry="30"
        fill="#ffffff"
        stroke="#2b2320"
        strokeWidth="2.5"
      />

      {/* chef hat with brim and location pin */}
      <path
        d="M26 32 q-4 -14 12 -15 q4 -9 12 -9 q8 0 12 9 q16 1 12 15 Z"
        fill="#d9411e"
        stroke="#2b2320"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="23" y="30" width="54" height="7" rx="3.5" fill="#ffffff" stroke="#2b2320" strokeWidth="2" />
      <path
        d="M50 9 a4 4 0 0 1 4 4 q0 2.8 -4 6 q-4 -3.2 -4 -6 A4 4 0 0 1 50 9 Z"
        fill="#ffffff"
      />
      <circle cx="50" cy="13" r="1.5" fill="#d9411e" />

      {/* red scarf under the chin */}
      <path
        d="M20 79 q30 10 60 0 l-3 -7 q-27 8 -54 0 Z"
        fill="#d9411e"
        stroke="#2b2320"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* pink cheeks */}
      <ellipse cx="29" cy="60" rx="5.5" ry="3.6" fill="#f4a6a0" opacity="0.9" />
      <ellipse cx="71" cy="60" rx="5.5" ry="3.6" fill="#f4a6a0" opacity="0.9" />

      {/* whiskers */}
      <g stroke="#8a7a72" strokeWidth="1.8" strokeLinecap="round">
        <path d="M14 52 h7 M13 58 h7" />
        <path d="M79 52 h7 M80 58 h7" />
      </g>

      {/* face */}
      <g stroke="#2b2320" strokeWidth="2.6" strokeLinecap="round" fill="none">
        <path d={eyes.left} />
        <path d={eyes.right} />
        {EXTRAS[mood].map((extra) => (
          <path key={extra} d={extra} strokeWidth="1.8" stroke="#5a4a44" />
        ))}
      </g>
      <path d={MOUTH[mood]} fill={mood === 'happy' ? '#8a2f24' : 'none'} stroke="#2b2320" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  )
}
