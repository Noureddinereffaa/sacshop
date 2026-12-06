"use client";

import { useEffect } from "react";

/**
 * Route-level error boundary: keeps a crashed page from taking down the
 * whole app and gives the user a way back instead of a blank screen.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[App Error]", error);
  }, [error]);

  return (
    <main dir="rtl" className="min-h-screen flex flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-black text-gray-900">حدث خطأ غير متوقع</h1>
      <p className="text-gray-500 font-bold text-sm">
        نعتذر، حدث خطأ أثناء تحميل هذه الصفحة. يمكنك المحاولة مرة أخرى.
      </p>
      <button
        onClick={reset}
        className="bg-primary text-white px-6 py-3 rounded-xl font-black hover:bg-primary/90 transition-all"
      >
        إعادة المحاولة
      </button>
    </main>
  );
}
