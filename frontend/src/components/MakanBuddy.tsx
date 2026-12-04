/**
 * Makan Buddy — the MAKAN LAAH! mascot.
 *
 * A cheerful rice-ball character with a location-pin leaf, drawn inline so
 * there are no image requests and it scales crisply at any size. Four
 * expressions cover the app's states: happy, confused, sleepy and
 * disappointed. One consistent design, small and large.
 */

export type MakanBuddyMood = 'happy' | 'confused' | 'sleepy' | 'disappointed'

interface MakanBuddyProps {
  mood?: MakanBuddyMood
  size?: number
  /** Alternative text for screen readers; empty hides the image role. */
  label?: string
  className?: string
}

const FACE: Record<MakanBuddyMood, { eyes: string; mouth: string; brow: string }> = {
  happy: {
    eyes: 'M28 34 q3 -4 6 0 M46 34 q3 -4 6 0',
    mouth: 'M33 44 q6 6 12 0',
    brow: '',
  },
  confused: {
    eyes: 'M28 33 h6 M46 33 h6',
    mouth: 'M34 46 q6 -2 10 1',
    brow: 'M27 26 q3 -2 7 -1',
  },
  sleepy: {
    eyes: 'M28 35 q3 3 6 0 M46 35 q3 3 6 0',
    mouth: 'M36 45 q5 3 8 0',
    brow: 'M32 46 q4 2 8 0',
  },
  disappointed: {
    eyes: 'M28 34 q3 2 6 0 M46 34 q3 2 6 0',
    mouth: 'M34 48 q6 -6 12 0',
    brow: 'M27 30 q4 2 7 1 M45 29 q3 1 7 -1',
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
      {/* leaf-pin on top */}
      <path
        d="M40 4 q-10 2 -12 12 q8 6 15 2 q4 -6 -3 -14"
        fill="#477A49"
        stroke="#36544a"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* rice-ball body */}
      <ellipse
        cx="40"
        cy="46"
        rx="30"
        ry="27"
        fill="#F5E9D2"
        stroke="#2b2320"
        strokeWidth="2.5"
      />
      {/* nori belt */}
      <rect x="18" y="58" width="44" height="9" rx="4.5" fill="#2b2320" />
      <circle cx="30" cy="62.5" r="1.6" fill="#EAC94D" />
      <circle cx="40" cy="62.5" r="1.6" fill="#EAC94D" />
      <circle cx="50" cy="62.5" r="1.6" fill="#EAC94D" />
      {/* cheeks */}
      <ellipse cx="24" cy="42" rx="4" ry="2.6" fill="#F47B35" opacity="0.45" />
      <ellipse cx="56" cy="42" rx="4" ry="2.6" fill="#F47B35" opacity="0.45" />
      {/* face */}
      <g stroke="#2b2320" strokeWidth="2.4" strokeLinecap="round" fill="none">
        {face.brow && <path d={face.brow} />}
        <path d={face.eyes} />
        <path d={face.mouth} />
      </g>
    </svg>
  )
}
