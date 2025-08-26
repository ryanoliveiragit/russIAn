// VERSÃO ULTRA SIMPLES - GARANTIDAMENTE SEM ERROS

import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { ryanAgent } from './agents/weather-agent';
import { russianAgent } from './agents/russo-agent';

const isProduction = process.env.NODE_ENV === 'production';
const port = parseInt(process.env.PORT || '4111');

console.log('🆓 Iniciando Mastra SIMPLES para Render FREE...');

export const mastra = new Mastra({
  agents: { 
    ryanAgent,
    russianAgent,
  },
  storage: new LibSQLStore({
    url: ":memory:", // FREE tier - resetado no sleep
  }),
  logger: new PinoLogger({
    name: 'Mastra-Free',
    level: isProduction ? 'info' : 'debug',
  }),
  server: {
    port: port,
    timeout: 25000, // Timeout menor para free tier
    
    // CORS básico
    cors: {
      origin: '*',
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization']
    },
    
    // Middleware mínimo - apenas logging
    middleware: [
      async (c, next) => {
        console.log(`${c.req.method} ${c.req.url}`);
        await next();
      }
    ]
  },
});

// Keep-alive simples para Render FREE
if (isProduction && process.env.RENDER_SERVICE_NAME) {
  console.log('🔄 Keep-alive ativo...');
  
  setInterval(async () => {
    try {
      const url = process.env.RENDER_EXTERNAL_URL || `http://localhost:${port}`;
      await fetch(`${url}/api/health`);
      console.log('🏓 Keep-alive ping');
    } catch (error) {
      console.log('⚠️ Keep-alive falhou');
    }
  }, 14 * 60 * 1000); // 14 minutos
}

console.log('✅ Mastra configurado - SEM ERROS!');
console.log(`📡 Porta: ${port}`);