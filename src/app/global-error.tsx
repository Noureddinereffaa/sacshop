"use client";

import { useEffect } from "react";

/**
 * Global error boundary (renders its own <html>): the last line of defense
 * when the root layout itself throws, so the server never serves a bare
 * crash page.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Global Error]", error);
  }, [error]);

  return (
    <html lang="ar" dir="rtl">
      <body style={{ fontFamily: "sans-serif", padding: "2rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 900 }}>حدث خطأ في التطبيق</h1>
        <p style={{ color: "#6b7280", fontSize: "0.875rem", fontWeight: 700 }}>
          حدث خطأ عام. حاول تحديث الصفحة.
        </p>
        <button
          onClick={reset}
          style={{ marginTop: "1rem", padding: "0.75rem 1.5rem", borderRadius: "0.75rem", background: "#00AEEF", color: "#fff", fontWeight: 900, border: 0, cursor: "pointer" }}
        >
          إعادة المحاولة
        </button>
      </body>
    </html>
  );
}
