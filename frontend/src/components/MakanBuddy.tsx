/**
 * Makan Buddy — the MAKAN LAAH! mascot.
 *
 * A cheerful white cat-chef: red chef's hat with a location pin, red scarf,
 * pink cheeks. Drawn inline so there are no image requests and it scales
 * crisply at any size. Four expressions cover the app's states: happy,
 * confused, sleepy and disappointed. One consistent design, small and large.
 */

export type MakanBuddyMood = 'happy' | 'confused' | 'sleepy' | 'disappointed'

interface MakanBuddyProps {
  mood?: MakanBuddyMood
  size?: number
  /** Alternative text for screen readers; empty hides the image role. */
  label?: string
  className?: string
}

const EARS_PATH = 'M22 40 q-6 -22 10 -26 q4 8 6 22 Z M58 40 q6 -22 -10 -26 q-4 8 -6 22 Z'

const FACE: Record<MakanBuddyMood, { eyes: string; mouth: string; extra: string }> = {
  happy: {
    // Closed happy arcs with a wink on the left.
    eyes: 'M26 46 q4 -5 8 0 M46 46 q4 -5 8 0',
    mouth: 'M32 58 q6 6 12 0',
    extra: 'M26 46 q4 -5 8 0',
  },
  confused: {
    // Wide eyes with sparkle highlights and a wavy mouth.
    eyes: 'M28 46 a4 4 0 1 0 0.1 0 M48 46 a4 4 0 1 0 0.1 0',
    mouth: 'M34 58 q5 -3 9 1',
    extra: 'M28 43 a1.5 1.5 0 1 0 0.1 0 M48 43 a1.5 1.5 0 1 0 0.1 0',
  },
  sleepy: {
    // Eyes closed downward, small yawning mouth.
    eyes: 'M26 46 q4 4 8 0 M46 46 q4 4 8 0',
    mouth: 'M36 58 q4 4 6 0',
    extra: 'M24 53 q3 2 6 1 M52 53 q-3 2 -6 1',
  },
  disappointed: {
    // Downturned eyes and a sad mouth.
    eyes: 'M26 44 q4 4 8 0 M46 44 q4 4 8 0',
    mouth: 'M34 62 q6 -6 12 0',
    extra: '',
  },
}

export default function MakanBuddy({
  mood = 'happy',
  size = 96,
  label = 'Makan Buddy',
  className,
}: MakanBuddyProps) {
  const face = FACE[mood]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      role={label ? 'img' : 'presentation'}
      aria-label={label || undefined}
      className={className}
    >
      {/* ears */}
      <path d={EARS_PATH} fill="#ffffff" stroke="#2b2320" strokeWidth="2" strokeLinejoin="round" />
      <path d={EARS_PATH} fill="#f2c9c4" transform="scale(0.55) translate(18 16)" opacity="0.8" />

      {/* head */}
      <ellipse
        cx="40"
        cy="52"
        rx="27"
        ry="23"
        fill="#ffffff"
        stroke="#2b2320"
        strokeWidth="2.5"
      />

      {/* chef hat with location pin */}
      <path
        d="M20 30 q-2 -12 10 -13 q3 -8 10 -8 q7 0 10 8 q12 1 10 13 Z"
        fill="#d9411e"
        stroke="#2b2320"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="18" y="29" width="44" height="6" rx="3" fill="#ffffff" stroke="#2b2320" strokeWidth="2" />
      {/* small location pin on the hat */}
      <path
        d="M40 10 a3.4 3.4 0 0 1 3.4 3.4 q0 2.4 -3.4 5.2 q-3.4 -2.8 -3.4 -5.2 A3.4 3.4 0 0 1 40 10 Z"
        fill="#ffffff"
      />
      <circle cx="40" cy="13.4" r="1.3" fill="#d9411e" />

      {/* scarf */}
      <path
        d="M16 72 q24 8 48 0 l-2 -6 q-22 7 -44 0 Z"
        fill="#d9411e"
        stroke="#2b2320"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* cheeks */}
      <ellipse cx="24" cy="56" rx="4.5" ry="3" fill="#f4a6a0" opacity="0.85" />
      <ellipse cx="56" cy="56" rx="4.5" ry="3" fill="#f4a6a0" opacity="0.85" />

      {/* face */}
      <g stroke="#2b2320" strokeWidth="2.4" strokeLinecap="round" fill="none">
        <path d={face.eyes} />
        <path d={face.mouth} />
        {face.extra && <path d={face.extra} strokeWidth="1.6" stroke="#5a4a44" />}
      </g>

      {/* whiskers */}
      <g stroke="#8a7a72" strokeWidth="1.6" strokeLinecap="round">
        <path d="M14 50 h6 M14 56 h6" />
        <path d="M60 50 h6 M60 56 h6" />
      </g>
    </svg>
  )
}
