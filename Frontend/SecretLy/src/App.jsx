import { useEffect, useState } from "react"
import WinterAtmosphere from "./components/WinterAtmosphere.jsx"
import SiteHeader from "./components/SiteHeader.jsx"
import HeroSection from "./components/sections/HeroSection.jsx"
import ProductPreviewSection from "./components/sections/ProductPreviewSection.jsx"
import FeaturesSection from "./components/sections/FeaturesSection.jsx"
import HowItWorksSection from "./components/sections/HowItWorksSection.jsx"
import FinalCtaSection from "./components/sections/FinalCtaSection.jsx"
import SiteFooter from "./components/sections/SiteFooter.jsx"
import LoginPage from "./pages/LoginPage.jsx"
import RegisterPage from "./pages/RegisterPage.jsx"
import DashboardPage from "./pages/DashboardPage.jsx"
import CreateGroupPage from "./pages/CreateGroupPage.jsx"
import JoinGroupPage from "./pages/JoinGroupPage.jsx"
import GroupPage from "./pages/GroupPage.jsx"
import WishlistPage from "./pages/WishlistPage.jsx"
import DrawPage from "./pages/DrawPage.jsx"
import ProfilePage from "./pages/ProfilePage.jsx"
import AccountSettingsPage from "./pages/AccountSettingsPage.jsx"
import GroupSettingsPage from "./pages/GroupSettingsPage.jsx"
import GroupChatPage from "./pages/GroupChatPage.jsx"
import NotificationsPage from "./pages/NotificationsPage.jsx"
import MyGiftsPage from "./pages/MyGiftsPage.jsx"
import GroupRevealPage from "./pages/GroupRevealPage.jsx"
import "./App.css"
import { runtimeMode } from "./config/runtimeMode.js"
import RealWorkspacePage from "./pages/RealWorkspacePage.jsx"

export default function App() {
  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/"
  const authDashboard = new URLSearchParams(window.location.search).get("auth") === "1"
  if (runtimeMode === "invalid") return <main className="app-not-found"><span className="app-not-found-kicker">SECRETLY</span><h1>Проверьте настройки режима</h1><p>Укажите VITE_SECRETLY_MODE=real или demo. Приложение не переключилось на демо-данные автоматически.</p></main>
  if (currentPath === "/login") return <LoginPage />
  if (currentPath === "/register") return <RegisterPage />
  if (runtimeMode === "real" && (currentPath === "/" || currentPath === "/dashboard")) return <DashboardPage realMode />
  if (currentPath === "/") return <LandingPage />
  if (authDashboard && currentPath === "/dashboard") return <DashboardPage realMode />
  if (runtimeMode === "real") return <RealWorkspacePage />
  if (currentPath === "/dashboard") return <DashboardPage />
  if (currentPath === "/profile") return <ProfilePage />
  if (currentPath === "/settings") return <AccountSettingsPage />
  if (currentPath === "/notifications") return <NotificationsPage />
  if (currentPath === "/my-gifts") return <MyGiftsPage />
  if (currentPath === "/groups/new") return <CreateGroupPage />
  if (currentPath === "/groups/join") return <JoinGroupPage />
  const drawRoute = currentPath.match(/^\/groups\/([^/]+)\/draw$/)
  if (drawRoute) return <DrawPage groupId={drawRoute[1]} />
  const groupSettingsRoute = currentPath.match(/^\/groups\/([^/]+)\/settings$/)
  if (groupSettingsRoute) return <GroupSettingsPage groupId={decodeURIComponent(groupSettingsRoute[1])} />
  const groupChatRoute = currentPath.match(/^\/groups\/([^/]+)\/chat$/)
  if (groupChatRoute) return <GroupChatPage groupId={decodeURIComponent(groupChatRoute[1])} />
  const groupRevealRoute = currentPath.match(/^\/groups\/([^/]+)\/reveal$/)
  if (groupRevealRoute) return <GroupRevealPage groupId={decodeURIComponent(groupRevealRoute[1])} />
  const memberWishlistRoute = currentPath.match(/^\/groups\/([^/]+)\/members\/([^/]+)\/wishlist$/)
  if (memberWishlistRoute) return <WishlistPage groupId={memberWishlistRoute[1]} memberId={memberWishlistRoute[2]} />
  const wishlistRoute = currentPath.match(/^\/groups\/([^/]+)\/wishlist$/)
  if (wishlistRoute) return <WishlistPage groupId={wishlistRoute[1]} />
  const groupRoute = currentPath.match(/^\/groups\/([^/]+)$/)
  if (groupRoute) return <GroupPage groupId={decodeURIComponent(groupRoute[1])} />

  return <NotFoundPage />
}

function NotFoundPage() {
  return <main className="app-not-found"><a className="app-not-found-brand" href="/">secretly<span>.</span></a><span className="app-not-found-kicker">ДЕМО-ПРОСТРАНСТВО</span><h1>Этой страницы<br/><em>пока нет.</em></h1><p>Проверьте адрес или вернитесь к демонстрационному кабинету.</p><a className="app-not-found-action" href="/dashboard">Открыть demo-кабинет <span aria-hidden="true">→</span></a></main>
}

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeDemo, setActiveDemo] = useState("room")

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen)
    return () => document.body.classList.remove("menu-open")
  }, [menuOpen])

  useEffect(() => {
    const closeOnDesktop = () => {
      if (window.innerWidth > 900) setMenuOpen(false)
    }
    window.addEventListener("resize", closeOnDesktop)
    return () => window.removeEventListener("resize", closeOnDesktop)
  }, [])

  return (
    <>
      <WinterAtmosphere />
      <a className="skip-link" href="#main">Перейти к содержимому</a>
      <SiteHeader menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <main id="main">
        <HeroSection />
        <ProductPreviewSection activeDemo={activeDemo} onSelectDemo={setActiveDemo} />
        <FeaturesSection onSelectDemo={setActiveDemo} />
        <HowItWorksSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </>
  )
}
