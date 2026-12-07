import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { canStartApplication, runtimeMode } from './config/runtimeMode.js'
import RuntimeModeNotice from './components/RuntimeModeNotice.jsx'
import ModeSwitcher from './components/ModeSwitcher.jsx'

const root = createRoot(document.getElementById('root'))

if (canStartApplication) {
  import('./App.jsx').then(({ default: App }) => {
    root.render(
      <StrictMode>
        <>
          <App />
          <ModeSwitcher />
        </>
      </StrictMode>,
    )
  }).catch(() => {
    root.render(
      <main role="alert" style={{ padding: '24px', color: 'var(--burgundy-800, #722b38)' }}>
        Не удалось загрузить приложение. Обновите страницу или проверьте сборку Frontend.
      </main>,
    )
  })
} else {
  root.render(
    <StrictMode>
      <>
        <RuntimeModeNotice mode={runtimeMode} />
        <ModeSwitcher />
      </>
    </StrictMode>,
  )
}
