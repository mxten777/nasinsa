import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const storageKey = 'jeongyu-scroll-positions'

function currentEntry() {
  return JSON.stringify([
    window.history.state?.key || 'default',
    window.location.pathname,
    window.location.search,
    window.location.hash,
  ])
}

function loadPositions() {
  try {
    const saved = window.sessionStorage.getItem(storageKey)
    if (!saved) return new Map()
    const entries = JSON.parse(saved)
    if (!Array.isArray(entries) || !entries.every(([key, value]) =>
      typeof key === 'string' && Number.isFinite(value?.left) && Number.isFinite(value?.top))) {
      throw new TypeError('Invalid saved scroll positions')
    }
    return new Map(entries)
  } catch (error) {
    console.warn('Unable to load saved scroll positions:', error)
    return new Map()
  }
}

export default function ScrollManager() {
  const { key, pathname, search, hash } = useLocation()
  const navigationType = useNavigationType()
  const entry = JSON.stringify([key, pathname, search, hash])
  const activeEntry = useRef(entry)
  const firstEntry = useRef(entry)
  const navigated = useRef(false)
  const [positions] = useState(loadPositions)
  const [initialLoadType] = useState(() => performance.getEntriesByType('navigation')[0]?.type)

  // Register before the router's history listener so POP captures the page being left.
  useLayoutEffect(() => {
    let frame
    const savePosition = () => {
      positions.set(activeEntry.current, { left: window.scrollX, top: window.scrollY })
    }
    const saveSession = () => {
      savePosition()
      try {
        window.sessionStorage.setItem(storageKey, JSON.stringify([...positions]))
      } catch (error) {
        console.warn('Unable to save scroll positions:', error)
      }
    }
    const handlePopState = () => {
      savePosition()
      const destination = currentEntry()
      activeEntry.current = destination
      cancelAnimationFrame(frame)
      // Rapid history changes can coalesce router renders; restore the final entry as well.
      frame = requestAnimationFrame(() => {
        if (currentEntry() !== destination) return
        const saved = positions.get(destination)
        if (saved) window.scrollTo({ ...saved, behavior: 'instant' })
        else if (window.location.hash) document.querySelector(':target')?.scrollIntoView()
      })
    }
    window.addEventListener('scroll', savePosition, { passive: true })
    window.addEventListener('click', savePosition, true)
    window.addEventListener('popstate', handlePopState, true)
    window.addEventListener('pagehide', saveSession)
    return () => {
      window.removeEventListener('scroll', savePosition)
      window.removeEventListener('click', savePosition, true)
      window.removeEventListener('popstate', handlePopState, true)
      window.removeEventListener('pagehide', saveSession)
      cancelAnimationFrame(frame)
    }
  }, [positions])

  useEffect(() => {
    const previous = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => { window.history.scrollRestoration = previous }
  }, [])

  useLayoutEffect(() => {
    if (entry !== currentEntry()) return
    activeEntry.current = entry
    if (entry !== firstEntry.current) navigated.current = true
    let observer
    const skipStored = !navigated.current && initialLoadType === 'navigate'
    const saved = skipStored ? undefined : positions.get(entry)
    if (navigationType === 'POP' && saved) {
      const restore = () => {
        window.scrollTo({ ...saved, behavior: 'instant' })
        return document.documentElement.scrollHeight - window.innerHeight >= saved.top
      }
      if (!restore()) {
        observer = new ResizeObserver(() => {
          if (restore()) observer.disconnect()
        })
        observer.observe(document.documentElement)
      }
    } else if (hash) {
      const scrollToAnchor = () => {
        const target = document.querySelector(':target')
        if (!target) return false
        target.scrollIntoView()
        return true
      }
      if (!scrollToAnchor()) {
        observer = new MutationObserver(() => {
          if (scrollToAnchor()) observer.disconnect()
        })
        observer.observe(document.body, { childList: true, subtree: true })
      }
    } else if (navigationType !== 'POP') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
    if (observer) {
      const cancel = () => observer.disconnect()
      window.addEventListener('wheel', cancel, { once: true, passive: true })
      window.addEventListener('touchstart', cancel, { once: true, passive: true })
      window.addEventListener('keydown', cancel, { once: true })
      window.addEventListener('pointerdown', cancel, { once: true })
      return () => {
        observer.disconnect()
        window.removeEventListener('wheel', cancel)
        window.removeEventListener('touchstart', cancel)
        window.removeEventListener('keydown', cancel)
        window.removeEventListener('pointerdown', cancel)
      }
    }
  }, [entry, hash, initialLoadType, navigationType, positions])

  return null
}
