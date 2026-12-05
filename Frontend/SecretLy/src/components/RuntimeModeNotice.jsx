export default function RuntimeModeNotice({ mode }) {
  const realModeSelected = mode === "real"

  return (
    <main
      role="alert"
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
        background: "var(--ivory-100, #f7f5ef)",
        color: "var(--charcoal, #252a27)",
        fontFamily: "var(--font-sans, Manrope, Segoe UI, Arial, sans-serif)",
      }}
    >
      <section
        style={{
          width: "min(560px, 100%)",
          padding: "32px",
          border: "1px solid var(--line, #e6e2d8)",
          borderRadius: "var(--radius-lg, 26px)",
          background: "var(--paper, #fffefa)",
          boxShadow: "var(--shadow-card, 0 16px 44px rgb(29 43 34 / 8%))",
        }}
      >
        <span style={{ color: "var(--gold-700, #96743e)", fontWeight: 800, letterSpacing: ".12em" }}>
          SECRETLY · {realModeSelected ? "REAL" : "CONFIGURATION"}
        </span>
        <h1 style={{ color: "var(--pine-950, #102f28)", fontFamily: "var(--font-display, Cormorant Garamond, Georgia, serif)" }}>
          {realModeSelected ? "Backend ещё не подключён" : "Неизвестный режим приложения"}
        </h1>
        <p>
          {realModeSelected
            ? "REAL-режим пока недоступен. Приложение остановлено, чтобы не подменять реальные данные демонстрационными."
            : "Укажите VITE_SECRETLY_MODE=demo. Приложение не будет запускаться с неизвестной настройкой режима."}
        </p>
      </section>
    </main>
  )
}
