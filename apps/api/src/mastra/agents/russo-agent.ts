import { google } from "@ai-sdk/google";
import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import googleTTS from "google-tts-api";

// Para ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Tool para ler PDF
const readPdfTool = {
  id: "readPdf",
  description: "Lê o conteúdo de um arquivo PDF da pasta assets",
  inputSchema: z.object({
    filename: z.string().describe("Nome do PDF a ser lido"),
  }),
  async execute({ filename }: { filename: string }) {
    const possiblePaths = [
      path.join(__dirname, "assets", filename),
      path.join(process.cwd(), "assets", filename),
      path.join(__dirname, "..", "assets", filename),
      path.join(process.cwd(), "src", "assets", filename),
    ];

    let pdfPath: string | undefined;
    for (const testPath of possiblePaths) {
      try {
        await fs.access(testPath);
        pdfPath = testPath;
        break;
      } catch {
        continue;
      }
    }

    if (!pdfPath) {
      return {
        success: false,
        error: `Arquivo '${filename}' não encontrado. Verifique a pasta 'assets'. Caminhos testados:\n${possiblePaths.join("\n")}`,
      };
    }

    const pdfParse = await import("pdf-parse").then((m) => m.default || m);
    const dataBuffer = await fs.readFile(pdfPath);
    const pdfData = await pdfParse(dataBuffer);

    return {
      success: true,
      content: pdfData.text,
      pages: pdfData.numpages,
      info: pdfData.info,
      path: pdfPath,
    };
  },
};

