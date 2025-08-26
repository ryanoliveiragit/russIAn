"use client"
import React from "react"
import { ArrowLeft, Bot } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { AgentType } from "./types"

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
  currentAgent: AgentType
  onAgentChange: (agent: AgentType) => void
}

export const ChatSidebar: React.FC<SidebarProps> = React.memo(({ isOpen, onToggle, currentAgent, onAgentChange }) => {
  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onToggle} />}

      <div
        className={`fixed left-0 top-0 h-full bg-card/95 backdrop-blur-xl border-r border-border/50 transition-all duration-300 z-50 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } w-80 lg:w-80 md:w-72 sm:w-64 shadow-2xl`}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Mastra Agents</h2>
                <p className="text-sm text-muted-foreground">Engine nativo conectado</p>
              </div>
              <button onClick={onToggle} className="p-2 hover:bg-accent rounded-lg transition-colors">
                <ArrowLeft size={18} />
              </button>
            </div>
          </div>

          <div className="flex-1 p-6 space-y-4">
            <button
              onClick={() => onAgentChange("ryanAgent")}
              className={`w-full p-4 rounded-xl text-left transition-all duration-200 ${
                currentAgent === "ryanAgent"
                  ? "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg transform scale-[1.02]"
                  : "hover:bg-primary border border-white hover:border-white hover:border"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                    currentAgent === "ryanAgent" ? "bg-white/20" : "bg-primary/10"
                  }`}
                >
                  <Bot size={22} className={currentAgent === "ryanAgent" ? "text-white" : "text-primary"} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium mb-1 text-base">Ryan Agent</div>
                  <div
                    className={`text-sm mb-2 ${currentAgent === "ryanAgent" ? "text-white/70" : "text-muted-foreground"}`}
                  >
                    Converse comigo
                  </div>
                  <div
                    className={`text-sm leading-relaxed ${currentAgent === "ryanAgent" ? "text-white/80" : "text-muted-foreground"}`}
                  >
                    Via Engine Mastra IA
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50"
                    >
                      💼 Portfolio
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50"
                    >
                      🧠 Memória
                    </Badge>
                  </div>
                </div>
              </div>
            </button>

            <button
              onClick={() => onAgentChange("russianAgent")}
              className={`w-full p-4 rounded-xl text-left transition-all duration-200 ${
                currentAgent === "russianAgent"
                  ? "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg transform scale-[1.02]"
                  : "hover:bg-accent border border-border/50 hover:border-border"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                    currentAgent === "russianAgent" ? "bg-white/20" : "bg-red-50 dark:bg-red-900/20"
                  }`}
                >
                  <span className="text-xl">🇷🇺</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium mb-1 text-base">Russian Agent</div>
                  <div
                    className={`text-sm mb-2 ${currentAgent === "russianAgent" ? "text-white/70" : "text-muted-foreground"}`}
                  >
                    Especialista em Idioma Russo
                  </div>
                  <div
                    className={`text-sm leading-relaxed ${currentAgent === "russianAgent" ? "text-white/80" : "text-muted-foreground"}`}
                  >
                    Via Engine Mastra IA
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50"
                    >
                      🎵 Áudio
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50"
                    >
                      🖼️ Imagens
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50"
                    >
                      🇷🇺 Nativo
                    </Badge>
                  </div>
                </div>
              </div>
            </button>
          </div>

          <div className="p-6 border-t border-border/50">
            <div className="text-sm text-muted-foreground">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Engine Mastra: localhost:4111</span>
              </div>
              <p className="text-muted-foreground/60">Engine nativa com memória automática</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
})

ChatSidebar.displayName = "ChatSidebar"
