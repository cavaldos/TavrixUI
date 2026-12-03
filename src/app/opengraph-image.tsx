import { ImageResponse } from "next/og";

export const alt = "TavrixUI — UI for AI agents";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: 72, background: "#0c0c0d", color: "#ededed" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26 }}>
        <div style={{ display: "flex", width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: 8, background: "#c9affd" }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z" fill="#0c0c0d" />
            <path d="M7 9h10M12 9v9" stroke="#c9affd" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        TavrixUI
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 108 }}>
        <div style={{ fontSize: 88, letterSpacing: -4 }}>UI for AI agents</div>
        <div style={{ marginTop: 22, fontSize: 30, color: "#9a9a9c" }}>Free React components for AI products.</div>
      </div>
      <div style={{ display: "flex", marginTop: "auto", fontSize: 24, color: "#c9affd" }}>268 pieces · 75 free · Copy it, own it, ship it.</div>
    </div>,
    size,
  );
}
