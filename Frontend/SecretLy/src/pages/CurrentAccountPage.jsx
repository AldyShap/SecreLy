import { useEffect, useState } from "react"
import { getCurrentUser, signOut } from "../api/auth.js"

export default function CurrentAccountPage() {
  const [user, setUser] = useState(null)
  const [message, setMessage] = useState("Проверяем сессию…")

  useEffect(() => {
    let active = true
    getCurrentUser().then((currentUser) => {
      if (active) {
        setUser(currentUser)
        setMessage("")
      }
    }).catch(() => {
      if (active) {
        setMessage("Войдите в аккаунт, чтобы продолжить.")
        window.location.replace("/login")
      }
    })
    return () => { active = false }
  }, [])

  async function handleSignOut() {
    try {
      await signOut()
      window.location.replace("/login")
    } catch (error) {
      setMessage(error.message || "Не удалось завершить сессию.")
    }
  }

  return (
    <main className="app-not-found">
      <a className="app-not-found-brand" href="/">secretly<span>.</span></a>
      <span className="app-not-found-kicker">АККАУНТ SECRETLY</span>
      <h1>{user ? `Здравствуйте, ${user.display_name}` : "Профиль аккаунта"}</h1>
      <p>{message || "Авторизация и текущий пользователь подключены. Остальные разделы появятся здесь после подключения интерфейсов к API."}</p>
      {user && <button className="app-not-found-action" type="button" onClick={handleSignOut}>Выйти из аккаунта</button>}
    </main>
  )
}
