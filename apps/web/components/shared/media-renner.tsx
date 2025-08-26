"use client"
import type React from "react"
import { type JSX, useState, useRef, useEffect } from "react"
import { Play, Pause, Volume2, ExternalLink, Loader2, Download, SkipBack, SkipForward } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"

// 🎥 TIPOS PARA MÍDIA (incluindo áudio)
interface MediaInfo {
  type: "loom" | "youtube" | "vimeo" | "image" | "link" | "audio"
  id: string
  url: string
  title?: string
  thumbnail?: string
}

interface MediaRendererProps {
  content: string
  className?: string
}

// 📝 UTILITÁRIOS PARA PROCESSAMENTO DE MARKDOWN
class MarkdownUtils {
  static processMarkdown(text: string): JSX.Element[] {
    const elements: JSX.Element[] = []
    const lines = text.split('\n')
    
    lines.forEach((line, lineIndex) => {
      if (line.trim() === '') {
        elements.push(<br key={`br-${lineIndex}`} />)
        return
      }

      const processedLine = this.processInlineFormatting(line, lineIndex)
      elements.push(
        <div key={`line-${lineIndex}`} className="mb-2 last:mb-0">
          {processedLine}
        </div>
      )
    })

    return elements
  }

  static processInlineFormatting(text: string, lineIndex: number): JSX.Element[] {
    const elements: JSX.Element[] = []
    const currentText = text
    let elementIndex = 0

    const patterns = [
      {
        regex: /\[([^\]]+)\](?:\(([^)]+)\))?/g,
        process: (match: RegExpMatchArray) => {
          const linkText = match[1]
          const linkUrl = match[2] || match[1]
          
          return (
            <a
              key={`link-${lineIndex}-${elementIndex++}`}
              href={this.ensureHttps(linkUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 underline underline-offset-2"
            >
              {linkText}
            </a>
          )
        }
      },
      {
        regex: /\*\*([^*]+)\*\*/g,
        process: (match: RegExpMatchArray) => (
          <strong key={`bold-${lineIndex}-${elementIndex++}`} className="font-semibold">
            {match[1]}
          </strong>
        )
      },
      {
        regex: /\*([^*]+)\*/g,
        process: (match: RegExpMatchArray) => (
          <em key={`italic-${lineIndex}-${elementIndex++}`} className="italic">
            {match[1]}
          </em>
        )
      },
      {
        regex: /`([^`]+)`/g,
        process: (match: RegExpMatchArray) => (
          <code key={`code-${lineIndex}-${elementIndex++}`} className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">
            {match[1]}
          </code>
        )
      }
    ]

    const matches: Array<{
      start: number
      end: number
      element: JSX.Element
    }> = []

    patterns.forEach(pattern => {
      let match
      while ((match = pattern.regex.exec(currentText)) !== null) {
        matches.push({
          start: match.index,
          end: match.index + match[0].length,
          element: pattern.process(match)
        })
      }
    })

    matches.sort((a, b) => a.start - b.start)

    let lastEnd = 0
    matches.forEach((match, index) => {
      if (match.start > lastEnd) {
        const textBefore = currentText.slice(lastEnd, match.start)
        if (textBefore) {
          elements.push(
            <span key={`text-${lineIndex}-${index}-before`}>
              {textBefore}
            </span>
          )
        }
      }

      elements.push(match.element)
      lastEnd = match.end
    })

    if (lastEnd < currentText.length) {
      const textAfter = currentText.slice(lastEnd)
      if (textAfter) {
        elements.push(
          <span key={`text-${lineIndex}-after`}>
            {textAfter}
          </span>
        )
      }
    }

    if (elements.length === 0) {
      elements.push(
        <span key={`text-${lineIndex}-original`}>
          {currentText}
        </span>
      )
    }

    return elements
  }

  static ensureHttps(url: string): string {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url
    }
    if (url.includes('@') && !url.includes('/')) {
      return `mailto:${url}`
    }
    return `https://${url}`
  }
}

// 🔍 UTILITÁRIOS DE DETECÇÃO DE MÍDIA OTIMIZADOS
class MediaUtils {
  static extractLoomId(url: string): string | null {
    const patterns = [/(?:loom\.com\/share\/)([a-f0-9]{32})/i, /(?:loom\.com\/embed\/)([a-f0-9]{32})/i]

    for (const pattern of patterns) {
      const match = url.match(pattern)
      if (match) return match[1]
    }
    return null
  }

