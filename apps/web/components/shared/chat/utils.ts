import type { AgentType } from "./types"

export const extractAudioUrl = (content: string): string | undefined => {
  const audioPattern = /(http:\/\/localhost:3001\/audio\/[^\s]+\.mp3)/
  const match = content.match(audioPattern)
  return match ? match[1] : undefined
}

export const cleanContentFromAudio = (content: string): string => {
  return content
    .replace(/🔊\s*\*\*Ouça a pronúncia:\*\*\s*http:\/\/localhost:3001\/audio\/[^\s]+\.mp3/g, "")
    .replace(/🔊\s*\*\*.*?:\*\*\s*http:\/\/localhost:3001\/audio\/[^\s]+\.mp3/g, "")
    .trim()
}

export const generateUserId = (): string => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const generateThreadId = (agentType: AgentType, userId: string): string => {
  return `thread_${agentType}_${userId}_${Date.now()}`
}

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 B"
  const k = 1024
  const sizes = ["B", "KB", "MB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i]
}
