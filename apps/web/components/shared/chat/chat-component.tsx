"use client"
import type React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
import { Send, Loader2, ArrowLeft, Bot, Menu, Plus, Keyboard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import axios from "axios"

import type { Message, Toast, AgentType, ImageAttachment } from "./types"
import { generateUserId, generateThreadId } from "./utils"
import { ToastComponent } from "./toast"
import { ImagePreview } from "./image-preview"
import { ImageUpload } from "./image-upload"
import { ChatSidebar } from "./sidebar"
import { MessageBubble } from "./message-bubble"
import { ImageModal } from "./image-modal"
import { AudioRecorder } from "./audio-recorder"
import { RussianKeyboard } from "./russian-keyboard"
import { QuickSuggestions } from "./quick-suggestion"
import { RussianAlphabetButton } from "./alfabet"

const ChatComponent: React.FC = () => {
  const [currentView, setCurrentView] = useState<"welcome" | "chat">("welcome")
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState<string>("")
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [agentType, setAgentType] = useState<AgentType>("ryanAgent")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<"checking" | "connected" | "error">("checking")
  const [toasts, setToasts] = useState<Toast[]>([])
  const [pendingImages, setPendingImages] = useState<ImageAttachment[]>([])
  const [selectedImage, setSelectedImage] = useState<ImageAttachment | null>(null)
  const [isImageModalOpen, setIsImageModalOpen] = useState(false)
  const [isRussianKeyboardVisible, setIsRussianKeyboardVisible] = useState(false)

  const [userId] = useState(() => generateUserId())
  const [threadId, setThreadId] = useState<string>("")

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const inputValueRef = useRef<string>("")

  useEffect(() => {
    inputValueRef.current = input
  }, [input])

  const showToast = useCallback((message: string, type: "success" | "error" | "info"): void => {
    const newToast: Toast = {
      id: Date.now().toString(),
      message,
      type,
    }
    setToasts((prev) => [...prev, newToast])
  }, [])

  const removeToast = useCallback((id: string): void => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const updateMessage = useCallback((messageId: string, updates: Partial<Message>): void => {
    setMessages((prev) => prev.map((msg) => (msg.id === messageId ? { ...msg, ...updates } : msg)))
  }, [])

  const handleImagesSelected = useCallback(
    (images: ImageAttachment[]): void => {
      setPendingImages((prev) => [...prev, ...images])
      showToast(
        `${images.length} imagem${images.length > 1 ? "s" : ""} adicionada${images.length > 1 ? "s" : ""}`,
        "success",
      )
    },
    [showToast],
  )

  const removePendingImage = useCallback((index: number): void => {
    setPendingImages((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const handleImageClick = useCallback((image: ImageAttachment): void => {
    setSelectedImage(image)
    setIsImageModalOpen(true)
  }, [])

  const closeImageModal = useCallback((): void => {
    setIsImageModalOpen(false)
    setSelectedImage(null)
  }, [])

  const handleTranscriptionComplete = useCallback(
    (transcript: string): void => {
      // Adicionar o texto transcrito ao input
      setInput(transcript)
      showToast("Transcrição concluída! Clique em enviar.", "success")

      // Focar no textarea para o usuário poder editar se necessário
      if (textareaRef.current) {
        textareaRef.current.focus()
      }
    },
    [showToast],
  )

  const sendMessage = useCallback(
    async (messageText?: string): Promise<void> => {
      const textToSend = messageText || inputValueRef.current.trim()
      const hasImages = pendingImages.length > 0

      if (!textToSend && !hasImages) return
      if (isLoading || connectionStatus !== "connected") return

      if (!userId || !threadId) {
        const newThreadId = generateThreadId(agentType, userId)
        setThreadId(newThreadId)
        showToast(`IDs reconfigurados - UserID: ${userId}, ThreadID: ${newThreadId}`, "info")

        setTimeout(() => {
          sendMessage(textToSend)
        }, 100)
        return
      }

      const userMessage: Message = {
        id: Date.now().toString(),
        role: "user",
        content: textToSend || "📸 Imagem enviada",
        timestamp: new Date(),
        images: hasImages ? [...pendingImages] : undefined,
      }

      setMessages((prev) => [...prev, userMessage])
      setInput("")
      setPendingImages([])
      setIsLoading(true)
      setCurrentView("chat")

      try {
        const currentMessages = messages
          .filter((msg) => msg.content.trim() !== "")
          .map((msg) => ({
            role: msg.role,
            content: msg.content,
          }))

        let newMessage: unknown

        if (hasImages && pendingImages.length > 0) {
          newMessage = {
            role: "user",
            content: [
              ...(textToSend ? [{ type: "text", text: textToSend }] : []),
              ...pendingImages.map((img) => ({
                type: "image",
                image: img.base64,
                mimeType: img.mimeType,
              })),
            ],
          }
        } else {
          newMessage = { role: "user", content: textToSend }
        }

        const allMessages = [...currentMessages, newMessage]

        const requestBody = {
          messages: allMessages,
          resourceId: userId,
          threadId: threadId,
          maxSteps: 5,
          temperature: 0.7,
          memoryOptions: {
            lastMessages: 10,
            semanticRecall: {
              topK: 5,
              messageRange: 3,
            },
          },
        }

        const apiResponse = await axios.post(`http://localhost:4111/api/agents/${agentType}/generate`, requestBody, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          timeout: 90000,
        })

        let content = ""

        if (apiResponse.data.text) {
          content = apiResponse.data.text
        } else if (apiResponse.data.content) {
          content = apiResponse.data.content
        } else if (apiResponse.data.response) {
          content = apiResponse.data.response
        } else if (apiResponse.data.message) {
          content = apiResponse.data.message
        } else if (typeof apiResponse.data === "string") {
          content = apiResponse.data
        } else {
          content = "Resposta recebida em formato inesperado. Verifique o console para detalhes."
        }

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content,
          timestamp: new Date(),
          isTyping: true,
        }

        setMessages((prev) => [...prev, assistantMessage])
      } catch (error) {
        console.error("❌ Erro na chamada Engine Mastra:", error)

        let errorMessage = "Erro desconhecido"

        if (axios.isAxiosError(error)) {
          errorMessage = error.response?.data?.message || error.response?.data?.error || error.message
        }

        const assistantErrorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: `❌ **Erro na conexão com Engine Mastra:**\n\n${errorMessage}`,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, assistantErrorMessage])
      } finally {
        setIsLoading(false)
      }
    },
    [isLoading, agentType, userId, threadId, connectionStatus, messages, showToast, pendingImages],
  )

  const retryLastMessage = useCallback((): void => {
    const lastUserMessage = messages
      .slice()
      .reverse()
      .find((msg) => msg.role === "user")

    if (lastUserMessage) {
      if (lastUserMessage.images && lastUserMessage.images.length > 0) {
        setPendingImages(lastUserMessage.images)
      }

      sendMessage(lastUserMessage.content === "📸 Imagem enviada" ? "" : lastUserMessage.content)
    } else {
      showToast("Nenhuma pergunta anterior encontrada", "error")
    }
  }, [messages, sendMessage, showToast])

  const scrollToBottom = useCallback((): void => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      })
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToBottom()
    }, 100)
    return () => clearTimeout(timer)
  }, [messages, scrollToBottom])

  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = "auto"
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + "px"
    }
  }, [input])

  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>): void => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        sendMessage()
      }
    },
    [sendMessage],
  )

  const handleAgentChange = useCallback(
    (agent: AgentType): void => {
      setAgentType(agent)
      setSidebarOpen(false)
      setMessages([])
      setPendingImages([])
      if (currentView === "chat") {
        setCurrentView("welcome")
      }
    },
    [currentView],
  )

  const handleHomeAgentSelect = useCallback((agent: AgentType): void => {
    setAgentType(agent)
    setMessages([])
    setPendingImages([])
  }, [])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>): void => {
    const newValue = e.target.value
    setInput(newValue)
    inputValueRef.current = newValue
  }, [])

  const handleRussianKeyPress = useCallback(
    (key: string) => {
      if (key === "Enter") {
        sendMessage()
        return
      }
      setInput((prev) => prev + key)
    },
    [sendMessage],
  )

  const handleRussianBackspace = useCallback(() => {
    setInput((prev) => prev.slice(0, -1))
  }, [])

  const handleRussianSpace = useCallback(() => {
    setInput((prev) => prev + " ")
  }, [])

  const handleRussianClear = useCallback(() => {
    setInput("")
  }, [])

  const toggleRussianKeyboard = useCallback(() => {
    setIsRussianKeyboardVisible((prev) => !prev)
  }, [])

  useEffect(() => {
    const checkEngineConnection = async (): Promise<void> => {
      try {
        const healthResponse = await axios.get("http://localhost:4111/health", {
          headers: { Accept: "application/json" },
          timeout: 5000,
        })

        if (healthResponse.status === 200) {
          console.log("✅ Engine Mastra conectado")
          setConnectionStatus("connected")
        } else {
          throw new Error("Engine não encontrado")
        }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) {
        setConnectionStatus("error")
        console.error("❌ Erro: Engine Mastra não está rodando. Execute: mastra dev")
      }
    }

    checkEngineConnection()
  }, [])

  useEffect(() => {
    if (currentView === "chat" && userId && !threadId) {
      const newThreadId = generateThreadId(agentType, userId)
      setThreadId(newThreadId)
    }
  }, [currentView, agentType, userId, threadId])

  useEffect(() => {
    if (agentType && userId) {
      const newThreadId = generateThreadId(agentType, userId)
      setThreadId(newThreadId)
    }
  }, [agentType, userId])

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* SIDEBAR */}
      <ChatSidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        currentAgent={agentType}
        onAgentChange={handleAgentChange}
      />

      {/* CONTEÚDO PRINCIPAL */}
      <div className="flex-1 flex flex-col h-screen relative">
        {/* TOASTS */}
        <div className="absolute top-4 right-4 z-50 space-y-2 pointer-events-none">
          {toasts.map((toast) => (
            <div key={toast.id} className="pointer-events-auto">
              <ToastComponent toast={toast} onRemove={removeToast} />
            </div>
          ))}
        </div>

        {/* HEADER DO CHAT */}
        {currentView === "chat" && (
          <div className="flex-shrink-0 px-4 lg:px-6 py-4 border-b border-subtle bg-background/95 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 lg:gap-4 min-w-0 flex-1">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 hover:bg-accent rounded-lg transition-colors lg:hidden"
                >
                  <Menu size={18} />
                </button>

                <button
                  onClick={() => setCurrentView("welcome")}
                  className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent/50 rounded-lg transition-colors"
                >
                  <ArrowLeft size={16} />
                  <span className="hidden md:inline">Início</span>
                </button>

                <div className="flex items-center gap-2 lg:gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center ${
                      agentType === "russianAgent"
                        ? "bg-gradient-to-br from-red-500 to-red-600"
                        : "bg-gradient-to-br from-primary to-primary/90"
                    }`}
                  >
                    {agentType === "russianAgent" ? (
                      <span className="text-sm lg:text-base">🇷🇺</span>
                    ) : (
                      <Bot size={14} className="text-primary-foreground lg:w-4 lg:h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-sm lg:text-base font-semibold truncate">
                      {agentType === "russianAgent" ? "Russian Agent" : "Ryan Agent"}
                    </h1>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full animate-pulse ${
                          connectionStatus === "connected"
                            ? "bg-green-500"
                            : connectionStatus === "error"
                              ? "bg-red-500"
                              : "bg-yellow-500"
                        }`}
                      ></div>
                      <p className="text-xs lg:text-sm text-muted-foreground">
                        {connectionStatus === "connected"
                          ? "Engine Mastra"
                          : connectionStatus === "error"
                            ? "Desconectado"
                            : "Conectando..."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex  items-center gap-1 lg:gap-2 shrink-0">


                {messages.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="hidden sm:flex bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                  >
                    <span className="hidden md:inline">Thread: </span>
                    {threadId.slice(-8)}
                  </Badge>
                )}

                <Button
                  variant="secondary"
                  className="ml-3 cursor-pointer"
                  onClick={() => {
                    setMessages([])
                    setPendingImages([])
                    const newThreadId = generateThreadId(agentType, userId)
                    setThreadId(newThreadId)
                  }}
                >
                  <Plus size={16} className="mr-1" />
                  <span className="hidden sm:inline">Novo chat</span>
                  <span className="sm:hidden">Novo</span>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* CONTEÚDO */}
        <div className="flex-1 overflow-hidden relative min-h-0">
          {currentView === "welcome" ? (
            // TELA DE BOAS-VINDAS
            <div className="h-full overflow-y-auto">
              <div className="min-h-full flex items-center justify-center p-4 sm:p-6 lg:p-8">
                <div className="max-w-4xl w-full text-center">
                  {/* Header Section */}
                  <div className="mb-12 lg:mb-16">
                    <div className="mb-8">
                      <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extralight mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                        Ryan Oliveira
                      </h1>
                      <p className="text-lg sm:text-xl lg:text-2xl text-muted-foreground/80 font-light">
                        Portfólio Interativo
                      </p>
                    </div>

                    <Badge
                      variant="secondary"
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                        connectionStatus === "connected"
                          ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-400 dark:border-green-800"
                          : connectionStatus === "error"
                            ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800"
                            : "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/30 dark:text-yellow-400 dark:border-yellow-800"
                      }`}
                    >
                      <div
                        className={`w-2 h-2 rounded-full ${
                          connectionStatus === "connected"
                            ? "bg-green-500 animate-pulse"
                            : connectionStatus === "error"
                              ? "bg-red-500"
                              : "bg-yellow-500 animate-pulse"
                        }`}
                      ></div>
                      {connectionStatus === "connected"
                        ? "Engine Mastra Online"
                        : connectionStatus === "error"
                          ? "Engine Offline"
                          : "Conectando..."}
                    </Badge>
                  </div>

                  {/* Agent Selection */}
                  {connectionStatus === "connected" && (
                    <div className="mb-12">
                      <p className="text-muted-foreground/70 mb-8 text-base sm:text-lg font-light">
                        Escolha como gostaria de interagir
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-3xl mx-auto">
                        {/* Ryan Agent Card */}
                        <button
                          onClick={() => handleHomeAgentSelect("ryanAgent")}
                          className={`group relative p-6 sm:p-8 rounded-2xl border transition-all duration-300 text-left ${
                            agentType === "ryanAgent"
                              ? "border-white  bg-accent/30  shadow-lg scale-[1.02]"
                              : "border-border/50 hover:border-white hover:bg-accent/30 hover:shadow-md hover:scale-[1.01]"
                          }`}
                        >
                          <div className="flex items-center gap-4 mb-4">
                            <div
                              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center transition-all duration-300 ${
                                agentType === "ryanAgent"
                                  ? "bg-white text-primary shadow-md"
                                  : "bg-muted group-hover:bg-white"
                              }`}
                            >
                              <Bot
                                size={20}
                                className={`sm:w-6 sm:h-6 ${
                                  agentType === "ryanAgent"
                                    ? "text-black"
                                    : "text-muted-foreground group-hover:text-primary"
                                }`}
                              />
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg sm:text-xl">Ryan Agent</h3>
                              <p className="text-sm text-muted-foreground">Converse sobre minha trajetória</p>
                            </div>
                          </div>

                          <p className="text-sm sm:text-base text-muted-foreground/80 mb-4 leading-relaxed">
                            Pergunte sobre projetos, experiências, habilidades e carreira profissional
                          </p>

                          <div className="flex flex-wrap gap-2">
                            <Badge
                              variant="secondary"
                              className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs"
                            >
                              💼 Portfolio
                            </Badge>
                            <Badge
                              variant="secondary"
                              className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs"
                            >
                              🧠 Memória
                            </Badge>
                          </div>

                          {agentType === "ryanAgent" && (
                            <div className="absolute top-4 right-4 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                          )}
                        </button>

                        {/* Russian Agent Card */}
                        <button
                          onClick={() => handleHomeAgentSelect("russianAgent")}
                          className={`group relative p-6 sm:p-8 rounded-2xl border transition-all duration-300 text-left ${
                            agentType === "russianAgent"
                              ? "border-red-300 bg-red-50/50 dark:bg-red-950/20 shadow-lg scale-[1.02]"
                              : "border-border/50 hover:border-red-500 hover:bg-red-50/30 dark:hover:bg-red-500/10 hover:shadow-md hover:scale-[1.01]"
                          }`}
                        >
                          <div className="flex items-center gap-4 mb-4">
                            <div
                              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center transition-all duration-300 ${
                                agentType === "russianAgent"
                                  ? "bg-red-500 shadow-md"
                                  : "bg-muted group-hover:bg-red-100 dark:group-hover:bg-red-900/20"
                              }`}
                            >
                              <span className="text-xl sm:text-2xl">🇷🇺</span>
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg sm:text-xl">Russian Agent</h3>
                              <p className="text-sm text-muted-foreground">Aprenda russo com imagens</p>
                            </div>
                          </div>

                          <p className="text-sm sm:text-base text-muted-foreground/80 mb-4 leading-relaxed">
                            Professor nativo que analisa imagens com texto russo + áudio automático
                          </p>

                          <div className="flex flex-wrap gap-2">
                            <Badge
                              variant="secondary"
                              className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs"
                            >
                              🎤 Transcrição
                            </Badge>
                            <Badge
                              variant="secondary"
                              className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 text-xs"
                            >
                              🖼️ Imagens
                            </Badge>
                            <Badge
                              variant="secondary"
                              className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs"
                            >
                              🇷🇺 Nativo
                            </Badge>
                          </div>

                          {agentType === "russianAgent" && (
                            <div className="absolute top-4 right-4 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Error State */}
                  {connectionStatus === "error" && (
                    <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl p-6 sm:p-8 max-w-2xl mx-auto mb-8">
                      <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 mb-3">
                        Engine Mastra Offline
                      </h3>
                      <p className="text-red-600 dark:text-red-300 mb-4">Execute o comando para iniciar o servidor:</p>
                      <code className="block bg-black text-green-400 p-3 rounded-lg font-mono text-sm">mastra dev</code>
                    </div>
                  )}

                  {/* Footer Status */}
                  <div className="text-center">
                    <p className="text-xs sm:text-sm text-muted-foreground/60">
                      {connectionStatus === "connected"
                        ? `Engine Mastra • ${agentType === "russianAgent" ? "Russo com transcrição + imagens" : "Portfolio interativo"}`
                        : connectionStatus === "error"
                          ? "Aguardando conexão com o servidor"
                          : "Estabelecendo conexão..."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // ÁREA DE MENSAGENS
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto h-[100%] w-full">
              <div className="max-w-4xl mx-auto px-4 lg:px-6 py-4 lg:py-6 space-y-4 lg:space-y-6 ">
                {messages.length === 0 && (
                  <div className="text-center py-8 lg:py-12">
                    <div
                      className={`w-12 h-12 lg:w-16 lg:h-16 rounded-full mx-auto mb-3 lg:mb-4 flex items-center justify-center ${
                        agentType === "russianAgent"
                          ? "bg-gradient-to-br from-red-500 to-red-600"
                          : "bg-gradient-to-br from-primary to-primary/90"
                      }`}
                    >
                      {agentType === "russianAgent" ? (
                        <span className="text-xl lg:text-2xl">🇷🇺</span>
                      ) : (
                        <Bot size={18} className="text-primary-foreground lg:w-6 lg:h-6" />
                      )}
                    </div>
                    <h3 className="text-base lg:text-lg font-medium mb-2">
                      {agentType === "russianAgent" ? "Russian Agent" : "Ryan Agent"}
                    </h3>
                    <p className="text-sm lg:text-base text-muted-foreground px-4">
                      {connectionStatus === "connected"
                        ? agentType === "russianAgent"
                          ? "🚀 Conectado ao engine nativo do Mastra\n🖼️ Envie imagens com texto russo + 🎵 Áudio automático + 🧠 Memória semântica\n📋 Cole imagens com Ctrl+V\n🎤 Transcrição de voz para texto\n📚 Consulte o alfabeto russo"
                          : "🚀 Pronto para conversar sobre mim!\n💼 Pergunte sobre projetos, experiências, habilidades ou qualquer coisa"
                        : "⚠️ Aguardando conexão com Engine Mastra..."}
                    </p>
                  </div>
                )}

                {messages.map((message, index) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    agentType={agentType}
                    isLatest={index === messages.length - 1}
                    onUpdateMessage={updateMessage}
                    onShowToast={showToast}
                    onRetryLastMessage={retryLastMessage}
                    onImageClick={handleImageClick}
                  />
                ))}

                {isLoading && (
                  <div className="flex gap-3 lg:gap-4 animate-in slide-in-from-bottom-3 duration-500">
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
                    <div className="flex-1">
                      <div className="text-xs lg:text-sm font-medium text-muted-foreground mb-2">
                        {agentType === "russianAgent" ? "Russian Agent" : "Ryan Agent"}
                      </div>
                      <div className="flex items-center gap-2 lg:gap-3">
                        <Loader2 size={14} className="animate-spin text-white lg:w-4 lg:h-4" />
                        <span className="text-sm lg:text-base text-muted-foreground">
                          <span className="hidden sm:inline">
                            {pendingImages.length > 0 ? "Analisando imagens..." : "Processando via Engine Mastra..."}
                          </span>
                          <span className="sm:hidden">Processando...</span>
                        </span>
                        <div className="flex gap-1">
                          {[0, 1, 2].map((i) => (
                            <div
                              key={i}
                              className="w-1.5 h-1.5 lg:w-2 lg:h-2 bg-white rounded-full animate-bounce"
                              style={{ animationDelay: `${i * 150}ms` }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} className="h-1" />
              </div>
            </div>
          )}
        </div>

        {/* SUGESTÕES RÁPIDAS */}
        {currentView === "chat" && connectionStatus === "connected" && (
          <div className="flex-shrink-0">
            <QuickSuggestions
              onSelect={setInput}
              agentType={agentType}
              disabled={isLoading}
              hasMessages={messages.length > 0}
            />
          </div>
        )}

        {/* PREVIEW DE IMAGENS PENDENTES */}
        {pendingImages.length > 0 && (
          <div className="flex-shrink-0 px-4 lg:px-6 py-2 border-t border-subtle bg-background/50">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm text-muted-foreground">
                  {pendingImages.length} imagem{pendingImages.length > 1 ? "s" : ""} selecionada
                  {pendingImages.length > 1 ? "s" : ""}
                </span>
                <button
                  onClick={() => setPendingImages([])}
                  className="text-xs text-red-600 hover:text-red-700 transition-colors"
                >
                  Limpar todas
                </button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {pendingImages.map((image, index) => (
                  <ImagePreview
                    key={index}
                    image={image}
                    size="small"
                    showRemove={true}
                    onRemove={() => removePendingImage(index)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TECLADO RUSSO */}
        {agentType === "russianAgent" && (
          <div className="flex-shrink-0 px-4 lg:px-6 py-2">
            <div className="max-w-4xl mx-auto">
              <RussianKeyboard
                onKeyPress={handleRussianKeyPress}
                onBackspace={handleRussianBackspace}
                onSpace={handleRussianSpace}
                onClear={handleRussianClear}
                isVisible={isRussianKeyboardVisible}
                onToggle={toggleRussianKeyboard}
              />
            </div>
          </div>
        )}

        {/* ÁREA DE INPUT */}
        <div className="flex-shrink-0 p-3 sm:p-4 lg:p-6 border-t border-subtle bg-background/95 backdrop-blur-sm">
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <div className="flex items-end gap-2 sm:gap-3 lg:gap-4 bg-gradient-to-r from-muted/30 to-muted/20 border border-subtle rounded-2xl lg:rounded-3xl p-2 sm:p-3 lg:p-4 shadow-lg focus-within:border-primary/50 focus-within:bg-background/80 transition-all duration-200 focus-within:shadow-xl">
                <button className="p-2 lg:p-2.5 text-muted-foreground hover:text-foreground hover:bg-accent/50 rounded-xl transition-colors shrink-0 group hidden sm:block">
                  <Plus size={16} className="lg:w-5 lg:h-5 group-hover:rotate-90 transition-transform duration-200" />
                </button>

                <div className="flex-1 relative min-w-0">
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyPress}
                    placeholder={
                      connectionStatus !== "connected"
                        ? "Aguardando conexão..."
                        : agentType === "russianAgent"
                          ? pendingImages.length > 0
                            ? "Descreva o que gostaria de saber sobre as imagens..."
                            : "Pergunte algo em russo, cole uma imagem (Ctrl+V) ou use transcrição de voz..."
                          : "Pergunte sobre minha carreira, projetos, experiências..."
                    }
                    className="w-full bg-transparent resize-none outline-none text-sm lg:text-base placeholder-muted-foreground/70 leading-relaxed py-2 min-h-[40px] max-h-[120px]"
                    rows={1}
                    disabled={isLoading || connectionStatus !== "connected"}
                  />
                  {input.trim() && (
                    <div className="absolute bottom-0 right-0 text-xs text-muted-foreground/50 hidden sm:block">
                      {input.length}/1000
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                  {/* BOTÃO DE UPLOAD DE IMAGEM (apenas para Russian Agent) */}
                  {agentType === "russianAgent" && (
                    <ImageUpload
                      onImagesSelected={handleImagesSelected}
                      disabled={isLoading || connectionStatus !== "connected"}
                      maxImages={5}
                      maxSizeMB={10}
                    />
                  )}

                  {agentType === "russianAgent" && (
                    <AudioRecorder
                      onTranscriptionComplete={handleTranscriptionComplete}
                      disabled={isLoading || connectionStatus !== "connected"}
                    />
                  )}

                  {/* BOTÃO DO ALFABETO RUSSO NO INPUT */}
                  {agentType === "russianAgent" && <RussianAlphabetButton />}

                  {agentType === "russianAgent" && (
                    <button
                      onClick={toggleRussianKeyboard}
                      className={`p-2 lg:p-2.5 rounded-xl lg:rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 ${
                        isRussianKeyboardVisible
                          ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                          : "bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground"
                      }`}
                      title={isRussianKeyboardVisible ? "Ocultar teclado russo" : "Mostrar teclado russo"}
                    >
                      <Keyboard size={16} className="lg:w-5 lg:h-5" />
                    </button>
                  )}

                  <button
                    onClick={() => sendMessage()}
                    disabled={
                      (!input.trim() && pendingImages.length === 0) || isLoading || connectionStatus !== "connected"
                    }
                    className={`p-2.5 sm:p-3 lg:p-3.5 rounded-xl lg:rounded-2xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 ${
                      (!input.trim() && pendingImages.length === 0) || isLoading || connectionStatus !== "connected"
                        ? "bg-muted text-muted-foreground cursor-not-allowed opacity-50"
                        : "bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground"
                    }`}
                  >
                    {isLoading ? (
                      <Loader2 size={16} className="lg:w-5 lg:h-5 animate-spin text-white" />
                    ) : (
                      <Send size={16} className="lg:w-5 lg:h-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="text-center mt-2 sm:mt-3">
                <p className="text-xs lg:text-sm text-muted-foreground/60 px-2 sm:px-4">
                  {connectionStatus === "connected" ? (
                    <span className="flex flex-wrap items-center justify-center gap-1 lg:gap-2 text-center">
                      <span className="flex items-center gap-1">
                        <span>🚀 Engine nativo</span>
                      </span>
                      <span className="hidden sm:inline">•</span>
                      <span className="flex items-center gap-1">
                        <span>🧠 Memória automática</span>
                      </span>
                      {agentType === "russianAgent" && (
                        <>
                          <span className="hidden md:inline">•</span>
                          <span className="flex items-center gap-1">
                            <span>🎤 Transcrição de voz</span>
                          </span>
                          <span className="hidden md:inline">•</span>
                          <span className="flex items-center gap-1">
                            <span>📚 Alfabeto russo</span>
                          </span>
                        </>
                      )}
                    </span>
                  ) : connectionStatus === "error" ? (
                    '❌ Execute "mastra dev" para conectar ao engine nativo'
                  ) : (
                    "🔄 Estabelecendo conexão..."
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ImageModal image={selectedImage} isOpen={isImageModalOpen} onClose={closeImageModal} />
    </div>
  )
}

export default ChatComponent