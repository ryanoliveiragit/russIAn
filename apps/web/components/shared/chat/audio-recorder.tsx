"use client"

import type React from "react"
import { useState, useRef, useCallback, useEffect } from "react"
import { Mic, Square, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

// Tipagem para SpeechRecognition API
interface ISpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  maxAlternatives: number
  start(): void
  stop(): void
  abort(): void
  onstart: ((this: ISpeechRecognition, ev: Event) => unknown) | null
  onend: ((this: ISpeechRecognition, ev: Event) => unknown) | null
  onerror: ((this: ISpeechRecognition, ev: SpeechRecognitionErrorEvent) => unknown) | null
  onresult: ((this: ISpeechRecognition, ev: SpeechRecognitionEvent) => unknown) | null
}

interface SpeechRecognitionErrorEvent extends Event {
  error: 'no-speech' | 'audio-capture' | 'not-allowed' | 'network' | 'aborted' | 'bad-grammar' | 'language-not-supported' | 'service-not-allowed'
  message: string
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionResultList {
  length: number
  item(index: number): SpeechRecognitionResult
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionResult {
  length: number
  item(index: number): SpeechRecognitionAlternative
  [index: number]: SpeechRecognitionAlternative
  isFinal: boolean
}

interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

// Extender Window interface para incluir APIs de Speech Recognition
declare global {
  interface Window {
    SpeechRecognition?: new () => ISpeechRecognition
    webkitSpeechRecognition?: new () => ISpeechRecognition
  }
}

interface AudioRecorderProps {
  onTranscriptionComplete: (transcript: string) => void
  disabled?: boolean
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ 
  onTranscriptionComplete, 
  disabled = false 
}) => {
  const [isRecording, setIsRecording] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)

  const recognitionRef = useRef<ISpeechRecognition | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Verificar se o navegador suporta Web Speech API
  const isSpeechRecognitionSupported = useCallback((): boolean => {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  }, [])

  const startRecording = useCallback(async (): Promise<void> => {
    if (!isSpeechRecognitionSupported()) {
      alert("Seu navegador não suporta reconhecimento de voz. Tente usar Chrome ou Edge.")
      return
    }

    try {
      // Solicitar permissão de microfone
      await navigator.mediaDevices.getUserMedia({ audio: true })

      // Configurar Speech Recognition
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (!SpeechRecognition) {
        throw new Error("Speech Recognition não disponível")
      }

      const recognition = new SpeechRecognition()

      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = "pt-BR" // Português brasileiro
      recognition.maxAlternatives = 1

      recognitionRef.current = recognition

      recognition.onstart = (): void => {
        setIsRecording(true)
        setRecordingTime(0)

        // Timer para mostrar tempo de gravação
        timerRef.current = setInterval(() => {
          setRecordingTime((prev) => prev + 1)
        }, 1000)
      }

      recognition.onresult = (event: SpeechRecognitionEvent): void => {
        let finalTranscript = ""

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i]
          const transcript = result[0].transcript
          
          if (result.isFinal) {
            finalTranscript += transcript
          }
        }

        // Se temos uma transcrição final, processar
        if (finalTranscript.trim()) {
          setIsTranscribing(true)

          // Pequeno delay para mostrar o estado de processamento
          setTimeout(() => {
            onTranscriptionComplete(finalTranscript.trim())
            setIsTranscribing(false)
            setRecordingTime(0)
          }, 500)
        }
      }

      recognition.onerror = (event: SpeechRecognitionErrorEvent): void => {
        console.error("Erro no reconhecimento de voz:", event.error)
        setIsRecording(false)
        setIsTranscribing(false)
        setRecordingTime(0)

        if (timerRef.current) {
          clearInterval(timerRef.current)
          timerRef.current = null
        }

        let errorMessage = "Erro no reconhecimento de voz"
        switch (event.error) {
          case "no-speech":
            errorMessage = "Nenhuma fala detectada. Tente falar mais alto."
            break
          case "audio-capture":
            errorMessage = "Erro ao capturar áudio. Verifique o microfone."
            break
          case "not-allowed":
            errorMessage = "Permissão de microfone negada."
            break
          case "network":
            errorMessage = "Erro de rede durante o reconhecimento."
            break
          case "aborted":
            errorMessage = "Reconhecimento de voz foi abortado."
            break
          case "bad-grammar":
            errorMessage = "Erro de gramática no reconhecimento."
            break
          case "language-not-supported":
            errorMessage = "Idioma não suportado."
            break
          case "service-not-allowed":
            errorMessage = "Serviço não permitido."
            break
          default:
            errorMessage = `Erro desconhecido: ${event.error}`
        }
        alert(errorMessage)
      }

      recognition.onend = (): void => {
        setIsRecording(false)
        if (timerRef.current) {
          clearInterval(timerRef.current)
          timerRef.current = null
        }
      }

      recognition.start()
    } catch (error) {
      console.error("Erro ao acessar microfone:", error)
      alert("Erro ao acessar o microfone. Verifique as permissões.")
    }
  }, [isSpeechRecognitionSupported, onTranscriptionComplete])

  const stopRecording = useCallback((): void => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop()
    }
  }, [isRecording])

  // Cleanup quando o componente for desmontado
  useEffect(() => {
    return (): void => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      if (recognitionRef.current && isRecording) {
        recognitionRef.current.stop()
      }
    }
  }, [isRecording])

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (!isSpeechRecognitionSupported()) {
    return (
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Mic size={16} className="opacity-50" />
        <span>Reconhecimento de voz não suportado</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      {isTranscribing ? (
        // Estado de transcrição
        <div className="flex items-center gap-2 text-sm text-blue-600">
          <Loader2 size={16} className="animate-spin" />
          <span className="font-mono">Transcrevendo...</span>
        </div>
      ) : isRecording ? (
        // Estado de gravação
        <>
          <Button
            variant="destructive"
            size="sm"
            onClick={stopRecording}
            className="p-2 lg:p-2.5 transition-all duration-200 animate-pulse"
            title="Parar gravação"
          >
            <Square size={16} className="lg:w-5 lg:h-5" />
          </Button>
          <div className="flex items-center gap-2 text-sm text-red-600 animate-pulse">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-ping"></div>
            <span className="font-mono">{formatTime(recordingTime)}</span>
            <span className="text-xs text-muted-foreground hidden sm:inline">(falando...)</span>
          </div>
        </>
      ) : (
        // Estado inicial
        <Button
          variant="ghost"
          size="sm"
          onClick={startRecording}
          disabled={disabled}
          className="p-2 lg:p-2.5 transition-all duration-200 hover:bg-blue-50 dark:hover:bg-blue-900/20"
          title="Iniciar transcrição de voz"
        >
          <Mic size={16} className="lg:w-5 lg:h-5 text-muted-foreground hover:text-blue-500" />
        </Button>
      )}
    </div>
  )
}