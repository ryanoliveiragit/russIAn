// types/chat.ts
// 🎯 TIPOS PRINCIPAIS

export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
  }
  
  export interface ChatSession {
    id: string;
    title: string;
    messages: Message[];
    createdAt: Date;
    updatedAt: Date;
  }
  
  // 🔄 TIPOS PARA STORAGE (dados serializados)
  export interface StoredMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string | number | Date;
  }
  
  export interface StoredChatSession {
    id: string;
    title: string;
    messages: StoredMessage[];
    createdAt: string | number | Date;
    updatedAt: string | number | Date;
  }
  
  // 📊 TIPOS PARA ORGANIZAÇÃO
  export interface GroupedSessions {
    today: ChatSession[];
    yesterday: ChatSession[];
    thisWeek: ChatSession[];
    older: ChatSession[];
  }
  
  export type DatePeriod = 'today' | 'yesterday' | 'thisWeek' | 'older';
  
  // 🎨 PROPS DOS COMPONENTES
  export interface ChatSidebarProps {
    sessions: ChatSession[];
    currentSessionId: string | null;
    onSelectSession: (sessionId: string) => void;
    onDeleteSession: (sessionId: string) => void;
    onNewChat: () => void;
    onExportChats?: () => void;
    onImportChats?: (file: File) => void;
  }
  
  export interface TypewriterTextProps {
    text: string;
    speed?: number;
    onComplete?: () => void;
  }
  
  export interface MessageBubbleProps {
    message: Message;
    isLast: boolean;
    isTyping: boolean;
    onTypingComplete: () => void;
  }
  
  // 🔧 TIPOS PARA FUNÇÕES UTILITÁRIAS
  export interface DateUtils {
    isToday: (date: Date) => boolean;
    isYesterday: (date: Date) => boolean;
    isThisWeek: (date: Date) => boolean;
    formatRelativeDate: (date: Date) => string;
  }
  
  export interface StorageUtils {
    saveToStorage: (sessions: ChatSession[]) => void;
    loadFromStorage: () => ChatSession[];
    exportChats: () => void;
    importChats: (file: File) => void;
    clearStorage: () => void;
  }
  
  // 🌐 TIPOS PARA API
  export interface APIMessage {
    role: 'user' | 'assistant';
    content: string;
  }
  
  export interface APIRequest {
    messages: APIMessage[];
  }
  
  export interface APIResponse {
    text: string;
    error?: string;
  }
  
  // 🎯 TIPOS PARA HOOKS
  export interface UseChatReturn {
    messages: Message[];
    isLoading: boolean;
    isTyping: boolean;
    sendMessage: (content: string) => Promise<void>;
    clearMessages: () => void;
  }
  
  export interface UseChatStorageReturn {
    sessions: ChatSession[];
    currentSessionId: string | null;
    loadSession: (sessionId: string) => void;
    deleteSession: (sessionId: string) => void;
    saveCurrentSession: (messages: Message[]) => void;
    startNewChat: () => void;
    exportChats: () => void;
    importChats: (file: File) => void;
  }
  
  // 🔍 TIPOS PARA FILTROS E BUSCA
  export interface SearchFilters {
    query: string;
    dateRange?: {
      start: Date;
      end: Date;
    };
    messageCount?: {
      min: number;
      max: number;
    };
  }
  
  export interface SortOptions {
    field: 'updatedAt' | 'createdAt' | 'title' | 'messageCount';
    direction: 'asc' | 'desc';
  }
  
  // 🎨 TIPOS PARA TEMAS
  export interface ThemeColors {
    background: string;
    foreground: string;
    primary: string;
    primaryForeground: string;
    muted: string;
    mutedForeground: string;
    accent: string;
    border: string;
    ring: string;
  }
  
  // 📱 TIPOS PARA CONFIGURAÇÕES
  export interface ChatConfig {
    apiUrl: string;
    agentName: string;
    maxRetries: number;
    timeout: number;
    enableAnimations: boolean;
    typingSpeed: number;
    autoSaveDelay: number;
    maxStoredSessions: number;
  }
  
  // 🔔 TIPOS PARA EVENTOS
  export interface ChatEvents {
    onMessageSent: (message: Message) => void;
    onMessageReceived: (message: Message) => void;
    onSessionCreated: (session: ChatSession) => void;
    onSessionDeleted: (sessionId: string) => void;
    onError: (error: Error) => void;
  }
  
  // 🧩 TIPOS PARA EXTENSIBILIDADE
  export interface ChatPlugin {
    name: string;
    version: string;
    init: (chatInstance: unknown) => void;
    destroy: () => void;
  }
  
  export interface CustomCommand {
    trigger: string;
    description: string;
    handler: (args: string[]) => Promise<string>;
  }
  
  // 📊 TIPOS PARA ANALYTICS
  export interface ChatAnalytics {
    totalSessions: number;
    totalMessages: number;
    averageSessionLength: number;
    mostActiveDay: string;
    averageResponseTime: number;
    popularTopics: Array<{
      topic: string;
      count: number;
    }>;
  }