  static extractYouTubeId(url: string): string | null {
    const patterns = [
      /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
      /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
      /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    ]

    for (const pattern of patterns) {
      const match = url.match(pattern)
      if (match) return match[1]
    }
    return null
  }

  static extractVimeoId(url: string): string | null {
    const pattern = /(?:vimeo\.com\/)([0-9]+)/
    const match = url.match(pattern)
    return match ? match[1] : null
  }

  static isImageUrl(url: string): boolean {
    const imageExtensions = /\.(jpg|jpeg|png|gif|webp|svg|bmp)$/i
    if (imageExtensions.test(url)) return true

    if (url.includes("/_next/image?url=")) return true

    const imagePatterns = [
      /\/api\/.*\.(jpg|jpeg|png|gif|webp|svg|bmp)/i,
      /\?.*format=(jpg|jpeg|png|gif|webp|svg|bmp)/i,
      /\/images?\//i,
      /\/assets?\//i,
    ]

    return imagePatterns.some((pattern) => pattern.test(url))
  }

  // 🎵 DETECÇÃO DE ÁUDIO OTIMIZADA PARA SERVIDOR SEPARADO
  static isAudioUrl(url: string): boolean {
    // Extensões de áudio comuns
    const audioExtensions = /\.(mp3|wav|ogg|m4a|aac|flac|wma|opus)$/i
    if (audioExtensions.test(url)) return true

    // Padrões específicos - incluindo o novo servidor de áudio
    const audioPatterns = [
      /\/tts\/.*\.(mp3|wav|ogg|m4a|aac|flac)/i,                    // URLs do Mastra
      /http:\/\/localhost:3001\/audio\/.*\.(mp3|wav|ogg|m4a|aac)/i, // Servidor de áudio separado
      /\/audio\/.*\.(mp3|wav|ogg|m4a|aac|flac)/i,                  // URLs locais de áudio
      /\/api\/.*audio.*\.(mp3|wav|ogg|m4a|aac)/i,                  // APIs de áudio
      /\/sounds?\//i,                                               // Pasta de sons
      /audio\?/i,                                                   // Query strings de áudio
      /tts\?/i,                                                     // Query strings TTS
    ]

    const isAudio = audioPatterns.some((pattern) => pattern.test(url))
    
    if (isAudio) {
      console.log('🎵 Áudio detectado pelo MediaUtils:', url)
    }
    
    return isAudio
  }

  static isValidUrl(text: string): boolean {
    try {
      new URL(text)
      return true
    } catch {
      // Para URLs locais como /tts/arquivo.mp3 ou /audio/arquivo.mp3
      return text.startsWith('/') && text.includes('.')
    }
  }

