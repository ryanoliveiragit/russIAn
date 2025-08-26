"use client"
import type React from "react"
import { useState } from "react"
import { X, BookOpen} from "lucide-react"
import { Button } from "@/components/ui/button"

interface RussianAlphabetModalProps {
  isOpen: boolean
  onClose: () => void
}

interface LetterInfo {
  cyrillic: string
  latin: string
  name: string
  pronunciation: string
  example: string
  exampleTranslation: string
}

const russianAlphabet: LetterInfo[] = [
  {
    cyrillic: "А а",
    latin: "A a", 
    name: "А (a)",
    pronunciation: "a",
    example: "мама",
    exampleTranslation: "mamã"
  },
  {
    cyrillic: "Б б",
    latin: "B b",
    name: "Бэ (be)",
    pronunciation: "b",
    example: "брат",
    exampleTranslation: "irmão"
  },
  {
    cyrillic: "В в",
    latin: "V v",
    name: "Вэ (ve)",
    pronunciation: "v",
    example: "вода",
    exampleTranslation: "água"
  },
  {
    cyrillic: "Г г",
    latin: "G g",
    name: "Гэ (gue)",
    pronunciation: "g",
    example: "город",
    exampleTranslation: "cidade"
  },
  {
    cyrillic: "Д д",
    latin: "D d",
    name: "Дэ (de)",
    pronunciation: "d",
    example: "дом",
    exampleTranslation: "casa"
  },
  {
    cyrillic: "Е е",
    latin: "E e",
    name: "Е (ie)",
    pronunciation: "ie",
    example: "если",
    exampleTranslation: "se"
  },
  {
    cyrillic: "Ё ё",
    latin: "Yo yo",
    name: "Ё (io)",
    pronunciation: "io",
    example: "ёлка",
    exampleTranslation: "pinheiro"
  },
  {
    cyrillic: "Ж ж",
    latin: "Zh zh",
    name: "Жэ (je)",
    pronunciation: "j",
    example: "жить",
    exampleTranslation: "viver"
  },
  {
    cyrillic: "З з",
    latin: "Z z",
    name: "Зэ (ze)",
    pronunciation: "z",
    example: "зима",
    exampleTranslation: "inverno"
  },
  {
    cyrillic: "И и",
    latin: "I i",
    name: "И (i)",
    pronunciation: "i",
    example: "имя",
    exampleTranslation: "nome"
  },
  {
    cyrillic: "Й й",
    latin: "Y y",
    name: "И краткое",
    pronunciation: "i breve",
    example: "мой",
    exampleTranslation: "meu"
  },
  {
    cyrillic: "К к",
    latin: "K k",
    name: "Ка (ka)",
    pronunciation: "k",
    example: "книга",
    exampleTranslation: "livro"
  },
  {
    cyrillic: "Л л",
    latin: "L l",
    name: "Эль (el)",
    pronunciation: "l",
    example: "лето",
    exampleTranslation: "verão"
  },
  {
    cyrillic: "М м",
    latin: "M m",
    name: "Эм (em)",
    pronunciation: "m",
    example: "мир",
    exampleTranslation: "mundo"
  },
  {
    cyrillic: "Н н",
    latin: "N n",
    name: "Эн (en)",
    pronunciation: "n",
    example: "ночь",
    exampleTranslation: "noite"
  },
  {
    cyrillic: "О о",
    latin: "O o",
    name: "О (o)",
    pronunciation: "o",
    example: "окно",
    exampleTranslation: "janela"
  },
  {
    cyrillic: "П п",
    latin: "P p",
    name: "Пэ (pe)",
    pronunciation: "p",
    example: "папа",
    exampleTranslation: "papai"
  },
  {
    cyrillic: "Р р",
    latin: "R r",
    name: "Эр (er)",
    pronunciation: "r",
    example: "работа",
    exampleTranslation: "trabalho"
  },
  {
    cyrillic: "С с",
    latin: "S s",
    name: "Эс (es)",
    pronunciation: "s",
    example: "семья",
    exampleTranslation: "família"
  },
  {
    cyrillic: "Т т",
    latin: "T t",
    name: "Тэ (te)",
    pronunciation: "t",
    example: "время",
    exampleTranslation: "tempo"
  },
  {
    cyrillic: "У у",
    latin: "U u",
    name: "У (u)",
    pronunciation: "u",
    example: "утро",
    exampleTranslation: "manhã"
  },
  {
    cyrillic: "Ф ф",
    latin: "F f",
    name: "Эф (ef)",
    pronunciation: "f",
    example: "фото",
    exampleTranslation: "foto"
  },
  {
    cyrillic: "Х х",
    latin: "Kh kh",
    name: "Ха (ra)",
    pronunciation: "rr",
    example: "хорошо",
    exampleTranslation: "bom"
  },
  {
    cyrillic: "Ц ц",
    latin: "Ts ts",
    name: "Цэ (tse)",
    pronunciation: "ts",
    example: "центр",
    exampleTranslation: "centro"
  },
  {
    cyrillic: "Ч ч",
    latin: "Ch ch",
    name: "Че (tche)",
    pronunciation: "tch",
    example: "час",
    exampleTranslation: "hora"
  },
  {
    cyrillic: "Ш ш",
    latin: "Sh sh",
    name: "Ша (cha)",
    pronunciation: "ch",
    example: "школа",
    exampleTranslation: "escola"
  },
  {
    cyrillic: "Щ щ",
    latin: "Shch shch",
    name: "Ща (chcha)",
    pronunciation: "chch",
    example: "щенок",
    exampleTranslation: "filhote"
  },
  {
    cyrillic: "Ъ ъ",
    latin: "-",
    name: "Твёрдый знак",
    pronunciation: "sinal duro",
    example: "объект",
    exampleTranslation: "objeto"
  },
  {
    cyrillic: "Ы ы",
    latin: "Y y",
    name: "Ы (i duro)",
    pronunciation: "i gutural",
    example: "вы",
    exampleTranslation: "vocês"
  },
  {
    cyrillic: "Ь ь",
    latin: "'",
    name: "Мягкий знак",
    pronunciation: "sinal suave",
    example: "день",
    exampleTranslation: "dia"
  },
  {
    cyrillic: "Э э",
    latin: "E e",
    name: "Э (e)",
    pronunciation: "e",
    example: "это",
    exampleTranslation: "isto"
  },
  {
    cyrillic: "Ю ю",
    latin: "Yu yu",
    name: "Ю (iu)",
    pronunciation: "iu",
    example: "юг",
    exampleTranslation: "sul"
  },
  {
    cyrillic: "Я я",
    latin: "Ya ya",
    name: "Я (ia)",
    pronunciation: "ia",
    example: "яблоко",
    exampleTranslation: "maçã"
  }
]