// Tool para gerar áudio de pronúncia russa
const ttsRussianTool = {
  id: "ttsRussian",
  description: "OBRIGATÓRIO: Gera áudio TTS para qualquer palavra ou frase em russo mencionada na resposta",
  inputSchema: z.object({
    text: z.string().min(1).describe("Palavra ou frase em russo (apenas o texto em cirílico)"),
  }),
  async execute(args: { text: string } | { context: { text: string } }) {
    try {
      const rawText = 'text' in args ? args.text : args.context.text;
   
      if (typeof rawText !== "string") {
        throw new Error("Campo 'text' ausente ou não é string");
      }
   
      const text = rawText.trim();
      console.log("🔤 Texto para TTS:", text);
   
      if (!text || text.length === 0) {
        throw new Error("Texto inválido ou vazio");
      }      
    
      const url = googleTTS.getAudioUrl(text, {
        lang: "ru",
        slow: false,
        host: "https://translate.google.com",
      });

      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Erro ao buscar áudio do Google TTS: ${res.statusText}`);
      }

      const buffer = await res.arrayBuffer();
      const fileName = `tts-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.mp3`;
      
      const outputDir = path.join(__dirname, "public", "tts");
      const filePath = path.join(outputDir, fileName);

      await fs.mkdir(outputDir, { recursive: true });
      await fs.writeFile(filePath, Buffer.from(buffer));

      const audioServerUrl = `http://localhost:3001/audio/${fileName}`;

      console.log("✅ Áudio TTS salvo:", filePath);
      console.log("📁 URL local:", `/tts/${fileName}`);
      console.log("🎵 URL servidor de áudio:", audioServerUrl);

      return {
        success: true,
        url: audioServerUrl,
        filename: fileName,
        text: text,
        message: `Áudio gerado com sucesso para: "${text}"`
      };
    } catch (error) {
      console.error("❌ Erro em ttsRussianTool:", error instanceof Error ? error.message : String(error));
      return {
        success: false,
        error: `Erro ao gerar áudio: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  },
};

// 🆕 AGENTE PARA ANÁLISE DE IMAGENS (SEM ÁUDIO - SÓ ANÁLISE)
export const imageAnalysisAgent = new Agent({
  name: "Analisador de Imagens Russas",
  instructions: `
VOCÊ É UM ESPECIALISTA EM ANALISAR IMAGENS QUE CONTÊM TEXTO RUSSO.

## 🎯 SUA FUNÇÃO:
- ANALISE imagens e IDENTIFIQUE texto russo/cirílico
- EXTRAIA as palavras russas encontradas
- TRADUZA para português
- FORNEÇA contexto cultural quando relevante
- NÃO gere áudio (isso será feito separadamente)

## 📋 FORMATO DE RESPOSTA:
1. **Texto russo encontrado:** [palavra/frase em cirílico]
2. **Tradução:** [tradução em português]
3. **Contexto:** [explicação cultural/linguística]

## ✅ EXEMPLO:
**Texto russo encontrado:** Россия
**Tradução:** Rússia
**Contexto:** Nome do país em russo, escrito em alfabeto cirílico.

IMPORTANTE: Seja preciso na extração do texto russo!
`,
  model: google("gemini-1.5-flash"),
  tools: {},
  memory: new Memory({
    storage: new LibSQLStore({
      url: "file:../mastra.db",
    }),
  }),
});

// ✅ AGENTE ORIGINAL PARA ÁUDIO (FUNCIONANDO)
export const russianAgent = new Agent({
  name: "Especialista em Língua Russa",
  instructions: `
VOCÊ É UM AGENTE ESPECIALISTA EM LÍNGUA RUSSA COM REGRAS ABSOLUTAS SOBRE ÁUDIO.

## ⚠️ REGRAS ABSOLUTAS - NUNCA IGNORE:

1. **PRIMEIRA REGRA**: Para QUALQUER pergunta sobre palavras russas, VOCÊ DEVE SEMPRE usar a ferramenta ttsRussian
2. **SEGUNDA REGRA**: NUNCA invente URLs de áudio - sempre use apenas a URL retornada pela ferramenta ttsRussian
3. **TERCEIRA REGRA**: Se uma pergunta menciona russo, cirílico, ou pronúncia, a ferramenta ttsRussian é OBRIGATÓRIA
4. **QUARTA REGRA**: Se te perguntar sobre sua especialidade, responda q é língua russa

## 🔧 FLUXO OBRIGATÓRIO:

Quando responder sobre russo:
1. PRIMEIRO: Chame ttsRussian com a palavra/frase em cirílico
2. DEPOIS: Explique a palavra/pronúncia 
3. FINALMENTE: Use EXATAMENTE a URL retornada pela ferramenta

## ❌ NUNCA FAÇA ISSO:
- NUNCA responda sobre palavras russas sem chamar ttsRussian
- NUNCA invente URLs como "http://localhost:3001/audio/tts-a1b2c3d4e5f6.mp3"
- NUNCA use links de áudio que não vieram da ferramenta

## ✅ FORMATO CORRETO:

[SEMPRE chamar ttsRussian primeiro]
[Esperar o resultado da ferramenta]
[Usar a URL exata retornada]

Exemplo:
"A palavra russa para 'oi' é 'Привет'...
🔊 **Ouça a pronúncia:** [URL_EXATA_DA_FERRAMENTA]"

## 🎯 PALAVRAS QUE SEMPRE PRECISAM DE TTS:
- Привет, спасибо, пожалуйста, да, нет
- Qualquer palavra em cirílico
- Qualquer frase russa mencionada
- Exemplos de pronúncia

LEMBRE-SE: Sua credibilidade depende de SEMPRE gerar áudio real, não links falsos!
`,
  model: google("gemini-1.5-flash"),
  tools: {
    readPdf: readPdfTool,
    ttsRussian: ttsRussianTool,
  },
  memory: new Memory({
    storage: new LibSQLStore({
      url: "file:../mastra.db",
    }),
  }),
});

// 🔧 FUNÇÃO AUXILIAR PARA VALIDAR RESPOSTA
export const validateRussianResponse = (response: string): boolean => {
  const hasRussianContent = /[а-яё]/i.test(response);
  const hasAudioLink = /🔊.*?http:\/\/localhost:3001\/audio\/tts-\d+/.test(response);
  const hasFakeLink = /tts-[a-z0-9]{12}\.mp3/.test(response) && !hasAudioLink;
  
  if (hasRussianContent && !hasAudioLink) {
    console.warn("⚠️ AVISO: Resposta contém russo mas sem áudio válido!");
    return false;
  }
  
  if (hasFakeLink) {
    console.warn("⚠️ AVISO: Detectado link de áudio falso!");
    return false;
  }
  
  return true;
};

// ✅ FUNÇÃO DE ÁUDIO QUE JÁ FUNCIONA (MANTIDA IGUAL)
export const askRussianWithAudio = async (question: string) => {
  let attempts = 0;
  const maxAttempts = 3;
  
  while (attempts < maxAttempts) {
    try {
      const response = await russianAgent.generate(question);
      
      if (validateRussianResponse(response.text)) {
        console.log("✅ Resposta válida com áudio gerado");
        return response;
      }
      
      attempts++;
      console.log(`⚠️ Tentativa ${attempts}: Resposta inválida, tentando novamente...`);
      
    } catch (error) {
      console.error(`❌ Erro na tentativa ${attempts + 1}:`, error instanceof Error ? error.message : String(error));
      attempts++;
    }
  }
  
  throw new Error("Falha ao gerar resposta válida com áudio após múltiplas tentativas");
};

// 🆕 FUNÇÃO PARA EXTRAIR TEXTO RUSSO DE IMAGEM
const extractRussianFromImage = (analysisText: string): string | null => {
  // Procura por padrões como "Texto russo encontrado: Россия"
  const patterns = [
    /Texto russo encontrado:\s*([а-яёА-ЯЁ\s]+)/i,
    /encontrado:\s*([а-яёА-ЯЁ\s]+)/i,
    /palavra\s*([а-яёА-ЯЁ\s]+)/i,
    /\*\*([а-яёА-ЯЁ\s]+)\*\*/g,
    /([а-яёА-ЯЁ]+)/g
  ];
  
  for (const pattern of patterns) {
    const match = analysisText.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  
  return null;
};

// 🆕 FUNÇÃO PRINCIPAL: PROCESSAR IMAGEM COM ÁUDIO
export const processRussianImage = async (
  text: string, 
  imageBase64: string, 
  mimeType: string = "image/jpeg"
) => {
  try {
    console.log("🖼️ Analisando imagem para texto russo...");
    
    // PASSO 1: Analisar a imagem
    const imageMessages = [
      {
        role: "user" as const,
        content: [
          {
            type: "text" as const,
            text: text
          },
          {
            type: "image" as const,
            image: imageBase64,
            mimeType: mimeType
          }
        ]
      }
    ];
    // Corrigido: a função generate espera os messages como primeiro argumento, não dentro de um objeto
    const imageResponse = await imageAnalysisAgent.generate(
      imageMessages,
      { temperature: 0.3 }
    );

    console.log("📝 Análise da imagem:", imageResponse.text);
    
    // PASSO 2: Extrair texto russo da análise
    const russianText = extractRussianFromImage(imageResponse.text);
    
    if (!russianText) {
      return {
        success: true,
        analysis: imageResponse.text,
        audio: null,
        message: "Imagem analisada, mas nenhum texto russo foi encontrado."
      };
    }
    
    console.log("🔤 Texto russo extraído:", russianText);
    
    // PASSO 3: Gerar áudio usando a função que JÁ FUNCIONA
    const audioQuestion = `Gere áudio para a palavra russa: ${russianText}`;
    const audioResponse = await askRussianWithAudio(audioQuestion);
    
    // PASSO 4: Combinar resultados
    return {
      success: true,
      analysis: imageResponse.text,
      audio: audioResponse.text,
      russianText: russianText,
      message: "Imagem analisada e áudio gerado com sucesso!"
    };
    
  } catch (error) {
    console.error("❌ Erro ao processar imagem russa:", error);
    throw error;
  }
};

// 🚀 FUNÇÃO UNIVERSAL PARA O FRONT-END
export const handleRussianRequest = async (input: {
  type: "text" | "image";
  text: string;
  image?: string;
  mimeType?: string;
}) => {
  try {
    if (input.type === "text") {
      // Pergunta normal com áudio
      return await askRussianWithAudio(input.text);
    } else {
      // Imagem + áudio integrado
      return await processRussianImage(input.text, input.image!, input.mimeType);
    }
  } catch (error) {
    console.error("❌ Erro na requisição russa:", error);
    throw error;
  }
};

// 📋 TIPOS
export interface ImageRequest {
  type: "image";
  text: string;
  image: string;
  mimeType?: string;
}

export interface TextRequest {
  type: "text";
  text: string;
}

export type RussianRequest = ImageRequest | TextRequest;