  // 🎯 PARSER DE MÍDIA OTIMIZADO PARA SERVIDOR DE ÁUDIO
  static parseMediaContent(content: string): MediaInfo[] {
    // Regex mais abrangente para capturar URLs locais e completas, incluindo localhost:3001
    const urlRegex = /(https?:\/\/[^\s\)\,\.\!]+|\/[^\s\)\,\.\!\?]+\.[a-zA-Z0-9]+)/g
    const urls = content.match(urlRegex) || []
    const mediaItems: MediaInfo[] = []

    console.log('🔍 URLs encontradas no conteúdo:', urls)

    for (const url of urls) {
      console.log('📝 Processando URL:', url)

      // Áudio (verificar primeiro - prioridade para servidor separado)
      if (this.isAudioUrl(url)) {
        // Se já é URL completa do servidor de áudio, usa como está
        // Se não, mantém a URL original (já deve ter sido convertida pelo processAudioInResponse)
        const finalUrl = url.startsWith('http') ? url : `http://localhost:4111${url}`
        
        console.log('🎵 Áudio detectado no parseMediaContent:', url, '→', finalUrl)
        
        mediaItems.push({
          type: "audio",
          id: url,
          url: finalUrl,
          title: this.extractAudioTitle(url),
        })
        continue
      }

      // Loom
      const loomId = this.extractLoomId(url)
      if (loomId) {
        mediaItems.push({
          type: "loom",
          id: loomId,
          url,
          thumbnail: `https://cdn.loom.com/sessions/thumbnails/${loomId}-with-play.gif`,
        })
        continue
      }

      // YouTube
      const youtubeId = this.extractYouTubeId(url)
      if (youtubeId) {
        mediaItems.push({
          type: "youtube",
          id: youtubeId,
          url,
          thumbnail: `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`,
        })
        continue
      }

      // Vimeo
      const vimeoId = this.extractVimeoId(url)
      if (vimeoId) {
        mediaItems.push({
          type: "vimeo",
          id: vimeoId,
          url,
        })
        continue
      }

      // Imagem
      if (this.isImageUrl(url)) {
        mediaItems.push({
          type: "image",
          id: url,
          url,
          title: this.extractImageTitle(url),
        })
        continue
      }

      // Link genérico
      if (this.isValidUrl(url) && !content.includes(`[`) && !content.includes(`](${url})`)) {
        mediaItems.push({
          type: "link",
          id: url,
          url,
          title: this.extractDomain(url),
        })
      }
    }

    console.log('📊 Mídia encontrada pelo MediaUtils:', mediaItems)
    return mediaItems
  }

  static extractDomain(url: string): string {
    try {
      return new URL(url).hostname.replace("www.", "")
    } catch {
      return url
    }
  }

  static extractImageTitle(url: string): string {
    try {
      if (url.includes("/_next/image?url=")) {
        const urlParam = new URLSearchParams(url.split("?")[1]).get("url")
        if (urlParam) {
          const fileName = decodeURIComponent(urlParam).split("/").pop()?.split(".")[0]
          return fileName || "Imagem"
        }
      }

      const fileName = url.split("/").pop()?.split(".")[0]
      return fileName || "Imagem"
    } catch {
      return "Imagem"
    }
  }

  // 🎵 EXTRAÇÃO DE TÍTULO DE ÁUDIO MELHORADA
  static extractAudioTitle(url: string): string {
    try {
      const fileName = url.split("/").pop()?.split(".")[0]
      
      if (fileName?.startsWith('tts-')) {
        return "Pronúncia em Áudio"
      }
      
      if (fileName?.includes('tts')) {
        return "Text-to-Speech"
      }
      
      if (url.includes('localhost:3001')) {
        return "Áudio - Servidor Local"
      }
      
      return fileName || "Áudio"
    } catch {
      return "Áudio"
    }
  }
}

