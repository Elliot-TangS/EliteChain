import { ImageResponse } from "next/og";

export const alt = "EliteChain";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: "linear-gradient(135deg, #09090b 0%, #111827 50%, #0f172a 100%)",
          color: "white",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 20% 20%, rgba(99,102,241,0.38), transparent 30%), radial-gradient(circle at 80% 30%, rgba(139,92,246,0.28), transparent 28%), radial-gradient(circle at 45% 75%, rgba(34,211,238,0.22), transparent 30%)",
          }}
        />

        <div
          style={{
            position: "absolute",
            top: 44,
            left: 52,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 20px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.12)",
            fontSize: 28,
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 999,
              background: "#34d399",
              boxShadow: "0 0 18px rgba(52,211,153,0.7)",
            }}
          />
          <span>AI-Powered Learning Platform</span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 64px",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              maxWidth: 760,
              gap: 20,
            }}
          >
            <span
              style={{
                fontSize: 92,
                fontWeight: 800,
                lineHeight: 1.02,
                letterSpacing: -3,
              }}
            >
              Turn any PDF into an AI study guide.
            </span>
            <span
              style={{
                fontSize: 34,
                lineHeight: 1.4,
                color: "rgba(255,255,255,0.78)",
              }}
            >
              Immersive reading, smart slides, audio lessons, adaptive quizzes,
              and study games.
            </span>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            right: 58,
            bottom: 48,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          {["Immersive Text", "Slides", "Audio", "Games"].map((label) => (
            <div
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "12px 18px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.1)",
                fontSize: 20,
                color: "rgba(255,255,255,0.88)",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
