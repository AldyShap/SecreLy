import { useEffect, useRef } from "react"


export default function SiteHeader({ menuOpen, setMenuOpen }) {
  const menuButtonRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    window.addEventListener("keydown", closeOnEscape)
    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [menuOpen, setMenuOpen])

  return (
    <>
      <header className="site-header">
        <div className="nav-wrap shell">
          <a className="brand" href="#top" aria-label="Secretly — на главную">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 38 42" fill="none">
                <path d="M8 4.5h17.5L34 13v23.5H8a4 4 0 0 1-4-4v-24a4 4 0 0 1 4-4Z" fill="currentColor" />
                <path d="M25.5 4.5V13H34" stroke="#E9D9B7" strokeWidth="1.5" />
                <path d="M17 16.2c-2.2-2.8-6.2-.4-4.3 2.5 1.2 1.8 4.3 3.6 4.3 3.6s3.1-1.8 4.3-3.6c1.9-2.9-2.1-5.3-4.3-2.5Z" fill="#D9BD82" />
                <circle cx="17" cy="29" r="4.3" fill="#8B3442" />
                <path d="M17 25v8" stroke="#F7F5EF" strokeWidth="1.1" />
              </svg>
            </span>
            <span className="brand-word">
              {"secretly"}
              <span className="brand-dot">
                {"."}
              </span>
            </span>
          </a>
          <button ref={menuButtonRef} className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="primary-nav" aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"} onClick={() => setMenuOpen((open) => !open)}>
            <span />
            <span />
          </button>
          <nav className={menuOpen ? "primary-nav is-open" : "primary-nav"} id="primary-nav" aria-label="Основная навигация">
            <a href="#product-preview" onClick={() => setMenuOpen(false)}>
              {"Демо"}
            </a>
            <a href="#features" onClick={() => setMenuOpen(false)}>
              {"Возможности"}
            </a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
              {"Как это работает"}
            </a>
            <a href="/login" onClick={() => setMenuOpen(false)}>
              {"Войти"}
            </a>
            <a className="button button-nav" href="#product-preview" onClick={() => setMenuOpen(false)}>
              {"Посмотреть демо "}
              <span aria-hidden="true">
                {"↗"}
              </span>
            </a>
          </nav>
        </div>
      </header>
    </>
  )
}
