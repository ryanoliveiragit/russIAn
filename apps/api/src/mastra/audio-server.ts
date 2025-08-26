import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { readdir } from 'fs/promises';

const __filename: string = fileURLToPath(import.meta.url);
const __dirname: string = dirname(__filename);

const app = express();
const PORT: number = 3001;

console.log('🚀 Iniciando servidor de áudio...');

app.use(cors());

const audioPath: string = path.join(__dirname, '../../.mastra/output/public/tts');
console.log(`📁 Caminho dos áudios: ${audioPath}`);

app.use('/audio', express.static(audioPath));

app.use('/audio', (req: Request, res: Response, next: NextFunction): void => {
  console.log(`🎵 Requisição: ${req.originalUrl}`);
  next();
});

interface HealthResponse {
  status: string;
  message?: string;
  audioPath?: string;
  filesFound?: number;
  files?: string[];
  testUrl?: string;
  error?: string;
}

app.get('/health', async (req: Request, res: Response): Promise<void> => {
  try {
    const files: string[] = await readdir(audioPath);
    const audioFiles: string[] = files.filter((file: string) => file.endsWith('.mp3'));
    
    const response: HealthResponse = { 
      status: 'OK', 
      message: 'Servidor de áudio funcionando',
      audioPath: audioPath,
      filesFound: audioFiles.length,
      files: audioFiles,
      testUrl: `http://localhost:${PORT}/audio/tts-1749088427247.mp3`
    };
    
    res.json(response);
  } catch (error: unknown) {
    const errorMessage: string = error instanceof Error ? error.message : 'Erro desconhecido';
    
    const errorResponse: HealthResponse = { 
      status: 'ERROR', 
      error: errorMessage,
      audioPath: audioPath
    };
    
    res.status(500).json(errorResponse);
  }
});

app.listen(PORT, (): void => {
  console.log(`✅ Servidor de áudio rodando em http://localhost:${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`🎵 Teste seu arquivo: http://localhost:${PORT}/audio/tts-1749088427247.mp3`);
});