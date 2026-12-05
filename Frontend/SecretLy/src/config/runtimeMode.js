const requestedMode = String(import.meta.env.VITE_SECRETLY_MODE ?? "demo")
  .trim()
  .toLowerCase()

export const runtimeMode = ["demo", "real"].includes(requestedMode)
  ? requestedMode
  : "invalid"

// REAL intentionally stays disabled until real providers and session handling exist.
export const canStartApplication = runtimeMode === "demo"

