/**
 * Makan Buddy — the MAKAN LAAH! mascot.
 *
 * A chubby white character on the move: rounded red hat with a white
 * location pin and a fluffy cloud puff, red bandana, yellow "M" backpack
 * with a fork sticking out, smartphone with a location pin in hand, walking
 * stance with a dashed motion trail and excitement lines. Drawn inline so
 * there are no image requests and it stays crisp at any size.
 *
 * Expressions cover the app's states: happy (wink + grin), confused
 * (wide sparkle eyes), sleepy (closed eyes), disappointed (sad face).
 */

export type MakanBuddyMood = 'happy' | 'confused' | 'sleepy' | 'disappointed'

interface MakanBuddyProps {
  mood?: MakanBuddyMood
  size?: number
  /** Alternative text for screen readers; empty hides the image role. */
  label?: string
  className?: string
}

/** Eye shapes per mood; left is the winking eye when happy. */
const EYES: Record<MakanBuddyMood, { left: string; right: string }> = {
  happy: {
    left: 'M40 42 q4 -4.5 8 0',
    right: 'M56 42 a3.6 3.6 0 1 0 0.1 0',
  },
  confused: {
    left: 'M40 42 a3.6 3.6 0 1 0 0.1 0',
    right: 'M56 42 a3.6 3.6 0 1 0 0.1 0',
  },
  sleepy: {
    left: 'M38 44 q4 4 8 0',
    right: 'M54 44 q4 4 8 0',
  },
  disappointed: {
    left: 'M38 40 q4 4 8 0',
    right: 'M54 40 q4 4 8 0',
  },
}

/** Mouth shape per mood. */
const MOUTH: Record<MakanBuddyMood, { d: string; filled: boolean }> = {
  happy: { d: 'M42 50 q6 8 12 0 q-6 3 -12 0 Z', filled: true },
  confused: { d: 'M46 52 a3.4 3.4 0 1 0 0.1 0', filled: true },
  sleepy: { d: 'M44 52 q4 4 8 0', filled: false },
  disappointed: { d: 'M44 56 q5 -5 10 0', filled: false },
}

/** Small extras drawn on the face (sparkles, brows, snore marks). */
const EXTRAS: Record<MakanBuddyMood, string[]> = {
  happy: [],
  confused: ['M40 40 a1.3 1.3 0 1 0 0.1 0', 'M56 40 a1.3 1.3 0 1 0 0.1 0'],
  sleepy: ['M34 48 q2 1 4 0', 'M60 48 q-2 1 -4 0', 'M72 30 l3 -2 M74 35 l3 1'],
  disappointed: ['M37 34 q4 1.5 7 0', 'M59 34 q-4 1.5 -7 0'],
}

export default function MakanBuddy({
  mood = 'happy',
  size = 96,
  label = 'Makan Buddy',
  className,
}: MakanBuddyProps) {
  const eyes = EYES[mood]
  const mouth = MOUTH[mood]
  return (
    <svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 100 120"
      role={label ? 'img' : 'presentation'}
      aria-label={label || undefined}
      className={className}
    >
      {/* dashed motion trail */}
      <path
        d="M6 96 q-6 -16 4 -30"
        fill="none"
        stroke="#c9a15a"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="5 6"
      />

      {/* excitement lines */}
      <g stroke="#eac94d" strokeWidth="2.6" strokeLinecap="round" fill="none">
        <path d="M70 12 q4 -6 2 -10 M77 17 q6 -3 9 -7" />
      </g>

      {/* backpack with fork (behind the body, viewer's right) */}
      <g>
        <path d="M68 52 q14 4 12 18 l-2 6 q-10 6 -18 0 Z" fill="#eac94d" stroke="#2b2320" strokeWidth="2" strokeLinejoin="round" />
        <path d="M70 54 q-2 -6 4 -8" fill="none" stroke="#8a5a20" strokeWidth="2.4" strokeLinecap="round" />
        <text x="76" y="68" fontSize="10" fontWeight="900" textAnchor="middle" fill="#ffffff">
          M
        </text>
        <path d="M79 56 l6 -10 M76 47 l8 0" stroke="#8a7a72" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* back leg */}
      <path d="M44 92 q-3 8 2 14 l6 -2 q-2 -6 0 -11 Z" fill="#ffffff" stroke="#2b2320" strokeWidth="2" strokeLinejoin="round" />
      {/* front leg (stepping forward) */}
      <path
        d="M52 92 q1 9 8 12 l5 -3 q-5 -4 -6 -11 Z"
        fill="#ffffff"
        stroke="#2b2320"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* chubby body */}
      <ellipse cx="48" cy="70" rx="26" ry="27" fill="#ffffff" stroke="#2b2320" strokeWidth="2.5" />

      {/* arm holding the phone (viewer's left, reaching forward) */}
      <path d="M30 62 q-10 4 -12 12" fill="none" stroke="#2b2320" strokeWidth="7" strokeLinecap="round" />
      <path d="M30 62 q-10 4 -12 12" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />

      {/* smartphone with location pin */}
      <g>
        <rect x="6" y="66" width="13" height="20" rx="3" fill="#2b2320" />
        <path
          d="M12.5 70 a3 3 0 0 1 3 3 q0 2 -3 4.4 q-3 -2.4 -3 -4.4 A3 3 0 0 1 12.5 70 Z"
          fill="#ffffff"
        />
        <circle cx="12.5" cy="73" r="1.1" fill="#d9411e" />
      </g>

      {/* head */}
      <ellipse cx="48" cy="40" rx="27" ry="23" fill="#ffffff" stroke="#2b2320" strokeWidth="2.5" />

      {/* rounded red hat with white pin + fluffy cloud puff */}
      <path
        d="M22 34 q-3 -13 11 -14 q5 -7 15 -7 q10 0 15 7 q14 1 11 14 Z"
        fill="#d9411e"
        stroke="#2b2320"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="20" y="32" width="56" height="6" rx="3" fill="#d9411e" stroke="#2b2320" strokeWidth="2" />
      {/* cloud puff on the hat */}
      <g fill="#ffffff" stroke="#2b2320" strokeWidth="1.6">
        <circle cx="24" cy="22" r="4" />
        <circle cx="30" cy="19" r="3" />
      </g>
      {/* location pin on the hat */}
      <path
        d="M48 11 a4 4 0 0 1 4 4 q0 2.8 -4 6 q-4 -3.2 -4 -6 A4 4 0 0 1 48 11 Z"
        fill="#ffffff"
      />
      <circle cx="48" cy="15" r="1.5" fill="#d9411e" />

      {/* red bandana around the neck */}
      <path
        d="M24 58 q24 9 48 0 l-2 -7 q-22 7 -44 0 Z"
        fill="#d9411e"
        stroke="#2b2320"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* pink cheeks */}
      <ellipse cx="31" cy="47" rx="4.6" ry="3" fill="#f4a6a0" opacity="0.9" />
      <ellipse cx="65" cy="47" rx="4.6" ry="3" fill="#f4a6a0" opacity="0.9" />

      {/* face */}
      <g stroke="#2b2320" strokeWidth="2.4" strokeLinecap="round" fill="none">
        <path d={eyes.left} />
        <path d={eyes.right} />
        {EXTRAS[mood].map((extra) => (
          <path key={extra} d={extra} strokeWidth="1.6" stroke="#5a4a44" />
        ))}
      </g>
      <path
        d={mouth.d}
        fill={mouth.filled ? '#8a2f24' : 'none'}
        stroke="#2b2320"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}
