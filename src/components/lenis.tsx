import React, { useEffect } from "react"
import Lenis from "@studio-freight/lenis"

declare global {
  interface Window {
    lenis?: Lenis
  }
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => 1 - Math.pow(2, -10 * t), // smooth exponential easing
      touchMultiplier: 2,
      syncTouch: true,
      smoothWheel: true,
    })

    window.lenis = lenis

    let frameId: number

    const raf = (time: number) => {
      lenis.raf(time)
      frameId = requestAnimationFrame(raf)
    }

    frameId = requestAnimationFrame(raf)

    // Optional: listen for scroll events (debugging / custom triggers)
    // lenis.on("scroll", ({ scroll, limit, velocity, direction }) => {
    //   console.log({ scroll, limit, velocity, direction })
    // })

    return () => {
      cancelAnimationFrame(frameId)
      lenis.destroy()
      delete window.lenis
    }
  }, [])

  return <>{children}</>
}
