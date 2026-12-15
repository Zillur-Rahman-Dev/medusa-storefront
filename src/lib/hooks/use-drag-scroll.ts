"use client"

import React, { useCallback, useEffect, useRef, useState } from "react"

const DRAG_THRESHOLD_PX = 3

/**
 * Provides glitch-free horizontal mouse-drag and touch-swipe scrolling.
 * Strictly requires left mouse button (`buttons === 1`), suppresses native
 * image/link dragstart so mouseup is never swallowed, blocks accidental link
 * clicks after any drag, and never moves on hover.
 */
export function useDragScroll(options?: { autoResumeDelayMs?: number }) {
  const autoResumeDelayMs = options?.autoResumeDelayMs ?? 2000

  const containerRef = useRef<HTMLDivElement>(null)
  const isDownRef = useRef(false)
  const startXRef = useRef(0)
  const scrollLeftRef = useRef(0)
  const hasMovedRef = useRef(false)
  const suppressClickRef = useRef(false)
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const clickResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [isDragging, setIsDragging] = useState(false)
  const [isInteracting, setIsInteracting] = useState(false)

  const scheduleAutoResume = useCallback(() => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current)
    resumeTimerRef.current = setTimeout(() => {
      setIsInteracting(false)
    }, autoResumeDelayMs)
  }, [autoResumeDelayMs])

  const stopDrag = useCallback(() => {
    const wasDown = isDownRef.current
    const didMove = hasMovedRef.current
    isDownRef.current = false
    hasMovedRef.current = false
    setIsDragging(false)

    if (wasDown) {
      scheduleAutoResume()
      if (didMove) {
        suppressClickRef.current = true
        if (clickResetTimerRef.current) clearTimeout(clickResetTimerRef.current)
        clickResetTimerRef.current = setTimeout(() => {
          suppressClickRef.current = false
        }, 180)
      }
    }
  }, [scheduleAutoResume])

  useEffect(() => {
    window.addEventListener("mouseup", stopDrag)
    window.addEventListener("blur", stopDrag)
    window.addEventListener("dragend", stopDrag)
    return () => {
      window.removeEventListener("mouseup", stopDrag)
      window.removeEventListener("blur", stopDrag)
      window.removeEventListener("dragend", stopDrag)
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current)
      if (clickResetTimerRef.current) clearTimeout(clickResetTimerRef.current)
    }
  }, [stopDrag])

  const onMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !containerRef.current) return

    const target = e.target as HTMLElement | null
    if (target?.closest("button, input, textarea, select, [role='button']")) {
      return
    }

    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current)
    if (clickResetTimerRef.current) clearTimeout(clickResetTimerRef.current)

    isDownRef.current = true
    hasMovedRef.current = false
    suppressClickRef.current = false
    startXRef.current = e.clientX
    scrollLeftRef.current = containerRef.current.scrollLeft
    setIsInteracting(true)
  }, [])

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isDownRef.current || !containerRef.current) return
      // Never move on hover if left mouse button is not actively held down
      if ((e.buttons & 1) !== 1) {
        stopDrag()
        return
      }

      const deltaX = e.clientX - startXRef.current
      if (!hasMovedRef.current && Math.abs(deltaX) > DRAG_THRESHOLD_PX) {
        hasMovedRef.current = true
        suppressClickRef.current = true
        setIsDragging(true)
      }

      if (hasMovedRef.current) {
        e.preventDefault()
        containerRef.current.scrollLeft = scrollLeftRef.current - deltaX
      }
    },
    [stopDrag]
  )

  const onDragStart = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }, [])

  const onClickCapture = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current || hasMovedRef.current) {
      e.preventDefault()
      e.stopPropagation()
      suppressClickRef.current = false
      hasMovedRef.current = false
      if (clickResetTimerRef.current) {
        clearTimeout(clickResetTimerRef.current)
        clickResetTimerRef.current = null
      }
    }
  }, [])

  const onTouchStart = useCallback(() => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current)
    setIsInteracting(true)
  }, [])

  const onTouchEnd = useCallback(() => {
    scheduleAutoResume()
  }, [scheduleAutoResume])

  return {
    containerRef,
    isDragging,
    isInteracting,
    dragHandlers: {
      onMouseDown,
      onMouseMove,
      onMouseUp: stopDrag,
      onDragStart,
      onClickCapture,
      onTouchStart,
      onTouchEnd,
    },
  }
}
