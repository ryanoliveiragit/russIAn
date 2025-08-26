"use client"
import React, { useState, useRef, useEffect } from "react"

interface TypewriterProps {
  text: string
  speed?: number
  onComplete?: () => void
  className?: string
}

export const Typewriter: React.FC<TypewriterProps> = React.memo(({ text, speed = 25, onComplete, className = "" }) => {
  const [displayText, setDisplayText] = useState("")
  const [isComplete, setIsComplete] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isComplete || !text) return

    let i = 0

    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }

    intervalRef.current = setInterval(() => {
      if (i < text.length) {
        setDisplayText(text.slice(0, i + 1))
        i++
      } else {
        setIsComplete(true)
        onComplete?.()
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
          intervalRef.current = null
        }
      }
    }, speed)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [text, speed, onComplete, isComplete])

  return (
    <span className={className}>
      {displayText}
      {!isComplete && <span className="animate-pulse text-primary">|</span>}
    </span>
  )
})

Typewriter.displayName = "Typewriter"
