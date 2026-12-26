export function OnitLogo({ darkText = true, size = 40 }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="ONIT Services Logo"
      >
        {/* Teal house silhouette matching the ONIT PDF emblem */}
        <path
          d="M32 6L6 27H14V56H50V27H58L32 6Z"
          fill="#0D9488"
        />
        <rect x="20" y="26" width="24" height="24" rx="3" fill="#FFFFFF" />
        {/* Stylized QR blocks inside the house */}
        <rect x="23" y="29" width="6" height="6" fill="#0F172A" />
        <rect x="35" y="29" width="6" height="6" fill="#0F172A" />
        <rect x="23" y="41" width="6" height="6" fill="#0F172A" />
        <rect x="31" y="31" width="2" height="2" fill="#0F172A" />
        <rect x="31" y="36" width="4" height="4" fill="#0D9488" />
        <rect x="37" y="38" width="4" height="3" fill="#0F172A" />
        <rect x="34" y="44" width="7" height="3" fill="#0F172A" />
      </svg>
      <div style={{ lineHeight: 1.1 }}>
        <div
          style={{
            fontWeight: 800,
            fontSize: "1.18rem",
            color: darkText ? "#0F172A" : "#FFFFFF",
            letterSpacing: "-0.02em",
          }}
        >
          OniT <span style={{ color: "#0D9488" }}>Services</span>
        </div>
        <div
          style={{
            fontSize: "0.7rem",
            fontWeight: 600,
            color: darkText ? "#475569" : "#94A3B8",
          }}
        >
          Everything <span style={{ color: "#0D9488" }}>OniT</span>
        </div>
      </div>
    </div>
  );
}
