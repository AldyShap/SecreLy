import { runtimeMode, selectRuntimeMode } from "../config/runtimeMode.js"
import "./ModeSwitcher.css"

const modes = [
  { value: "demo", label: "Демо" },
  { value: "real", label: "Real" },
]

export default function ModeSwitcher() {
  return <aside className="mode-switcher" aria-label="Режим SecretLy">
    <span className="mode-switcher-label">РЕЖИМ</span>
    <div className="mode-switcher-options" role="group" aria-label="Выбрать режим">
      {modes.map((mode) => <button
        className={runtimeMode === mode.value ? "is-active" : ""}
        type="button"
        key={mode.value}
        aria-pressed={runtimeMode === mode.value}
        onClick={() => selectRuntimeMode(mode.value)}
      >{mode.label}</button>)}
    </div>
  </aside>
}
