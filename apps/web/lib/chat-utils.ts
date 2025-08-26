// @types/chat.ts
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
  export interface DateUtilsInterface {
    parseDate: (dateValue: string | number | Date) => Date;
    isToday: (date: Date) => boolean;
    isYesterday: (date: Date) => boolean;
    isThisWeek: (date: Date) => boolean;
    formatRelativeDate: (date: Date) => string;
    getPeriod: (date: Date) => DatePeriod;
    getPeriodLabel: (period: DatePeriod) => string;
  }
  
  export interface StorageUtilsInterface {
    saveToStorage: (sessions: ChatSession[]) => void;
    loadFromStorage: () => ChatSession[];
    exportChats: (sessions: ChatSession[]) => void;
    importChats: (file: File) => Promise<ChatSession[]>;
    clearStorage: () => void;
    getStorageSize: () => number;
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
  
  export interface APIErrorResponse {
    error: string;
    code?: string;
    details?: string;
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
    init: (chatInstance: ChatPluginContext) => void;
    destroy: () => void;
  }
  
  export interface ChatPluginContext {
    sessions: ChatSession[];
    currentSession: ChatSession | null;
    sendMessage: (content: string) => Promise<void>;
    addEventListener: (event: keyof ChatEvents, handler: ChatEvents[keyof ChatEvents]) => void;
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
    oldestSession: ChatSession | null;
    newestSession: ChatSession | null;
  }
  
  export interface PeriodStats {
    today: number;
    yesterday: number;
    thisWeek: number;
    older: number;
  }
  
  // 🔧 TIPOS PARA VALIDAÇÃO E PARSING
  export interface ValidationResult<T> {
    isValid: boolean;
    data?: T;
    errors?: string[];
  }
  
  export interface ParseResult<T> {
    success: boolean;
    data?: T;
    error?: string;
  }
  
  // 🔄 TIPOS PARA ESTADO DO CHAT
  export type ChatViewState = 'welcome' | 'chat' | 'settings' | 'history';
  
  export interface ChatState {
    currentView: ChatViewState;
    messages: Message[];
    sessions: ChatSession[];
    currentSessionId: string | null;
    isLoading: boolean;
    isTyping: boolean;
    input: string;
    showSidebar: boolean;
    searchQuery: string;
    error: string | null;
  }
  
  export interface ChatAction {
    type: ChatActionType;
    payload?: ChatActionPayload;
  }
  
  export type ChatActionType = 
    | 'SET_VIEW'
    | 'SET_MESSAGES'
    | 'ADD_MESSAGE'
    | 'SET_SESSIONS'
    | 'SET_CURRENT_SESSION'
    | 'SET_LOADING'
    | 'SET_TYPING'
    | 'SET_INPUT'
    | 'TOGGLE_SIDEBAR'
    | 'SET_SEARCH_QUERY'
    | 'SET_ERROR'
    | 'CLEAR_ERROR';
  
  export type ChatActionPayload = 
    | ChatViewState
    | Message[]
    | Message
    | ChatSession[]
    | string
    | boolean
    | null;
  
  // 🎯 TIPOS PARA COMPONENTES ESPECÍFICOS
  export interface WelcomeScreenProps {
    onQuickPrompt: (prompt: string) => void;
    onShowHistory: () => void;
    sessionsCount: number;
  }
  
  export interface MessageListProps {
    messages: Message[];
    isLoading: boolean;
    isTyping: boolean;
    onTypingComplete: () => void;
  }
  
  export interface ChatInputProps {
    value: string;
    onChange: (value: string) => void;
    onSend: () => void;
    onKeyPress: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
    disabled: boolean;
    placeholder?: string;
  }
  
  export interface SessionStatsProps {
    session: ChatSession;
    showDetailed?: boolean;
  }
  
  // 🎨 TIPOS PARA TEMAS E APARÊNCIA
  export interface ChatTheme {
    colors: ThemeColors;
    typography: {
      fontFamily: string;
      fontSize: {
        xs: string;
        sm: string;
        base: string;
        lg: string;
        xl: string;
      };
    };
    spacing: {
      xs: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
    borderRadius: {
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
  }
  
  // 🔒 TIPOS PARA SEGURANÇA
  export interface SecurityConfig {
    maxMessageLength: number;
    maxSessionsPerUser: number;
    allowedFileTypes: string[];
    rateLimitPerMinute: number;
    sanitizeInput: boolean;
  }
  
  // 📱 TIPOS PARA RESPONSIVIDADE
  export interface BreakpointConfig {
    mobile: number;
    tablet: number;
    desktop: number;
    wide: number;
  }
  
  export interface ResponsiveState {
    isMobile: boolean;
    isTablet: boolean;
    isDesktop: boolean;
    screenWidth: number;
  }