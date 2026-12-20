// Engraved soundboard, rosette and fret spacing, drawn in the page's ink colors.
export function Guitar() {
  const outline = 'M5 150C5 34 85 -6 171 23C216 38 228 72 280 50C349 19 405 63 405 150C405 237 349 281 280 250C228 228 216 262 171 277C85 306 5 266 5 150Z'
  return <svg className="guitar" viewBox="0 0 530 366" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
    <defs>
      <pattern id="grain" width="52" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 1h52M0 4h29m4 0h19M0 6h52M0 9h45" stroke="#764626" strokeWidth=".65" opacity=".54" />
      </pattern>
      <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 0l4 4" stroke="#352212" strokeWidth="1.6" />
      </pattern>
      <linearGradient id="spruce" x1="0" x2=".4" y1="0" y2="1">
        <stop stopColor="#c89e62" /><stop offset=".35" stopColor="#f9e5b7" />
        <stop offset=".85" stopColor="#e4c28b" /><stop offset="1" stopColor="#b38657" />
      </linearGradient>
      <path id="body" d={outline} />
    </defs>
    <g transform="translate(18 92) rotate(-22 0 150)" fill="#493321" stroke="#462d1a">
      <use href="#body" y="12" fill="#7c4d2c" strokeWidth="3" />
      <use href="#body" y="12" fill="url(#hatch)" />
      <use href="#body" fill="url(#spruce)" strokeWidth="5" />
      <use href="#body" fill="url(#grain)" transform="translate(5 4) scale(.974)" strokeWidth="1.6" />
      <path d="M8 150H403" opacity=".6" />
      <g transform="translate(267 150)">
        {[76, 73, 71, 68, 62, 59, 55, 52].map((r, i) => <circle key={r} r={r}
          fill={i === 7 ? '#30251c' : 'none'} strokeWidth={i === 4 ? 9 : i % 2 + 1}
          strokeDasharray={i === 4 ? '3 2' : undefined} />)}
        {Array.from({ length: 48 }, (_, i) => <path key={i} transform={`rotate(${i * 7.5})`}
          d="M-4 63l4 -5 4 5 -4 5Z" fill="#b58b52" strokeWidth="1.2" />)}
        <circle r="50" fill="url(#hatch)" />
      </g>
      <path d="M321 119L770 129V171L321 181Q330 150 321 119Z" strokeWidth="3" />
      {Array.from({ length: 21 }, (_, i) => {
        const x = 320 + 186 * (2 ** (i / 12) - 1)
        const y = 119 + (x - 320) / 45
        return <path key={i} d={`M${x} ${y}V${300 - y}`} stroke="#eed7a7" strokeWidth="2.4" />
      })}
      <path d="M109 64H129V236H109Z" /><path d="M105 108H134V192H105Z" />
      <path d="M129 111V189" stroke="#eed7a7" strokeWidth="4" />
      {Array.from({ length: 6 }, (_, i) => <g key={i}>
        <path d={`M109 ${115 + i * 14}L770 ${132 + i * 7.2}`} strokeWidth={i * .2 + 1} />
        <path d={`M109 ${114 + i * 14}L770 ${131 + i * 7.2}`} stroke="#f2ddb0" strokeWidth=".85" />
      </g>)}
    </g>
  </svg>
}