export const RussianAlphabetModal: React.FC<RussianAlphabetModalProps> = ({
  isOpen,
  onClose
}) => {
  const [selectedLetter, setSelectedLetter] = useState<LetterInfo | null>(null)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 -top-[350%] flex items-center justify-center p-3">
      {/* Overlay mais sutil */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal compacto */}
      <div className="relative w-full max-w-4xl max-h-[85vh] bg-background border border-border rounded-xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header compacto */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-red-50 to-red-100 dark:from-red-950/50 dark:to-red-900/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center">
              <span className="text-sm">🇷🇺</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-red-700 dark:text-red-300">Alfabeto Russo</h2>
              <p className="text-xs text-muted-foreground">33 letras • Clique para detalhes</p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X size={16} />
          </Button>
        </div>

        {/* Content compacto */}
        <div className="overflow-y-auto max-h-[calc(85vh-140px)]">
          <div className="p-4">
            {/* Grid do alfabeto mais compacto */}
            <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-11 gap-2 mb-4">
              {russianAlphabet.map((letter, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedLetter(selectedLetter?.cyrillic === letter.cyrillic ? null : letter)}
                  className={`
                    group p-2 rounded-lg border transition-all duration-200 cursor-pointer
                    hover:shadow-md hover:scale-105 active:scale-95 select-none
                    ${selectedLetter?.cyrillic === letter.cyrillic
                      ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-600 shadow-md scale-105'
                      : 'bg-muted/50 hover:bg-accent border-border/50 hover:border-primary/30'
                    }
                  `}
                >
                  <div className="text-center space-y-0.5">
                    <div className="text-lg font-bold text-foreground font-mono leading-none">
                      {letter.cyrillic}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">
                      {letter.latin}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Detalhes da letra selecionada - layout horizontal compacto */}
            {selectedLetter && (
              <div className="p-4 bg-accent/20 border border-accent/30 rounded-lg">
                <div className="flex items-center gap-4">
                  {/* Letra grande */}
                  <div className="text-center">
                    <div className="text-4xl font-bold text-foreground font-mono leading-none">
                      {selectedLetter.cyrillic}
                    </div>
                    <div className="text-lg text-muted-foreground font-mono">
                      {selectedLetter.latin}
                    </div>
                  </div>
                  
                  {/* Informações em linha */}
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                    <div>
                      <span className="font-semibold text-blue-600">Nome:</span>
                      <div className="text-muted-foreground">{selectedLetter.name}</div>
                    </div>
                    
                    <div>
                      <span className="font-semibold text-green-600">Som:</span>
                      <div className="text-muted-foreground">{selectedLetter.pronunciation}</div>
                    </div>
                    
                    <div>
                      <span className="font-semibold text-purple-600">Exemplo:</span>
                      <div className="text-muted-foreground">
                        <span className="font-mono">{selectedLetter.example}</span> = {selectedLetter.exampleTranslation}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Resumo rápido */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="text-lg font-bold text-blue-600">10</div>
                <div className="text-xs text-muted-foreground">Vogais</div>
              </div>
              <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                <div className="text-lg font-bold text-green-600">21</div>
                <div className="text-xs text-muted-foreground">Consoantes</div>
              </div>
              <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
                <div className="text-lg font-bold text-orange-600">2</div>
                <div className="text-xs text-muted-foreground">Sinais</div>
              </div>
            </div>

            {/* Dicas rápidas */}
            <div className="mt-4 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
              <h4 className="font-semibold text-purple-700 dark:text-purple-300 mb-2 text-sm">💡 Dicas rápidas:</h4>
              <div className="text-xs text-muted-foreground space-y-1">
                <div><strong>Р</strong> = R forte • <strong>И</strong> = I (parece N) • <strong>В</strong> = V (parece B)</div>
                <div><strong>У</strong> = U (parece Y) • <strong>Н</strong> = N (parece H) • <strong>Ё</strong> = sempre IO</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer compacto */}
        <div className="border-t border-border p-3 bg-muted/30">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <BookOpen size={14} />
              <span>Alfabeto russo completo</span>
            </div>
            <Button onClick={onClose} size="sm" variant="default" className="text-xs px-3 py-1">
              Fechar
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Componente do botão - mais discreto
export const RussianAlphabetButton: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsModalOpen(true)}
        className="flex items-center gap-1.5 hover:scale-105 transition-all duration-200 cursor-pointer border-red-200 dark:border-red-800 hover:border-red-300 dark:hover:border-red-700 text-xs"
        title="Ver alfabeto russo"
      >
        <BookOpen size={14} className="text-red-600 dark:text-red-400" />
        <span className="hidden md:inline">АБВ</span>
        <span>🇷🇺</span>
      </Button>

      <RussianAlphabetModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}