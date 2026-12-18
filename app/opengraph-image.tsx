import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "SELLORA — Simple Billing & Stock App for Shops";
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
          backgroundColor: "#FAFAF7",
          padding: "72px 80px",
          fontFamily: "sans-serif",
          color: "#1A1A1A",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              backgroundColor: "#eab308",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 800,
              color: "#1A1A1A",
            }}
          >
            S
          </div>
          <span
            style={{
              fontSize: "28px",
              fontWeight: 800,
              letterSpacing: "-0.02em",
            }}
          >
            SELLORA
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "940px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
            }}
          >
            Simple billing and stock control for your shop.
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#5F6368",
              lineHeight: 1.4,
            }}
          >
            Create bills fast, update stock automatically on every sale, and see what to reorder next.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #ECECE6",
            paddingTop: "28px",
            fontSize: "22px",
            color: "#5F6368",
          }}
        >
          <span>Free for early users</span>
          <span
            style={{
              backgroundColor: "#eab308",
              color: "#1A1A1A",
              padding: "10px 24px",
              borderRadius: "12px",
              fontWeight: 700,
            }}
          >
            Try Demo Store
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
