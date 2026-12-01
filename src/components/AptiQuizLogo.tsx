interface AptiQuizLogoProps {
  compact?: boolean
}

export function AptiQuizLogo({ compact = false }: AptiQuizLogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      {/* Brand Mark: Pi + A + Checkmark + Stopwatch */}
      <svg
        viewBox="0 0 72 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={compact ? 'h-8 w-auto shrink-0' : 'h-10 w-auto shrink-0 sm:h-11'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="aptiBrandGrad" x1="4" y1="50" x2="66" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E2B6F" />
            <stop offset="48%" stopColor="#1D6FE8" />
            <stop offset="100%" stopColor="#0EA57A" />
          </linearGradient>
        </defs>

        {/* Stopwatch Crown & Side Pusher */}
        <path
          d="M45 6.5h7M48.5 6.5v4.5M58.5 13.5l3-3"
          stroke="url(#aptiBrandGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Stopwatch Outer Ring */}
        <path
          d="M41.5 12.2A17.5 17.5 0 1 1 38 45.8"
          stroke="url(#aptiBrandGrad)"
          strokeWidth="3.8"
          strokeLinecap="round"
        />

        {/* Stylized Pi on the left */}
        <path
          d="M5 31.5h15.5M9.5 31.5c-.5 7.5-1.5 12.5-3.2 16M16.5 31.5v11.8c0 2.5 1 3.7 2.8 3.7"
          stroke="url(#aptiBrandGrad)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Bold 'A' Peak */}
        <path
          d="M19 47.5L32.5 11l13.5 36.5"
          stroke="url(#aptiBrandGrad)"
          strokeWidth="5.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Integrated Checkmark */}
        <path
          d="M26.5 31.5l6.5 6.8L51.5 19"
          stroke="url(#aptiBrandGrad)"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Wordmark */}
      <div className="flex flex-col">
        <span
          className={`font-extrabold tracking-tight leading-none ${
            compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
          }`}
        >
          <span className="text-[#142540]">Apti</span>
          <span className="text-[#1D6FE8]">Quiz</span>
        </span>
      </div>
    </div>
  )
}