// 🎵 COMPONENTE EMBED DE ÁUDIO OTIMIZADO
const AudioEmbed: React.FC<{ url: string; title?: string }> = ({ url, title }) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [volume, setVolume] = useState(1)
  const audioRef = useRef<HTMLAudioElement>(null)

  // Log para debug
  useEffect(() => {
    console.log('🎵 AudioEmbed iniciado com URL:', url)
  }, [url])

  const formatTime = (time: number): string => {
    if (!isFinite(time)) return "0:00"
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const togglePlayPause = async () => {
    if (audioRef.current) {
      try {
        if (isPlaying) {
          audioRef.current.pause()
        } else {
          await audioRef.current.play()
        }
        setIsPlaying(!isPlaying)
      } catch (error) {
        console.error('Erro ao reproduzir áudio:', error)
        setHasError(true)
      }
    }
  }

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime)
    }
  }

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration)
      setIsLoaded(true)
      console.log('🎵 Áudio carregado com sucesso:', title, 'Duração:', audioRef.current.duration)
    }
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current && duration > 0) {
      const rect = e.currentTarget.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const width = rect.width
      const newTime = (clickX / width) * duration
      audioRef.current.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  const handleError = (e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
    console.error('❌ Erro no áudio:', e)
    console.error('❌ URL que falhou:', url)
    setHasError(true)
    setIsLoaded(false)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    if (audioRef.current) {
      audioRef.current.volume = newVolume
    }
  }

  const skipTime = (seconds: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, Math.min(duration, currentTime + seconds))
    }
  }

  const downloadAudio = () => {
    const link = document.createElement('a')
    link.href = url
    link.download = title || 'audio.mp3'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (hasError) {
    return (
      <div className="border border-red-200 dark:border-red-800 rounded-lg p-4 bg-red-50 dark:bg-red-950/20">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
            <Volume2 size={24} className="text-red-600 dark:text-red-400" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-red-900 dark:text-red-100">Erro ao carregar áudio</p>
            <p className="text-sm text-red-600 dark:text-red-400 break-all">URL: {url}</p>
            <p className="text-xs text-red-500 dark:text-red-500 mt-1">
              Verifique se o servidor de áudio está rodando em localhost:3001
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => window.open(url, "_blank")}>
            <ExternalLink size={16} className="mr-2" />
            Tentar abrir
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="border border-green-200 dark:border-green-800 rounded-lg p-4 bg-green-50 dark:bg-green-950/20 max-w-lg">
      <audio
        ref={audioRef}
        src={url}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onError={handleError}
        onEnded={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        preload="metadata"
        crossOrigin="anonymous"
      />

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
          <Volume2 size={20} className="text-green-600 dark:text-green-400" />
        </div>
        <div className="flex-1">
          <h4 className="font-medium text-green-900 dark:text-green-100 text-sm">{title || "Áudio"}</h4>
          <p className="text-xs text-green-600 dark:text-green-400">
            {isLoaded ? formatTime(duration) : "Carregando..."}
          </p>
          {url.includes('localhost:3001') && (
            <p className="text-xs text-green-500 dark:text-green-500">Servidor Local ✓</p>
          )}
        </div>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={downloadAudio}
            className="w-8 h-8 p-0 border-green-300 hover:bg-green-100 dark:border-green-700 dark:hover:bg-green-900/30"
            title="Download"
          >
            <Download size={14} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(url, "_blank")}
            className="w-8 h-8 p-0 border-green-300 hover:bg-green-100 dark:border-green-700 dark:hover:bg-green-900/30"
            title="Abrir em nova aba"
          >
            <ExternalLink size={14} />
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => skipTime(-10)}
            disabled={!isLoaded}
            className="w-8 h-8 p-0 border-green-300 hover:bg-green-100 dark:border-green-700 dark:hover:bg-green-900/30"
            title="-10s"
          >
            <SkipBack size={14} />
          </Button>

          <Button
            variant="default"
            size="sm"
            onClick={togglePlayPause}
            disabled={!isLoaded}
            className="w-12 h-12 p-0 rounded-full bg-green-600 hover:bg-green-700 text-white"
          >
            {!isLoaded ? (
              <Loader2 size={20} className="animate-spin" />
            ) : isPlaying ? (
              <Pause size={20} />
            ) : (
              <Play size={20} className="ml-0.5" />
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => skipTime(10)}
            disabled={!isLoaded}
            className="w-8 h-8 p-0 border-green-300 hover:bg-green-100 dark:border-green-700 dark:hover:bg-green-900/30"
            title="+10s"
          >
            <SkipForward size={14} />
          </Button>

          <div className="flex-1 flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
            <span className="min-w-10">{formatTime(currentTime)}</span>
            <span>/</span>
            <span className="min-w-10">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Progress Bar */}
        {isLoaded && (
          <div
            className="h-2 bg-green-200 dark:bg-green-900/30 rounded-full cursor-pointer"
            onClick={handleSeek}
          >
            <div
              className="h-full bg-green-500 dark:bg-green-400 rounded-full transition-all duration-150"
              style={{
                width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%'
              }}
            />
          </div>
        )}

        {/* Volume Control */}
        <div className="flex items-center gap-2">
          <Volume2 size={14} className="text-green-600 dark:text-green-400" />
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={handleVolumeChange}
            className="flex-1 h-1 bg-green-200 dark:bg-green-900/30 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-green-600 dark:text-green-400 min-w-8">{Math.round(volume * 100)}%</span>
        </div>
      </div>
    </div>
  )
}

