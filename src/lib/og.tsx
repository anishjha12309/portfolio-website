/** Shared Open Graph / Twitter card used by the image routes. */
export const ogSize = { width: 1200, height: 630 };
export const ogAlt = "Anish Kumar Jha — Full-Stack Engineer";
export const ogContentType = "image/png";

export function OgCard() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#0c0c0c",
        padding: "72px",
        fontFamily: "sans-serif",
      }}
    >
      {/* top row */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            color: "#c2f370",
            fontSize: "26px",
            letterSpacing: "3px",
          }}
        >
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "9999px",
              backgroundColor: "#c2f370",
              display: "flex",
            }}
          />
          AVAILABLE FOR WORK
        </div>
        <div
          style={{
            display: "flex",
            color: "#6b6b66",
            fontSize: "24px",
            letterSpacing: "1px",
          }}
        >
          github.com/anishjha12309
        </div>
      </div>

      {/* name + role */}
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            fontSize: "118px",
            fontWeight: 700,
            color: "#ededed",
            lineHeight: 1,
            letterSpacing: "-4px",
          }}
        >
          Anish Kumar Jha
        </div>
        <div
          style={{
            display: "flex",
            marginTop: "30px",
            fontSize: "40px",
            color: "#9a9a94",
          }}
        >
          Full-Stack Engineer / AI Engineering
        </div>
      </div>

      {/* bottom row */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
          fontSize: "26px",
          color: "#6b6b66",
          letterSpacing: "1px",
        }}
      >
        <div style={{ display: "flex" }}>
          TypeScript / Next.js / Node / PostgreSQL / AI
        </div>
        <div style={{ display: "flex", color: "#c2f370" }}>
          anishjha-dev.vercel.app
        </div>
      </div>
    </div>
  );
}
