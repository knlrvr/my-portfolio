"use client"

import { useEffect } from "react"
import { useTheme } from "next-themes"

// Keep in sync with --page in globals.css.
const PAGE_COLORS = { light: "#f6f6f5", dark: "#020202" }

/**
 * Keeps <meta name="theme-color"> matched to the active theme, so browser
 * toolbars follow the toggle rather than only the OS setting.
 */
export function ThemeColor() {
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (!meta) {
      meta = document.createElement("meta")
      meta.name = "theme-color"
      document.head.appendChild(meta)
    }
    meta.content = resolvedTheme === "dark" ? PAGE_COLORS.dark : PAGE_COLORS.light
  }, [resolvedTheme])

  return null
}
