export default function Mascot({ pose = 'stand', tip }) {
  return (
    <div className={`mascot mascot-${pose}`}>
      <svg viewBox="0 0 140 150" className="mascot-svg" aria-hidden="true">
        <ellipse cx="70" cy="138" rx="34" ry="8" fill="rgba(236,64,122,0.16)" />
        <circle cx="38" cy="42" r="16" fill="#fff" stroke="#f8bbd0" strokeWidth="3" />
        <circle cx="102" cy="42" r="16" fill="#fff" stroke="#f8bbd0" strokeWidth="3" />
        <circle cx="38" cy="42" r="7" fill="#f8bbd0" />
        <circle cx="102" cy="42" r="7" fill="#f8bbd0" />
        <ellipse cx="70" cy="86" rx="46" ry="50" fill="#fff" stroke="#f8bbd0" strokeWidth="3" />
        <path d="M28 58c10-22 74-22 84 0" fill="#ffc1e3" stroke="#f48fb1" strokeWidth="3" />
        <circle cx="54" cy="82" r="6" fill="#222" />
        <circle cx="86" cy="82" r="6" fill="#222" />
        <circle cx="56" cy="80" r="2" fill="#fff" />
        <circle cx="88" cy="80" r="2" fill="#fff" />
        <ellipse cx="70" cy="96" rx="7" ry="5" fill="#f48fb1" />
        <path d="M62 108c8 8 16 8 24 0" fill="none" stroke="#f48fb1" strokeWidth="3" strokeLinecap="round" />
        {pose === 'pot' && (
          <path d="M28 118h84c4 18-8 28-42 28S24 136 28 118z" fill="#f8a8b8" stroke="#ec407a" strokeWidth="3" />
        )}
      </svg>
      {tip && <p className="mascot-tip">{tip}</p>}
    </div>
  )
}
