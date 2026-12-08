import { ImageResponse } from "next/og";
import { SORTED_REGISTRY } from "@/app/components/registry";

export const alt = "Lopes UI — Design System React & Next.js";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const subtitle = `${SORTED_REGISTRY.length} componentes acessíveis com Tailwind CSS v4, Radix UI, RBAC nativo e tokens claro/escuro.`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#09090b",
          color: "#fafafa",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "14px",
              height: "14px",
              borderRadius: "9999px",
              backgroundColor: "#6366f1",
            }}
          />
          <span style={{ fontSize: "24px", fontWeight: 600 }}>Lopes UI · v1.5</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "62px",
              fontWeight: 700,
              lineHeight: 1.08,
            }}
          >
            A base para seus produtos em React e Next.js
          </div>
          <div style={{ display: "flex", fontSize: "28px", lineHeight: 1.4, color: "#a1a1aa" }}>
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #27272a",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#71717a",
          }}
        >
          <span>npx lopes-ui init</span>
          <span>React 19 · Next.js 16 · TypeScript</span>
        </div>
      </div>
    ),
    size,
  );
}
