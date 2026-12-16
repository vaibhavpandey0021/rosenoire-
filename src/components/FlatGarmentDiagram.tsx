export function FlatGarmentDiagram() {
  return (
    <svg
      viewBox="0 0 360 300"
      className="w-full h-auto max-w-[340px] mx-auto text-[#141210]"
      role="img"
      aria-label="Illustration of a tailored garment laid flat showing width measured pit-to-pit and length measured from shoulder point to hem"
    >
      {/* Flat tabletop frame */}
      <rect
        x="12"
        y="12"
        width="336"
        height="276"
        fill="#EFE8DA"
        stroke="#D7CDBC"
        strokeWidth="1"
      />
      <rect
        x="20"
        y="20"
        width="320"
        height="260"
        fill="none"
        stroke="#D7CDBC"
        strokeWidth="0.6"
      />

      {/* Garment silhouette laid flat */}
      <path
        d="M142 50 L180 62 L218 50 L264 68 L294 152 L264 162 L242 104 L242 246 L118 246 L118 104 L96 162 L66 152 L96 68 Z"
        fill="#F7F3EB"
        stroke="#141210"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />

      {/* Collar & centre placket detail */}
      <path
        d="M142 50 Q180 76 218 50"
        fill="none"
        stroke="#141210"
        strokeWidth="1.2"
      />
      <line
        x1="180"
        y1="63"
        x2="180"
        y2="246"
        stroke="#C5B9A5"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      {/* Width dimension line (pit-to-pit) */}
      <line x1="118" y1="118" x2="242" y2="118" stroke="#9A7B4F" strokeWidth="1.5" />
      <polygon points="118,118 125,114.5 125,121.5" fill="#9A7B4F" />
      <polygon points="242,118 235,114.5 235,121.5" fill="#9A7B4F" />
      <rect x="148" y="106" width="64" height="22" fill="#F7F3EB" />
      <text
        x="180"
        y="121"
        textAnchor="middle"
        className="fill-[#9A7B4F]"
        style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.06em' }}
      >
        A · WIDTH
      </text>

      {/* Length dimension line (shoulder point to hem) */}
      <line x1="146" y1="52" x2="146" y2="246" stroke="#141210" strokeWidth="1.3" />
      <polygon points="146,52 142.5,59 149.5,59" fill="#141210" />
      <polygon points="146,246 142.5,239 149.5,239" fill="#141210" />
      <line x1="138" y1="52" x2="154" y2="52" stroke="#141210" strokeWidth="1" />
      <line x1="138" y1="246" x2="154" y2="246" stroke="#141210" strokeWidth="1" />

      <rect x="76" y="182" width="66" height="22" fill="#F7F3EB" />
      <text
        x="109"
        y="197"
        textAnchor="middle"
        className="fill-[#141210]"
        style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.06em' }}
      >
        B · LENGTH
      </text>
    </svg>
  );
}
