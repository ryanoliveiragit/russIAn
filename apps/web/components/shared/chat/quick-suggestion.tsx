"use client"
import React, { useState, useEffect, useMemo } from "react"
import { Smile, Volume2, ImageIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { AgentType } from "./types"

interface QuickSuggestionsProps {
  onSelect: (suggestion: string) => void
  agentType: AgentType
  disabled: boolean
  hasMessages: boolean
}

export const QuickSuggestions: React.FC<QuickSuggestionsProps> = React.memo(
  ({ onSelect, agentType, disabled, hasMessages }) => {
    const [isExpanded, setIsExpanded] = useState(!hasMessages)
    const [isCollapsed, setIsCollapsed] = useState(hasMessages)

    const suggestions = useMemo(
      () =>
        agentType === "russianAgent"
          ? [
              { text: "como dizer 'olá' em russo", hasAudio: true, hasImage: false },
              { text: "pronúncia da palavra 'спасибо'", hasAudio: true, hasImage: false },
              { text: "números de 1 a 5 em russo", hasAudio: true, hasImage: false },
              { text: "envie uma imagem com texto russo", hasAudio: false, hasImage: true },
              { text: "como escrever 'Привет, как дела?'", hasAudio: false, hasImage: false },
              { text: "alfabeto cirílico para iniciantes", hasAudio: false, hasImage: false },
            ]
          : [
              { text: "me conte sobre seus projetos principais", hasAudio: false, hasImage: false },
              { text: "qual sua experiência profissional?", hasAudio: false, hasImage: false },
              { text: "quais tecnologias você domina?", hasAudio: false, hasImage: false },
            ],
      [agentType],
    )

    const visibleSuggestions = useMemo(
      () => (isExpanded ? suggestions : suggestions.slice(0, agentType === "russianAgent" ? 3 : 3)),
      [isExpanded, suggestions, agentType],
    )

    useEffect(() => {
      setIsCollapsed(hasMessages)
      if (!hasMessages) {
        setIsExpanded(false)
      }
    }, [hasMessages])

    if (isCollapsed && !isExpanded) {
      return (
        <div className="px-4 lg:px-6 py-2 border-t border-subtle bg-background/50">
          <div className="max-w-4xl mx-auto">
            <button
              onClick={() => setIsExpanded(true)}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-full justify-center py-2 hover:bg-accent/50 rounded-lg"
            >
              <Smile size={14} />
              <span className="hidden sm:inline">
                Ver sugestões para {agentType === "russianAgent" ? "Russian" : "Ryan"} Agent
              </span>
              <span className="sm:hidden">Ver sugestões</span>
              <Badge
                variant="secondary"
                className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
              >
                {suggestions.length}
              </Badge>
            </button>
          </div>
        </div>
      )
    }

    return (
      <div className="px-4 lg:px-6 py-3 lg:py-4 border-t border-subtle bg-background/50">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={() => (hasMessages ? setIsExpanded(false) : setIsExpanded(!isExpanded))}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Smile size={14} />
              <span className="hidden sm:inline">
                Sugestões para {agentType === "russianAgent" ? "Russian" : "Ryan"} Agent
              </span>
              <span className="sm:hidden">Sugestões</span>
              {hasMessages && (
                <span className="text-xs text-muted-foreground/60 hidden md:inline">
                  - clique para {isExpanded ? "ocultar" : "mostrar"}
                </span>
              )}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {visibleSuggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => {
                  onSelect(suggestion.text)
                  if (hasMessages) {
                    setIsExpanded(false)
                  }
                }}
                disabled={disabled}
                className="px-2 lg:px-3 py-1.5 lg:py-2 text-xs lg:text-sm bg-muted/60 hover:bg-accent border border-subtle rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 lg:gap-2"
              >
                {suggestion.hasAudio && <Volume2 size={8} className="text-green-600 lg:w-2.5 lg:h-2.5" />}
                {suggestion.hasImage && <ImageIcon size={8} className="text-blue-600 lg:w-2.5 lg:h-2.5" />}
                <span className="truncate max-w-[120px] lg:max-w-[140px]">{suggestion.text}</span>
              </button>
            ))}

            {suggestions.length > 3 && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="px-2 lg:px-3 py-1.5 lg:py-2 text-xs lg:text-sm text-muted-foreground hover:text-foreground border border-dashed border-subtle rounded-lg transition-colors"
              >
                {isExpanded ? "Menos" : `+${suggestions.length - 3}`}
              </button>
            )}
          </div>
        </div>
      </div>
    )
  },
)

QuickSuggestions.displayName = "QuickSuggestions"
