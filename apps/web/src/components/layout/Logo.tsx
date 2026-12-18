export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`logo ${compact ? "logo-compact" : ""}`} aria-hidden="true">
      <svg className="logo-mark" width="38" height="38" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="7" y="14" width="40" height="38" rx="8" fill="#FCE3DC" />
        <path d="M19 28h16M19 35h16M19 42h9" stroke="#F06F55" strokeWidth="2.4" strokeLinecap="round"/>
        <path d="M40.5 13.5c0-4.7 3.8-8.5 8.5-8.5s8.5 3.8 8.5 8.5c0 3.1-1.7 5.8-4.2 7.3V24h-8.6v-3.2c-2.5-1.5-4.2-4.2-4.2-7.3Z" fill="#F2B94B"/>
        <path d="M44.7 24h8.6v2.5c0 1.2-1 2.2-2.2 2.2h-4.2c-1.2 0-2.2-1-2.2-2.2V24Z" fill="#D95D46"/>
        <path d="M49 8.5v3M43.5 13.5H41M57 13.5h-2.5M44.8 9.2l-1.8-1.8M53.2 9.2 55 7.4" stroke="#E3A832" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
      <span className="logo-wordmark">
        <span className="logo-name">IDEIA</span>
        {!compact && <span className="logo-tagline">mural colaborativo</span>}
      </span>
    </span>
  );
}
