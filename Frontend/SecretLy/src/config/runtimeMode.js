const requestedMode = String(import.meta.env.VITE_SECRETLY_MODE ?? "demo")
  .trim()
  .toLowerCase()

const selectedMode = (() => {
  try {
    const value = window.localStorage.getItem("secretly-runtime-mode")
    return ["demo", "real"].includes(value) ? value : null
  } catch {
    return null
  }
})()

const authenticatedRealMode = (() => {
  try { return window.localStorage.getItem("secretly-auth-mode") === "real" }
  catch { return false }
})()

export const runtimeMode = selectedMode || (["demo", "real"].includes(requestedMode)
  ? requestedMode === "real" || authenticatedRealMode ? "real" : "demo"
  : "invalid")

export const canStartApplication = runtimeMode === "demo" || runtimeMode === "real"

export function selectRuntimeMode(mode) {
  if (!["demo", "real"].includes(mode)) return
  try { window.localStorage.setItem("secretly-runtime-mode", mode) }
  catch { /* The environment default remains available when storage is disabled. */ }
  window.location.reload()
}

