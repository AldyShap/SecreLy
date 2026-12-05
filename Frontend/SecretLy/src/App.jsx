import { useEffect, useState } from "react"
import WinterAtmosphere from "./components/WinterAtmosphere.jsx"
import SiteHeader from "./components/SiteHeader.jsx"
import HeroSection from "./components/sections/HeroSection.jsx"
import ProductPreviewSection from "./components/sections/ProductPreviewSection.jsx"
import FeaturesSection from "./components/sections/FeaturesSection.jsx"
import HowItWorksSection from "./components/sections/HowItWorksSection.jsx"
import FinalCtaSection from "./components/sections/FinalCtaSection.jsx"
import SiteFooter from "./components/sections/SiteFooter.jsx"
import "./App.css"

export default function App() {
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
