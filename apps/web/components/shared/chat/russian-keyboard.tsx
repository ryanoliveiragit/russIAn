"use client"
import type React from "react"
import { useState, useCallback } from "react"
import { Keyboard, X, RotateCcw, Space, Delete } from "lucide-react"
import { Button } from "@/components/ui/button"

interface RussianKeyboardProps {
  onKeyPress: (key: string) => void
  onBackspace: () => void
  onSpace: () => void
  onClear: () => void
  isVisible: boolean
  onToggle: () => void
}

export const RussianKeyboard: React.FC<RussianKeyboardProps> = ({
  onKeyPress,
  onBackspace,
  onSpace,
  onClear,
  isVisible,
  onToggle,
}) => {
  const [isShift, setIsShift] = useState(false)
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [showSymbols, setShowSymbols] = useState(false)

  // Layout principal russo (ЙЦУКЕН)
  const russianLayout = {
    row1: [
      { ru: "й", en: "q", shift: "Й" },
      { ru: "ц", en: "w", shift: "Ц" },
      { ru: "у", en: "e", shift: "У" },
      { ru: "к", en: "r", shift: "К" },
      { ru: "е", en: "t", shift: "Е" },
      { ru: "н", en: "y", shift: "Н" },
      { ru: "г", en: "u", shift: "Г" },
      { ru: "ш", en: "i", shift: "Ш" },
      { ru: "щ", en: "o", shift: "Щ" },
      { ru: "з", en: "p", shift: "З" },
    ],
    row2: [
      { ru: "ф", en: "a", shift: "Ф" },
      { ru: "ы", en: "s", shift: "Ы" },
      { ru: "в", en: "d", shift: "В" },
      { ru: "а", en: "f", shift: "А" },
      { ru: "п", en: "g", shift: "П" },
      { ru: "р", en: "h", shift: "Р" },
      { ru: "о", en: "j", shift: "О" },
      { ru: "л", en: "k", shift: "Л" },
      { ru: "д", en: "l", shift: "Д" },
    ],
    row3: [
      { ru: "я", en: "z", shift: "Я" },
      { ru: "ч", en: "x", shift: "Ч" },
      { ru: "с", en: "c", shift: "С" },
      { ru: "м", en: "v", shift: "М" },
      { ru: "и", en: "b", shift: "И" },
      { ru: "т", en: "n", shift: "Т" },
      { ru: "ь", en: "m", shift: "Ь" },
      { ru: "б", en: ",", shift: "Б" },
      { ru: "ю", en: ".", shift: "Ю" },
    ],
  }

  // Layout de símbolos e números
  const symbolsLayout = {
    row1: [
      { key: "1", shift: "!" },
      { key: "2", shift: "@" },
      { key: "3", shift: "#" },
      { key: "4", shift: "$" },
      { key: "5", shift: "%" },
      { key: "6", shift: "^" },
      { key: "7", shift: "&" },
      { key: "8", shift: "*" },
      { key: "9", shift: "(" },
      { key: "0", shift: ")" },
    ],
    row2: [
      { key: "-", shift: "_" },
      { key: "/", shift: "\\" },
      { key: ":", shift: ";" },
      { key: "(", shift: "[" },
      { key: ")", shift: "]" },
      { key: "₽", shift: "$" },
      { key: "&", shift: "%" },
      { key: "@", shift: "+" },
      { key: '"', shift: "=" },
    ],
    row3: [
      { key: ".", shift: ">" },
      { key: ",", shift: "<" },
      { key: "?", shift: "/" },
      { key: "!", shift: "¡" },
      { key: "'", shift: '"' },
      { key: "ё", shift: "Ё" },
      { key: "ъ", shift: "Ъ" },
      { key: "э", shift: "Э" },
      { key: "ж", shift: "Ж" },
    ],
  }

  const handleKeyPress = useCallback(
    (key: string) => {
      setActiveKey(key)
      onKeyPress(key)
      
      // Feedback tátil
      if ('vibrate' in navigator) {
        navigator.vibrate(10)
      }
      
      // Remove destaque após um tempo
      setTimeout(() => setActiveKey(null), 100)
    },
    [onKeyPress],
  )

  const handleKeyClick = useCallback(
    (key: { ru?: string; en?: string; shift?: string; key?: string }) => {
      let charToType: string
      
      if (key.key) {
        // Símbolos
        charToType = isShift ? key.shift! : key.key
      } else {
        // Letras russas
        charToType = isShift ? key.shift! : key.ru!
      }
      
      handleKeyPress(charToType)
    },
    [isShift, handleKeyPress],
  )

  const handleShiftToggle = useCallback(() => {
    setIsShift((prev) => !prev)
    if ('vibrate' in navigator) {
      navigator.vibrate(15)
    }
  }, [])

  const handleSpecialAction = useCallback((action: () => void, vibration = 12) => {
    action()
    if ('vibrate' in navigator) {
      navigator.vibrate(vibration)
    }
  }, [])

  if (!isVisible) {
    return (
      <div className="flex justify-center py-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105 cursor-pointer px-4 py-2 rounded-xl bg-muted/30 backdrop-blur-sm"
        >
          <Keyboard size={18} />
          <span className="text-sm font-medium">🇷🇺 Русская клавиатура</span>
        </Button>
      </div>
    )
  }

  return (
    <div className="border border-border/50 rounded-xl bg-background/95 backdrop-blur-sm shadow-lg p-3 space-y-3 w-full max-w-4xl mx-auto">
      {/* Header melhorado */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-sm">
            <span className="text-xs">🇷🇺</span>
          </div>
          <span className="text-sm font-medium text-foreground">Русская клавиатура (ЙЦУКЕН)</span>
          {isShift && (
            <div className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-xs font-medium flex items-center gap-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              SHIFT
            </div>
          )}
        </div>
        <button
          onClick={onToggle}
          className="p-2 rounded-full hover:bg-destructive/10 hover:text-destructive transition-all duration-200 cursor-pointer"
          title="Fechar teclado"
        >
          <X size={16} />
        </button>
      </div>

      {/* Layout do teclado */}
      <div className="space-y-2">
        {!showSymbols ? (
          // Layout principal russo
          <>
            {/* Primeira linha */}
            <div className="flex gap-1 justify-center">
              {russianLayout.row1.map((key, index) => (
                <button
                  key={index}
                  onTouchStart={() => setActiveKey(key.ru)}
                  onTouchEnd={() => setActiveKey(null)}
                  onMouseDown={() => setActiveKey(key.ru)}
                  onMouseUp={() => setActiveKey(null)}
                  onClick={() => handleKeyClick(key)}
                  className={`
                    flex-1 max-w-[36px] h-11 rounded-lg text-lg font-medium
                    transition-all duration-150 flex items-center justify-center
                    select-none touch-manipulation cursor-pointer
                    border border-border/30 shadow-sm font-mono
                    ${activeKey === key.ru 
                      ? 'bg-accent/80 scale-95 shadow-none' 
                      : 'bg-muted hover:bg-accent hover:shadow-md'
                    }
                    active:scale-95
                  `}
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                  title={`${key.ru} (${key.en})`}
                >
                  {isShift ? key.shift : key.ru}
                </button>
              ))}
            </div>

            {/* Segunda linha */}
            <div className="flex gap-1 justify-center">
              <div className="w-4"></div> {/* Espaçamento para centralizar */}
              {russianLayout.row2.map((key, index) => (
                <button
                  key={index}
                  onTouchStart={() => setActiveKey(key.ru)}
                  onTouchEnd={() => setActiveKey(null)}
                  onMouseDown={() => setActiveKey(key.ru)}
                  onMouseUp={() => setActiveKey(null)}
                  onClick={() => handleKeyClick(key)}
                  className={`
                    flex-1 max-w-[36px] h-11 rounded-lg text-lg font-medium
                    transition-all duration-150 flex items-center justify-center
                    select-none touch-manipulation cursor-pointer
                    border border-border/30 shadow-sm font-mono
                    ${activeKey === key.ru 
                      ? 'bg-accent/80 scale-95 shadow-none' 
                      : 'bg-muted hover:bg-accent hover:shadow-md'
                    }
                    active:scale-95
                  `}
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                  title={`${key.ru} (${key.en})`}
                >
                  {isShift ? key.shift : key.ru}
                </button>
              ))}
              <div className="w-4"></div> {/* Espaçamento para centralizar */}
            </div>

            {/* Terceira linha com Shift */}
            <div className="flex gap-1 justify-center">
              <button
                onClick={handleShiftToggle}
                className={`
                  w-12 h-11 rounded-lg text-base font-medium
                  transition-all duration-150 flex items-center justify-center
                  select-none touch-manipulation cursor-pointer
                  border shadow-sm active:scale-95
                  ${isShift 
                    ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-400 shadow-inner' 
                    : 'bg-muted hover:bg-accent border-border/30 hover:shadow-md'
                  }
                `}
                style={{ WebkitTapHighlightColor: 'transparent' }}
                title="Shift (maiúsculas)"
              >
                ⇧
              </button>
              
              {russianLayout.row3.map((key, index) => (
                <button
                  key={index}
                  onTouchStart={() => setActiveKey(key.ru)}
                  onTouchEnd={() => setActiveKey(null)}
                  onMouseDown={() => setActiveKey(key.ru)}
                  onMouseUp={() => setActiveKey(null)}
                  onClick={() => handleKeyClick(key)}
                  className={`
                    flex-1 max-w-[32px] h-11 rounded-lg text-lg font-medium
                    transition-all duration-150 flex items-center justify-center
                    select-none touch-manipulation cursor-pointer
                    border border-border/30 shadow-sm font-mono
                    ${activeKey === key.ru 
                      ? 'bg-accent/80 scale-95 shadow-none' 
                      : 'bg-muted hover:bg-accent hover:shadow-md'
                    }
                    active:scale-95
                  `}
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                  title={`${key.ru} (${key.en})`}
                >
                  {isShift ? key.shift : key.ru}
                </button>
              ))}
              
              <button
                onClick={() => handleSpecialAction(onBackspace)}
                className="w-12 h-11 rounded-lg bg-red-50 hover:bg-red-100 active:bg-red-200 
                          dark:bg-red-900/20 dark:hover:bg-red-900/40 dark:active:bg-red-900/60 
                          border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400
                          transition-all duration-150 flex items-center justify-center 
                          select-none touch-manipulation cursor-pointer shadow-sm hover:shadow-md active:scale-95"
                style={{ WebkitTapHighlightColor: 'transparent' }}
                title="Backspace"
              >
                <Delete size={18} />
              </button>
            </div>
          </>
        ) : (
          // Layout de símbolos
          <>
            {/* Números */}
            <div className="flex gap-1 justify-center">
              {symbolsLayout.row1.map((key, index) => (
                <button
                  key={index}
                  onClick={() => handleKeyClick(key)}
                  className="flex-1 max-w-[36px] h-11 rounded-lg text-lg font-medium
                            bg-muted hover:bg-accent border border-border/30
                            shadow-sm hover:shadow-md active:scale-95
                            transition-all duration-150 flex items-center justify-center
                            select-none touch-manipulation cursor-pointer font-mono"
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                  title={`${key.key}${key.shift ? ` (Shift: ${key.shift})` : ''}`}
                >
                  {isShift ? key.shift : key.key}
                </button>
              ))}
            </div>

            {/* Símbolos linha 2 */}
            <div className="flex gap-1 justify-center">
              {symbolsLayout.row2.map((key, index) => (
                <button
                  key={index}
                  onClick={() => handleKeyClick(key)}
                  className="flex-1 max-w-[36px] h-11 rounded-lg text-lg font-medium
                            bg-muted hover:bg-accent border border-border/30
                            shadow-sm hover:shadow-md active:scale-95
                            transition-all duration-150 flex items-center justify-center
                            select-none touch-manipulation cursor-pointer font-mono"
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                  title={`${key.key}${key.shift ? ` (Shift: ${key.shift})` : ''}`}
                >
                  {isShift ? key.shift : key.key}
                </button>
              ))}
            </div>

            {/* Símbolos linha 3 */}
            <div className="flex gap-1 justify-center">
              <button
                onClick={handleShiftToggle}
                className={`w-12 h-11 rounded-lg text-base font-medium
                          transition-all duration-150 flex items-center justify-center
                          select-none touch-manipulation cursor-pointer
                          border shadow-sm active:scale-95
                          ${isShift 
                            ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-400 shadow-inner' 
                            : 'bg-muted hover:bg-accent border-border/30 hover:shadow-md'
                          }`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
                title="Shift (maiúsculas)"
              >
                ⇧
              </button>
              
              {symbolsLayout.row3.map((key, index) => (
                <button
                  key={index}
                  onClick={() => handleKeyClick(key)}
                  className="flex-1 max-w-[32px] h-11 rounded-lg text-lg font-medium
                            bg-muted hover:bg-accent border border-border/30
                            shadow-sm hover:shadow-md active:scale-95
                            transition-all duration-150 flex items-center justify-center
                            select-none touch-manipulation cursor-pointer font-mono"
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                  title={`${key.key}${key.shift ? ` (Shift: ${key.shift})` : ''}`}
                >
                  {isShift ? key.shift : key.key}
                </button>
              ))}
              
              <button
                onClick={() => handleSpecialAction(onBackspace)}
                className="w-12 h-11 rounded-lg bg-red-50 hover:bg-red-100 active:bg-red-200 
                          dark:bg-red-900/20 dark:hover:bg-red-900/40 dark:active:bg-red-900/60 
                          border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400
                          transition-all duration-150 flex items-center justify-center 
                          select-none touch-manipulation cursor-pointer shadow-sm hover:shadow-md active:scale-95"
                style={{ WebkitTapHighlightColor: 'transparent' }}
                title="Backspace"
              >
                <Delete size={18} />
              </button>
            </div>
          </>
        )}

        {/* Linha inferior com controles melhorados */}
        <div className="flex gap-1 justify-center">
          <button
            onClick={() => setShowSymbols(!showSymbols)}
            className="w-14 h-11 rounded-lg bg-muted hover:bg-accent border border-border/30
                      transition-all duration-150 flex items-center justify-center 
                      select-none touch-manipulation cursor-pointer shadow-sm hover:shadow-md active:scale-95
                      text-sm font-medium"
            style={{ WebkitTapHighlightColor: 'transparent' }}
            title={showSymbols ? 'Voltar para letras' : 'Símbolos e números'}
          >
            {showSymbols ? 'АБВ' : '123'}
          </button>
          
          <button
            onClick={() => handleSpecialAction(() => onKeyPress(','))}
            className="w-12 h-11 rounded-lg bg-muted hover:bg-accent border border-border/30
                      text-lg font-medium transition-all duration-150 flex items-center justify-center
                      select-none touch-manipulation cursor-pointer shadow-sm hover:shadow-md active:scale-95 font-mono"
            style={{ WebkitTapHighlightColor: 'transparent' }}
            title="Vírgula"
          >
            ,
          </button>
          
          <button
            onClick={() => handleSpecialAction(onSpace)}
            className="flex-1 max-w-[180px] h-11 rounded-lg bg-muted hover:bg-accent border border-border/30
                      transition-all duration-150 flex items-center justify-center gap-2
                      select-none touch-manipulation cursor-pointer shadow-sm hover:shadow-md active:scale-95"
            style={{ WebkitTapHighlightColor: 'transparent' }}
            title="Barra de espaço"
          >
            <Space size={16} />
            <span className="text-sm font-medium">пробел</span>
          </button>
          
          <button
            onClick={() => handleSpecialAction(() => onKeyPress('.'))}
            className="w-12 h-11 rounded-lg bg-muted hover:bg-accent border border-border/30
                      text-lg font-medium transition-all duration-150 flex items-center justify-center
                      select-none touch-manipulation cursor-pointer shadow-sm hover:shadow-md active:scale-95 font-mono"
            style={{ WebkitTapHighlightColor: 'transparent' }}
            title="Ponto"
          >
            .
          </button>
          
          <button
            onClick={() => handleSpecialAction(() => onKeyPress('Enter'))}
            className="w-12 h-11 rounded-lg bg-green-50 hover:bg-green-100 active:bg-green-200 
                      dark:bg-green-900/20 dark:hover:bg-green-900/40 dark:active:bg-green-900/60 
                      border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400
                      transition-all duration-150 flex items-center justify-center
                      select-none touch-manipulation cursor-pointer shadow-sm hover:shadow-md active:scale-95"
            style={{ WebkitTapHighlightColor: 'transparent' }}
            title="Enter"
          >
            ↵
          </button>
        </div>

        {/* Linha de ações rápidas */}
        <div className="flex gap-2 justify-center pt-2 border-t border-border/30">
          <button
            onClick={() => handleSpecialAction(onClear, 20)}
            className="px-3 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 active:bg-orange-200 
                      dark:bg-orange-900/20 dark:hover:bg-orange-900/40 dark:active:bg-orange-900/60 
                      border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-400
                      transition-all duration-150 flex items-center justify-center gap-1.5
                      select-none touch-manipulation cursor-pointer shadow-sm hover:shadow-md active:scale-95
                      text-xs font-medium"
            style={{ WebkitTapHighlightColor: 'transparent' }}
            title="Limpar tudo"
          >
            <RotateCcw size={14} />
            Очистить всё
          </button>
        </div>
      </div>

      {/* Footer com dicas */}
      <div className="text-center pt-2 border-t border-border/30">
        <p className="text-xs text-muted-foreground">
          💡 <span className="font-mono bg-muted px-1 rounded">⇧</span> = maiúsculas • 
          <span className="font-mono bg-muted px-1 rounded">123</span> = símbolos • 
          <span className="font-mono bg-muted px-1 rounded">Очистить</span> = limpar tudo
        </p>
      </div>
    </div>
  )
}