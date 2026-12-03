export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <span
      className="flex items-center justify-center rounded-[10px] bg-[var(--accent)] text-white"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg width={size * 0.64} height={size * 0.64} viewBox="0 0 24 24" fill="none">
        <path d="M3 12h2.2M8.6 12h2.2M14.2 12h2.2M19.8 12H22" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M6.1 8.4v7.2M10.7 5.8v12.4M15.3 7.2v9.6M19.9 9.6v4.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </span>
  )
}
