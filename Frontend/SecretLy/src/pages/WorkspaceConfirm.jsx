import { useEffect, useRef } from "react"

export default function WorkspaceConfirm({ title, children, confirmLabel = "Подтвердить", onCancel, onConfirm, danger = false }) {
  const dialogRef = useRef(null)
  useEffect(() => {
    const returnFocus = document.activeElement
    dialogRef.current?.querySelector("button")?.focus()
    return () => { if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus() }
  }, [])
  function handleKeyDown(event) {
    if (event.key === "Escape") { onCancel(); return }
    if (event.key !== "Tab") return
    const buttons = dialogRef.current?.querySelectorAll("button:not(:disabled)")
    if (!buttons?.length) return
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }
  return <div className="workspace-confirm-backdrop"><section ref={dialogRef} className="workspace-confirm" role="alertdialog" aria-modal="true" aria-labelledby="workspace-confirm-title" aria-describedby="workspace-confirm-description" onKeyDown={handleKeyDown}><h2 id="workspace-confirm-title">{title}</h2><p id="workspace-confirm-description">{children}</p><div className="workspace-confirm-actions"><button className="workspace-button secondary" type="button" onClick={onCancel}>Отмена</button><button className={`workspace-button${danger ? " danger" : ""}`} type="button" onClick={onConfirm}>{confirmLabel}</button></div></section></div>
}
