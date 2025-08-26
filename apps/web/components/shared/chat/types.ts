export interface ImageAttachment {
    base64: string
    mimeType: string
    fileName: string
    size: number
    preview?: string
  }
  
  export interface Message {
    id: string
    role: "user" | "assistant"
    content: string
    timestamp: Date
    audioUrl?: string
    isTyping?: boolean
    liked?: boolean
    disliked?: boolean
    images?: ImageAttachment[]
  }
  
  export interface Toast {
    id: string
    message: string
    type: "success" | "error" | "info"
  }
  
  export type AgentType = "ryanAgent" | "russianAgent"
  