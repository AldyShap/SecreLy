import { useEffect, useRef, useState } from "react"

export default function Reveal({ as: Tag = "div", className = "", children, ...props }) {
  const elementRef = useRef(null)
  const [visible, setVisible] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window))

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduceMotion || !("IntersectionObserver" in window)) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setVisible(true)
      observer.disconnect()
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" })
    if (elementRef.current) observer.observe(elementRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag ref={elementRef} className={`${className} will-reveal${visible ? " is-visible" : ""}`} {...props}>
      {children}
    </Tag>
  )
}
