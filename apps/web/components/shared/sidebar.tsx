'use client';
import React, { useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  MoreVertical,
  Download,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  agent?: 'ryanAgent' | 'russianAgent';
}

interface ChatSidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onNewChat: (agent: 'ryanAgent' | 'russianAgent') => void;
  onExportChats?: () => void;
  onImportChats?: (file: File) => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  sessions,
  currentSessionId,
  onSelectSession,
  onDeleteSession,
  onNewChat,
  onExportChats,
  onImportChats,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const filteredSessions = sessions.filter((session) =>
    session.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImportChats) {
      onImportChats(file);
    }
    e.target.value = '';
  };

  const getAgentLabel = (agent?: 'ryanAgent' | 'russianAgent') => {
    if (agent === 'russianAgent') return '🇷🇺 Russo';
    return '🤖 Ryan';
  };

  return (
    <div className="w-65 bg-muted/30 border-r border-border flex flex-col h-full">
      <div className="p-4 border-b border-border bg-background/50 backdrop-blur">
        <h1 className="text-xl font-bold mb-4">Mastra IA</h1>

        <Button
          onClick={() => onNewChat('ryanAgent')}
          className="w-full justify-start mb-2 bg-primary text-primary-foreground"
        >
          <Plus size={16} className="mr-2" /> Nova conversa
        </Button>

        <Button
          onClick={() => {
            onNewChat('russianAgent');
            setTimeout(() => {
              const latest = [...sessions].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
              if (latest) onSelectSession(latest.id);
            }, 100);
          }}
          className="w-full justify-start mb-3 bg-blue-600 text-white hover:bg-blue-700"
        >
          <span className="mr-2 text-xl">🇷🇺</span> Iniciar Chat Russo
        </Button>

        <div className="relative mb-4">
          <Search
            size={16}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            placeholder="Buscar conversas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2 bg-background border border-border rounded-lg text-sm"
          />
        </div>

        <h2 className="text-sm font-semibold mb-2">Conversas</h2>
        {filteredSessions.map((session) => (
          <div key={session.id} className="group relative mb-2">
            <button
              onClick={() => onSelectSession(session.id)}
              className={`w-full p-3 text-left rounded-lg hover:bg-accent transition-colors ${
                currentSessionId === session.id ? 'bg-accent border border-ring' : ''
              }`}
            >
              <div className="font-medium text-sm truncate mb-1">
                {session.title}
              </div>
              <div className="text-xs text-muted-foreground">
                {getAgentLabel(session.agent)} • {session.messages.length} mensagens •{' '}
                {session.updatedAt.toLocaleDateString()}
              </div>
            </button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteSession(session.id);
              }}
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 h-6 w-6"
            >
              <Trash2 size={12} />
            </Button>
          </div>
        ))}

        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowMenu(!showMenu)}
            className="text-muted-foreground hover:text-foreground"
          >
            <MoreVertical size={16} />
          </Button>

          {showMenu && (
            <div className="absolute right-0 top-8 w-48 bg-popover border border-border rounded-lg shadow-lg z-50 py-1">
              {onExportChats && (
                <button
                  onClick={() => {
                    onExportChats();
                    setShowMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                >
                  <Download size={14} /> Exportar conversas
                </button>
              )}
              {onImportChats && (
                <label className="w-full px-3 py-2 text-left text-sm hover:bg-accent cursor-pointer">
                  <Upload size={14} /> Importar conversas
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
