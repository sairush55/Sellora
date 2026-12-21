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
          backgroundColor: "#F8FAFC",
          padding: "72px 80px",
          fontFamily: "sans-serif",
          color: "#0F172A",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <svg width="52" height="52" viewBox="0 0 40 40" fill="none">
            <rect x="2" y="2" width="36" height="36" rx="10" fill="#2563EB" />
            <path
              d="M14 27.8H24A3.9 3.9 0 0 0 24 20H18.5"
              stroke="#DBEAFE"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M26 12.2H16A3.9 3.9 0 0 0 16 20H21.5"
              stroke="#FFFFFF"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span
            style={{
              fontSize: "32px",
              fontWeight: 800,
              letterSpacing: "-0.03em",
            }}
          >
            Sellora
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
              color: "#475569",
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
            borderTop: "1px solid #E2E8F0",
            paddingTop: "28px",
            fontSize: "22px",
            color: "#475569",
          }}
        >
          <span>Free for early users</span>
          <span
            style={{
              backgroundColor: "#2563EB",
              color: "#FFFFFF",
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
