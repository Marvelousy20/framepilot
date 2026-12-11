import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";

export const alt = `${brand.name}. From approved script to finished documentary.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#101115",
          color: "#F4F5F8",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", fontSize: 28 }}>{brand.name}</div>
        <div style={{ display: "flex", fontSize: 68, lineHeight: 1.02, letterSpacing: "-0.04em", maxWidth: 900 }}>
          From approved script to finished documentary.
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#A5A3FF" }}>Production record for documentary teams</div>
      </div>
    ),
    { ...size },
  );
}
