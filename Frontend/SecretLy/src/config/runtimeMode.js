const requestedMode = String(import.meta.env.VITE_SECRETLY_MODE ?? "demo")
  .trim()
  .toLowerCase()

const authenticatedRealMode = (() => {
  try { return window.localStorage.getItem("secretly-auth-mode") === "real" }
  catch { return false }
})()

export const runtimeMode = ["demo", "real"].includes(requestedMode)
  ? requestedMode === "real" || authenticatedRealMode ? "real" : "demo"
  : "invalid"

export const canStartApplication = runtimeMode === "demo" || runtimeMode === "real"

