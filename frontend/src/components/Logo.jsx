export default function Logo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      <svg
        width={compact ? 26 : 30}
        height={compact ? 26 : 30}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="transition-transform duration-300 group-hover:scale-105"
      >
        <path
          d="M6 8L18 30L30 8"
          stroke="#F5EFE6"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12.5 8L18 18.5L23.5 8"
          stroke="#DF8B4D"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="24.5" r="2.2" fill="#DF8B4D" />
      </svg>
      <span
        className={`font-display font-semibold tracking-[0.16em] uppercase text-vx-ink ${
          compact ? 'text-base' : 'text-lg'
        }`}
      >
        VEXORA
      </span>
    </div>
  );
}
