
export default function SiteFooter() {
  return (
    <>
      <footer className="site-footer">
        <div className="footer-main shell">
          <a className="brand brand-footer" href="#top" aria-label="Secretly — наверх">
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
          <p>
            {"Тайный Санта, который"}
            <br />
            {"собирает вас ближе."}
          </p>
          <nav className="footer-links" aria-label="Навигация в подвале">
            <a href="#product-preview">
              {"Демо"}
            </a>
            <a href="#features">
              {"Возможности"}
            </a>
            <a href="#how-it-works">
              {"Как это работает"}
            </a>
            <a href="#top">
              {"Наверх ↑"}
            </a>
          </nav>
        </div>
        <div className="footer-bottom shell">
          <span>
            {"© 2026 Secretly · Демонстрационный прототип"}
          </span>
          <span>
            {"Собрано с теплом и каплей тайны "}
            <i aria-hidden="true">
              {"✦"}
            </i>
          </span>
        </div>
      </footer>
    </>
  )
}
