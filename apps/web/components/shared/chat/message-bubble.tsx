"use client"
import React, { useState, useCallback, useMemo } from "react"
import { Bot, User, Volume2, Copy, ThumbsUp, ThumbsDown, RotateCcw, ImageIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { Message, AgentType, ImageAttachment } from "./types"
import { extractAudioUrl, cleanContentFromAudio } from "./utils"
import { Typewriter } from "./typewriter"
import { ImagePreview } from "./image-preview"

interface MessageBubbleProps {
  message: Message
  agentType: AgentType
  isLatest?: boolean
  onUpdateMessage: (messageId: string, updates: Partial<Message>) => void
  onShowToast: (message: string, type: "success" | "error" | "info") => void
  onRetryLastMessage: () => void
  onImageClick: (image: ImageAttachment) => void
}

export const MessageBubble: React.FC<MessageBubbleProps> = React.memo(
  ({ message, agentType, isLatest = false, onUpdateMessage, onShowToast, onRetryLastMessage, onImageClick }) => {
    const isUser = message.role === "user"
    const audioUrl = useMemo(() => extractAudioUrl(message.content), [message.content])
    const cleanContent = useMemo(
      () => (audioUrl ? cleanContentFromAudio(message.content) : message.content),
      [message.content, audioUrl],
    )

    const [isTypingComplete, setIsTypingComplete] = useState(!isLatest || isUser)
    const [isSpeaking, setIsSpeaking] = useState(false)

    const renderFormattedText = useCallback((text: string): string => {
      return text
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>")
        .replace(/\n/g, "<br>")
    }, [])

    const handleCopy = useCallback(async (): Promise<void> => {
      try {
        await navigator.clipboard.writeText(cleanContent)
        onShowToast("Texto copiado para a área de transferência", "success")
      } catch (err) {
        onShowToast("Erro ao copiar texto", "error")
        console.error("Erro ao copiar:", err)
      }
    }, [cleanContent, onShowToast])

    const handleLike = useCallback((): void => {
      const newLiked = !message.liked
      onUpdateMessage(message.id, {
        liked: newLiked,
        disliked: newLiked ? false : message.disliked,
      })
      onShowToast("Seu feedback foi registrado", "success")
    }, [message.liked, message.disliked, message.id, onUpdateMessage, onShowToast])

    const handleDislike = useCallback((): void => {
      const newDisliked = !message.disliked
      onUpdateMessage(message.id, {
        disliked: newDisliked,
        liked: newDisliked ? false : message.liked,
      })
      onShowToast("Seu feedback foi registrado", "success")
    }, [message.disliked, message.liked, message.id, onUpdateMessage, onShowToast])

    const handleSpeak = useCallback((): void => {
      if ("speechSynthesis" in window) {
        if (isSpeaking) {
          speechSynthesis.cancel()
          setIsSpeaking(false)
        } else {
          const utterance = new SpeechSynthesisUtterance(cleanContent)

          const voices = speechSynthesis.getVoices()

          const selectedVoice =
            voices.find(
              (voice) =>
                voice.lang.includes("pt-BR") &&
                (voice.name.toLowerCase().includes("female") ||
                  voice.name.toLowerCase().includes("feminina") ||
                  voice.name.toLowerCase().includes("woman") ||
                  voice.name.toLowerCase().includes("mulher")),
            ) ||
            voices.find(
              (voice) =>
                voice.lang.includes("pt") &&
                (voice.name.toLowerCase().includes("female") ||
                  voice.name.toLowerCase().includes("feminina") ||
                  voice.name.toLowerCase().includes("woman") ||
                  voice.name.toLowerCase().includes("mulher")),
            ) ||
            voices.find((voice) => voice.lang.includes("pt-BR")) ||
            voices.find((voice) => voice.lang.includes("pt")) ||
            voices.find(
              (voice) =>
                voice.name.toLowerCase().includes("samantha") ||
                voice.name.toLowerCase().includes("amelie") ||
                voice.name.toLowerCase().includes("anna") ||
                voice.name.toLowerCase().includes("karen") ||
                voice.name.toLowerCase().includes("monica"),
            )

          if (selectedVoice) {
            utterance.voice = selectedVoice
            console.log("🎤 Voz selecionada:", selectedVoice.name, selectedVoice.lang)
          }

          utterance.rate = 0.85
          utterance.pitch = 1.15
          utterance.volume = 0.9

          utterance.onstart = () => setIsSpeaking(true)
          utterance.onend = () => setIsSpeaking(false)
          utterance.onerror = () => setIsSpeaking(false)

          speechSynthesis.speak(utterance)
        }
      }
    }, [cleanContent, isSpeaking])

    const handleRetry = useCallback((): void => {
      if (!isUser) {
        onRetryLastMessage()
      }
    }, [isUser, onRetryLastMessage])

    const handleTypewriterComplete = useCallback(() => {
      setIsTypingComplete(true)
    }, [])

    return (
      <div
        className={`flex gap-3 lg:gap-4 ${isUser ? "justify-end" : "justify-start"} animate-in slide-in-from-bottom-3 duration-500 ${
          message.images && message.images.length > 0 ? "mb-6" : ""
        }`}
      >
        {!isUser && (
          <div
            className={`w-8 h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center shrink-0 shadow-md ${
              agentType === "russianAgent"
                ? "bg-gradient-to-br from-red-500 to-red-600"
                : "bg-gradient-to-br from-primary to-primary/90"
            }`}
          >
            {agentType === "russianAgent" ? (
              <span className="text-sm lg:text-base">🇷🇺</span>
            ) : (
              <Bot size={12} className="text-primary-foreground lg:w-4 lg:h-4" />
            )}
          </div>
        )}

        <div className={`max-w-[85%] lg:max-w-[75%] ${isUser ? "order-first" : ""}`}>
          {!isUser && (
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs lg:text-sm font-medium text-muted-foreground">
                {agentType === "russianAgent" ? "Russian Agent" : "Ryan Agent"}
              </span>
              <Badge
                variant="secondary"
                className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50"
              >
                <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 bg-green-500 rounded-full animate-pulse mr-1"></div>
                Mastra
              </Badge>
              {audioUrl && (
                <Badge
                  variant="secondary"
                  className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50"
                >
                  <Volume2 size={8} className="lg:w-2.5 lg:h-2.5 mr-1" />
                  Áudio Disponível
                </Badge>
              )}
              {message.images && message.images.length > 0 && (
                <Badge
                  variant="secondary"
                  className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50"
                >
                  <ImageIcon size={8} className="lg:w-2.5 lg:h-2.5 mr-1" />
                  {message.images.length} Imagem{message.images.length > 1 ? "s" : ""}
                </Badge>
              )}
            </div>
          )}

          {/* 🖼️ MOSTRAR IMAGENS SE HOUVER */}
          {message.images && message.images.length > 0 && (
            <div className="mb-3 space-y-3">
              {message.images.map((image, index) => (
                <div key={index} className="flex justify-center">
                  <ImagePreview
                    image={image}
                    size="medium"
                    showRemove={false}
                    fullWidth={true}
                    onClick={() => onImageClick(image)}
                  />
                </div>
              ))}
            </div>
          )}

          <div
            className={`px-3 lg:px-4 py-2.5 lg:py-3 rounded-2xl shadow-sm border-subtle ${
              isUser ? "bg-primary text-primary-foreground ml-auto" : "bg-muted/60 text-foreground border"
            }`}
          >
            {isLatest && !isUser && !isTypingComplete ? (
              <Typewriter
                text={cleanContent}
                speed={20}
                onComplete={handleTypewriterComplete}
                className="text-sm lg:text-base leading-relaxed"
              />
            ) : (
              <div
                className="text-sm lg:text-base leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: renderFormattedText(cleanContent),
                }}
              />
            )}
          </div>

          {!isUser && audioUrl && isTypingComplete && (
            <div className="mt-3 lg:mt-4 p-3 lg:p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 lg:gap-3 min-w-0">
                  <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shrink-0 shadow-md">
                    <Volume2 size={12} className="text-white lg:w-3.5 lg:h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs lg:text-sm font-semibold text-green-700 dark:text-green-400">
                      🎵 Pronúncia Russa
                    </div>
                    <div className="text-xs text-green-600 dark:text-green-500 hidden sm:block">
                      Clique para ouvir a pronúncia nativa
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 lg:gap-3 shrink-0">
                  <div className="md:flex items-center gap-1 hidden sm:flex">
                    <div className="w-1 h-2 lg:h-3 bg-green-400 rounded-full animate-pulse"></div>
                    <div
                      className="w-1 h-1.5 lg:h-2 bg-green-300 rounded-full animate-pulse"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-1 h-3 lg:h-4 bg-green-500 rounded-full animate-pulse"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                    <div
                      className="w-1 h-1.5 lg:h-2 bg-green-300 rounded-full animate-pulse"
                      style={{ animationDelay: "0.3s" }}
                    ></div>
                    <div
                      className="w-1 h-2 lg:h-3 bg-green-400 rounded-full animate-pulse"
                      style={{ animationDelay: "0.4s" }}
                    ></div>
                  </div>
                  <audio
                    controls
                    className="h-6 lg:h-8 max-w-[140px] lg:max-w-[200px] rounded-lg"
                    style={{
                      filter: "sepia(0) saturate(0) hue-rotate(90deg) brightness(1.2) contrast(1.1)",
                    }}
                  >
                    <source src={audioUrl} type="audio/mpeg" />
                    Seu navegador não suporta áudio.
                  </audio>
                </div>
              </div>
            </div>
          )}

          <div className={`text-xs lg:text-sm text-muted-foreground/60 mt-2 ${isUser ? "text-right" : ""}`}>
            <div className="flex items-center gap-1 mb-2">
              <span>
                {message.timestamp.toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            <div className="flex items-center gap-0.5 bg-background/80 dark:bg-muted/30 rounded-lg p-1 w-fit backdrop-blur-sm border border-border/30">
              <button
                onClick={handleCopy}
                className="p-2 hover:bg-accent/50 rounded transition-all duration-200 group"
                title="Copiar mensagem"
              >
                <Copy size={13} className="text-muted-foreground/60 group-hover:text-foreground transition-colors" />
              </button>

              <div className="w-px h-4 bg-border/40"></div>

              <button
                onClick={handleLike}
                className="p-2 hover:bg-accent/50 rounded transition-all duration-200 group"
                title="Gostei da resposta"
              >
                <ThumbsUp
                  size={13}
                  className={`transition-all duration-200 ${
                    message.liked
                      ? "text-green-600 fill-green-600/20"
                      : "text-muted-foreground/60 group-hover:text-foreground"
                  }`}
                />
              </button>

              <button
                onClick={handleDislike}
                className="p-2 hover:bg-accent/50 rounded transition-all duration-200 group"
                title="Não gostei da resposta"
              >
                <ThumbsDown
                  size={13}
                  className={`transition-all duration-200 ${
                    message.disliked
                      ? "text-red-600 fill-red-600/20"
                      : "text-muted-foreground/60 group-hover:text-foreground"
                  }`}
                />
              </button>

              <div className="w-px h-4 bg-border/40"></div>

              <button
                onClick={handleSpeak}
                className="p-2 hover:bg-accent/50 rounded transition-all duration-200 group flex items-center gap-1"
                title={isSpeaking ? "Parar leitura" : "Ler em voz alta"}
              >
                <Volume2
                  size={13}
                  className={`transition-all duration-200 ${
                    isSpeaking ? "text-blue-600 animate-pulse" : "text-muted-foreground/60 group-hover:text-foreground"
                  }`}
                />
                {isSpeaking && (
                  <div className="flex gap-0.5 ml-1">
                    <div
                      className="w-0.5 h-2 bg-blue-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    ></div>
                    <div
                      className="w-0.5 h-3 bg-blue-500 rounded-full animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    ></div>
                    <div
                      className="w-0.5 h-2 bg-blue-500 rounded-full animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    ></div>
                  </div>
                )}
              </button>

              {!isUser && (
                <>
                  <div className="w-px h-4 bg-border/40"></div>
                  <button
                    onClick={handleRetry}
                    className="p-2 hover:bg-accent/50 rounded transition-all duration-200 group"
                    title="Regenerar resposta"
                  >
                    <RotateCcw
                      size={13}
                      className="text-muted-foreground/60 group-hover:text-foreground transition-colors"
                    />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {isUser && (
          <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center shrink-0 shadow-md">
            <User size={12} className="text-white lg:w-4 lg:h-4" />
          </div>
        )}
      </div>
    )
  },
)

MessageBubble.displayName = "MessageBubble"