// Outros componentes permanecem iguais...
const LoomEmbed: React.FC<{ videoId: string; url: string }> = ({ videoId, url }) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)

  const embedUrl = `https://www.loom.com/embed/${videoId}?sid=${Date.now()}`

  if (hasError) {
    return (
      <div className="border border-border rounded-lg p-4 bg-muted/50">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
            <Play size={24} className="text-red-600 dark:text-red-400" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-foreground">Erro ao carregar vídeo Loom</p>
            <p className="text-sm text-muted-foreground">Clique para abrir no Loom</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => window.open(url, "_blank")}>
            <ExternalLink size={16} className="mr-2" />
            Abrir
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative rounded-lg overflow-hidden border border-border bg-muted/50">
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Play size={24} className="text-primary" />
            </div>
            <p className="text-sm font-medium text-foreground">Carregando vídeo Loom...</p>
          </div>
        </div>
      )}

      <iframe
        src={embedUrl}
        width="100%"
        height="400"
        frameBorder="0"
        allow="camera; microphone; fullscreen; display-capture; picture-in-picture"
        allowFullScreen
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className="w-full aspect-video max-h-96"
        title="Loom Video"
      />

      <div className="absolute top-2 right-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => window.open(url, "_blank")}
          className="bg-black/20 hover:bg-black/30 text-white border-none backdrop-blur"
        >
          <ExternalLink size={14} />
        </Button>
      </div>
    </div>
  )
}

const YouTubeEmbed: React.FC<{ videoId: string; url: string }> = ({ videoId, url }) => {
  const [isLoaded, setIsLoaded] = useState(false)

  const embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`

  return (
    <div className="relative rounded-lg overflow-hidden border border-border bg-muted/50">
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <div className="text-center">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Play size={24} className="text-red-600 dark:text-red-400" />
            </div>
            <p className="text-sm font-medium text-foreground">Carregando YouTube...</p>
          </div>
        </div>
      )}

      <iframe
        src={embedUrl}
        width="100%"
        height="400"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        onLoad={() => setIsLoaded(true)}
        className="w-full aspect-video"
        title="YouTube Video"
      />

      <div className="absolute top-2 right-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => window.open(url, "_blank")}
          className="bg-black/20 hover:bg-black/30 text-white border-none backdrop-blur"
        >
          <ExternalLink size={14} />
        </Button>
      </div>
    </div>
  )
}

const VimeoEmbed: React.FC<{ videoId: string; url: string }> = ({ videoId, url }) => {
  const embedUrl = `https://player.vimeo.com/video/${videoId}?title=0&byline=0&portrait=0`

  return (
    <div className="relative rounded-lg overflow-hidden border border-border bg-muted/50">
      <iframe
        src={embedUrl}
        width="100%"
        height="400"
        frameBorder="0"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        className="w-full aspect-video"
        title="Vimeo Video"
      />

      <div className="absolute top-2 right-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => window.open(url, "_blank")}
          className="bg-black/20 hover:bg-black/30 text-white border-none backdrop-blur"
        >
          <ExternalLink size={14} />
        </Button>
      </div>
    </div>
  )
}

const ImageEmbed: React.FC<{ url: string; title?: string; description?: string }> = ({ url, title, description }) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)

  const getImageTitle = () => {
    if (title) return title

    try {
      if (url.includes("/_next/image?url=")) {
        const urlParam = new URLSearchParams(url.split("?")[1]).get("url")
        if (urlParam) {
          const fileName = decodeURIComponent(urlParam).split("/").pop()?.split(".")[0]
          return fileName || "Imagem"
        }
      }
      const fileName = url.split("/").pop()?.split(".")[0]
      return fileName || "Imagem"
    } catch {
      return "Imagem"
    }
  }

  if (hasError) {
    return (
      <div className="border border-border rounded-lg p-4 bg-muted/50 max-w-md">
        <div className="mb-3">
          <h4 className="font-medium text-foreground">{getImageTitle()}</h4>
          {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
        </div>
        <div className="bg-muted rounded-lg p-8 text-center">
          <p className="text-sm text-muted-foreground mb-3">Erro ao carregar imagem</p>
          <Button variant="outline" size="sm" onClick={() => window.open(url, "_blank")}>
            <ExternalLink size={16} className="mr-2" />
            Ver imagem original
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="border border-border rounded-lg overflow-hidden bg-muted/50 max-w-2xl">
      <div className="p-4 border-b border-border">
        <h4 className="font-medium text-foreground">{getImageTitle()}</h4>
        {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
      </div>

      <div className="relative w-full h-auto aspect-video">
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted min-h-48 z-10">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Loader2 size={24} className="text-primary animate-spin" />
              </div>
              <p className="text-sm text-muted-foreground">Carregando imagem...</p>
            </div>
          </div>
        )}

        <Image
          src={url}
          alt={getImageTitle()}
          layout="fill"
          objectFit="contain"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className="cursor-pointer hover:opacity-90 transition-opacity"
          crossOrigin="anonymous"
        />

        {isLoaded && (
          <div className="absolute top-2 right-2 z-20">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => window.open(url, "_blank")}
              className="bg-black/20 hover:bg-black/30 text-white border-none backdrop-blur"
            >
              <ExternalLink size={14} />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

const LinkPreview: React.FC<{ url: string; title: string }> = ({ url, title }) => {
  return (
    <div className="border border-border rounded-lg p-3 bg-muted/50 hover:bg-muted/70 transition-colors">
      <Button variant="ghost" onClick={() => window.open(url, "_blank")} className="w-full justify-start p-0 h-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <ExternalLink size={16} className="text-primary" />
          </div>
          <div className="flex-1 text-left">
            <p className="font-medium text-foreground text-sm">{title}</p>
            <p className="text-xs text-muted-foreground truncate">{url}</p>
          </div>
        </div>
      </Button>
    </div>
  )
}

// 🎨 COMPONENTE PRINCIPAL DE RENDERIZAÇÃO DE MÍDIA
export const MediaRenderer: React.FC<MediaRendererProps> = ({ content, className = "" }) => {
  const mediaItems = MediaUtils.parseMediaContent(content)

  // Processar conteúdo: remover URLs que serão renderizadas como mídia
  let processedContent = content
  mediaItems.forEach((media) => {
    // Remover a URL do conteúdo de texto
    const urlToRemove = media.id
    
    // Se é URL do servidor de áudio (localhost:3001), remover também a versão original
    if (media.url.includes('localhost:3001/audio/')) {
      // Remover tanto a URL completa quanto a versão relativa
      processedContent = processedContent.replace(media.url, "").trim()
      // Também remover possível versão /tts/ se existir
      const ttsVersion = media.url.replace('http://localhost:3001/audio/', '/tts/')
      processedContent = processedContent.replace(ttsVersion, "").trim()
    }
    
    processedContent = processedContent.replace(urlToRemove, "").trim()
  })

  const markdownElements = MarkdownUtils.processMarkdown(processedContent)

  const mediaElements: JSX.Element[] = mediaItems.map((media, index) => {
    switch (media.type) {
      case "audio":
        return <AudioEmbed key={`audio-${index}`} url={media.url} title={media.title} />

      case "loom":
        return <LoomEmbed key={`loom-${index}`} videoId={media.id} url={media.url} />

      case "youtube":
        return <YouTubeEmbed key={`youtube-${index}`} videoId={media.id} url={media.url} />

      case "vimeo":
        return <VimeoEmbed key={`vimeo-${index}`} videoId={media.id} url={media.url} />

      case "image":
        return <ImageEmbed key={`image-${index}`} url={media.url} />

      case "link":
        return (
          <LinkPreview
            key={`link-${index}`}
            url={media.url}
            title={media.title || MediaUtils.extractDomain(media.url)}
          />
        )

      default:
        return <span key={`unknown-${index}`}>{media.url}</span>
    }
  })

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Texto processado com Markdown */}
      {processedContent.trim() && (
        <div className="prose prose-neutral dark:prose-invert max-w-none">
          {markdownElements}
        </div>
      )}

      {/* Elementos de mídia */}
      {mediaElements.length > 0 && (
        <div className="space-y-3">
          {mediaElements}
        </div>
      )}
    </div>
  )
}

// 🎯 HOOK PARA USO FÁCIL
export const useMediaDetection = (content: string) => {
  const mediaItems = MediaUtils.parseMediaContent(content)
  const hasMarkdown = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\])/g.test(content)

  return {
    hasMedia: mediaItems.length > 0,
    hasMarkdown,
    mediaItems,
    hasVideo: mediaItems.some((item) => ["loom", "youtube", "vimeo"].includes(item.type)),
    hasImage: mediaItems.some((item) => item.type === "image"),
    hasAudio: mediaItems.some((item) => item.type === "audio"),
    hasLinks: mediaItems.some((item) => item.type === "link"),
  }
}