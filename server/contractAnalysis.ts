import OpenAI from "openai";
import fs from "fs/promises";
import path from "path";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface ContractAnalysisResult {
  isValid: boolean;
  score: number; // 0-100
  issues: ContractIssue[];
  recommendations: string[];
  summary: string;
  legalCompliance: {
    durationCompliance: boolean;
    depositCompliance: boolean;
    paymentMethodCompliance: boolean;
    terminationClauseCompliance: boolean;
    rentIncreaseCompliance: boolean;
  };
}

export interface ContractIssue {
  type: 'error' | 'warning' | 'info';
  category: string;
  description: string;
  article?: string; // Spanish law article reference
  suggestion: string;
}

interface AnonymizationResult {
  anonymizedText: string;
  detectedPatterns: {
    type: string;
    original: string;
    replacement: string;
    count: number;
  }[];
}

/**
 * Anonymizes personal data in contract text before sending to ChatGPT
 * This ensures GDPR compliance and data privacy
 */
function anonymizeContractText(text: string): AnonymizationResult {
  let anonymizedText = text;
  const detectedPatterns: AnonymizationResult['detectedPatterns'] = [];
  
  // Patterns for comprehensive personal data detection
  const patterns = [
    {
      type: 'DNI/NIE/CIF',
      regex: /\b\d{8}[A-Za-z]\b|\b[XYZxyz]\d{7}[A-Za-z]\b|\b[A-Za-z]\d{7}[A-Za-z]\b|\b[A-Za-z]\d{8}\b/gi,
      replacement: '[DOCUMENTO_ID]'
    },
    {
      type: 'Pasaporte',
      regex: /\b[A-Za-z]{1,3}\d{5,9}\b|\b\d{6,9}[A-Za-z]{1,3}\b/g,
      replacement: '[PASAPORTE]'
    },
    {
      type: 'Teléfono',
      regex: /\b(?:\+34|0034|34)[-.\s]?[6789](?:[-.\s]?\d){8}\b|\b[6789](?:[-.\s]?\d){8}\b|\b\(\d{3}\)\s?\d{3}[-.\s]?\d{3}\b|\b\d{3}[-.\s]?\d{2}[-.\s]?\d{2}[-.\s]?\d{3}\b/g,
      replacement: '[TELEFONO]'
    },
    {
      type: 'Email',
      regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/gi,
      replacement: '[EMAIL]'
    },
    {
      type: 'IBAN/CCC',
      regex: /\b[Ee][Ss]\d{2}[-.\s]?\d{4}[-.\s]?\d{4}[-.\s]?\d{4}[-.\s]?\d{4}[-.\s]?\d{4}\b|\b\d{4}[-.\s]?\d{4}[-.\s]?\d{2}[-.\s]?\d{10}\b/gi,
      replacement: '[CUENTA_BANCARIA]'
    },
    {
      type: 'Nombres propios',
      regex: /\b[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑa-záéíóúñ]+(?:\s+(?:de|del|de\s+la|i|y|del|von|van|da|di))?(?:\s+[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑa-záéíóúñ]+)*\b(?=\s*,|\s*DNI|\s*con|\s*domiciliado|\s*mayor|\s*vecino)/gi,
      replacement: '[NOMBRE_PERSONA]'
    },
    {
      type: 'Direcciones',
      regex: /(?:Calle|C\/|C\.|Avenida|Av\.|Avda\.|Plaza|Pl\.|Paseo|P\.|Pº|Travesía|Trav\.|Camino|Carretera|Ctra\.|Ronda|Glorieta|Nº|No\.|Num\.?)[-.\s]*[A-Za-záéíóúñÁÉÍÓÚÑ\s\d\-,\/]+\d+(?:[-.\s]*[A-Za-z]*)?(?:[-.\s]*(?:portal|escalera|piso|puerta|ático|bajo|entresuelo|principal)[-.\s]*[A-Za-z0-9]*)?[-.\s]*,?[-.\s]*(?:CP[-.\s]*)?(?:\d{5})?[-.\s]*[A-Za-záéíóúñÁÉÍÓÚÑ\s]*(?:,[-.\s]*[A-Za-záéíóúñÁÉÍÓÚÑ\s]*)?/gi,
      replacement: '[DIRECCION]'
    },
    {
      type: 'Códigos postales',
      regex: /\bCP[-.\s]*\d{5}\b|\b\d{5}[-.\s]*[A-Za-záéíóúñÁÉÍÓÚÑ\s]+(?:,\s*[A-Za-záéíóúñÁÉÍÓÚÑ\s]+)?\b/gi,
      replacement: '[CODIGO_POSTAL]'
    },
    {
      type: 'Fechas específicas',
      regex: /\b\d{1,2}[-.\s]*de[-.\s]*(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[-.\s]*de[-.\s]*\d{4}\b/gi,
      replacement: '[FECHA]'
    },
    {
      type: 'Fechas numéricas',
      regex: /\b\d{4}[-\/]\d{1,2}[-\/]\d{1,2}\b|\b\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}\b/g,
      replacement: '[FECHA]'
    },
    {
      type: 'Referencias catastrales',
      regex: /\b\d{7}[A-Za-z]{2}\d{4}[A-Za-z]\d{4}[A-Za-z]{2}\b|\b\d{7}[-.\s]?[A-Za-z]{2}[-.\s]?\d{4}[-.\s]?[A-Za-z][-.\s]?\d{4}[-.\s]?[A-Za-z]{2}\b/gi,
      replacement: '[REFERENCIA_CATASTRAL]'
    }
  ];

  // Apply anonymization patterns
  patterns.forEach(pattern => {
    const matches = Array.from(anonymizedText.matchAll(pattern.regex));
    if (matches.length > 0) {
      // Group matches by unique values to count occurrences
      const uniqueMatches = new Map<string, number>();
      matches.forEach(match => {
        const original = match[0];
        uniqueMatches.set(original, (uniqueMatches.get(original) || 0) + 1);
      });

      // Replace and track changes (don't store original for security)
      uniqueMatches.forEach((count, original) => {
        anonymizedText = anonymizedText.replace(new RegExp(escapeRegExp(original), 'gi'), pattern.replacement);
        detectedPatterns.push({
          type: pattern.type,
          original: '[REDACTED_FOR_PRIVACY]', // Don't store original PII
          replacement: pattern.replacement,
          count: count
        });
      });
    }
  });

  // SAFETY CHECK: Verify no PII remains after anonymization
  const verificationResult = verifyAnonymization(anonymizedText);
  if (!verificationResult.isSafe) {
    throw new Error(`SECURITY: Potential personal data detected after anonymization: ${verificationResult.risks.join(', ')}. Please review your document and remove or mask sensitive information before uploading.`);
  }

  return {
    anonymizedText,
    detectedPatterns
  };
}

/**
 * Escapes special regex characters in a string
 */
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Final safety verification to ensure no personal data remains
 * This is a defense-in-depth measure against regex pattern gaps
 */
function verifyAnonymization(text: string): { isSafe: boolean; risks: string[] } {
  const risks: string[] = [];
  
  // Quick checks for common PII patterns that might have been missed
  const riskPatterns = [
    { pattern: /\b\d{8}[A-Za-z]\b/g, risk: "potential DNI" },
    { pattern: /\b[XYZ]\d{7}[A-Za-z]\b/gi, risk: "potential NIE" },
    { pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/gi, risk: "potential email" },
    { pattern: /\b[6789]\d{8}\b/g, risk: "potential phone number" },
    { pattern: /\bES\d{22}\b/gi, risk: "potential IBAN" },
    // Look for sequences that might be names (proper nouns followed by common contract terms)
    { pattern: /\b[A-Z][a-z]{2,}\s+[A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})?\b(?=\s*,|\s*domiciliado|\s*vecino|\s*mayor)/g, risk: "potential name" },
    // Check for detailed addresses
    { pattern: /(?:Calle|Avenida|Plaza)\s+[^,]{10,50}\s+\d+/gi, risk: "potential address" }
  ];
  
  riskPatterns.forEach(({ pattern, risk }) => {
    const matches = text.match(pattern);
    if (matches && matches.length > 0) {
      // Filter out our replacement tokens
      const realMatches = matches.filter(match => 
        !match.startsWith('[') || !match.endsWith(']')
      );
      if (realMatches.length > 0) {
        risks.push(`${risk} (${realMatches.length} occurrences)`);
      }
    }
  });
  
  return {
    isSafe: risks.length === 0,
    risks
  };
}

const SPANISH_RENTAL_LAW_CONTEXT = `
CONTEXTO LEGAL ESPAÑOL PARA CONTRATOS DE ALQUILER (2024):

LEGISLACIÓN APLICABLE:
- Ley de Arrendamientos Urbanos (LAU)
- Ley 12/2023 de 24 de mayo
- Código Civil

REQUISITOS OBLIGATORIOS:

1. DURACIÓN DEL CONTRATO:
- Mínimo 5 años para personas físicas
- Mínimo 7 años para personas jurídicas
- Prórroga automática anual hasta cumplir el mínimo
- Después del período mínimo: 3 años adicionales automáticos salvo renuncia

2. FIANZA Y DEPÓSITOS:
- Fianza: 1 mes para viviendas sin amueblar, 2 meses para amuebladas
- Depósito en el Instituto de la Vivienda de la Comunidad Autónoma
- Devolución en 30 días tras finalización

3. MÉTODOS DE PAGO:
- PROHIBIDO pago en efectivo desde 2024
- Obligatorio pago electrónico/transferencia
- Documentación de todos los pagos

4. INCREMENTOS DE RENTA:
- Máximo 3% anual en 2024
- No se pueden aplicar en contratos de zonas tensionadas sin justificación
- Nuevo índice de referencia desde 2025

5. RESCISIÓN:
- Arrendatario: 30 días de preaviso después de 6 meses
- Arrendador: 4 meses de preaviso, solo por causas tasadas
- Inquilinos vulnerables: protección adicional

6. CONTENIDO OBLIGATORIO:
- Datos completos de las partes
- Descripción detallada del inmueble con referencia catastral
- Duración del contrato y condiciones de renovación
- Renta mensual y forma de pago
- Fianza y condiciones de devolución
- Distribución de gastos e impuestos
- Obligaciones de mantenimiento

7. GASTOS DE GESTIÓN:
- Corren a cargo del arrendador
- Prohibido repercutir en el inquilino

INFRACCIONES GRAVES:
- Contratos por debajo del mínimo legal
- Exigir pagos en efectivo
- No depositar la fianza
- Incrementos de renta ilegales
- Cláusulas abusivas

CLÁUSULAS NULAS:
- Renuncia a derechos del inquilino
- Fianzas superiores a lo legal
- Gastos de comunidad o IBI a cargo del inquilino (salvo pacto expreso)
- Prohibición de subarrendamiento total
`;

export async function analyzeContract(contractText: string): Promise<ContractAnalysisResult> {
  try {
    console.log("Starting contract analysis with text length:", contractText.length);
    
    // PHASE 1: LOCAL ANONYMIZATION - Remove personal data for GDPR compliance
    console.log("Phase 1: Anonymizing personal data locally...");
    const anonymizationResult = anonymizeContractText(contractText);
    
    // Log what was anonymized for transparency
    console.log("Anonymization completed:");
    anonymizationResult.detectedPatterns.forEach(pattern => {
      console.log(`- ${pattern.type}: ${pattern.count} occurrence(s) → ${pattern.replacement}`);
    });
    
    const anonymizedText = anonymizationResult.anonymizedText;
    console.log("Text anonymized successfully. Safe to send to external API.");
    console.log("Anonymized text length:", anonymizedText.length);
    
    // PHASE 2: AI LEGAL ANALYSIS - Send only anonymized text to ChatGPT
    console.log("Phase 2: Sending anonymized text to ChatGPT for legal analysis...");
    
    const prompt = `
Eres un experto abogado especializado en derecho inmobiliario español. Analiza el siguiente contrato de alquiler de vivienda ANONIMIZADO y evalúa su cumplimiento con la legislación española vigente en 2024.

NOTA IMPORTANTE: Este contrato ha sido anonimizado para proteger datos personales según GDPR. 
Los términos como [NOMBRE_PERSONA], [DIRECCION], [DOCUMENTO_ID], etc. representan datos personales reales que han sido reemplazados.

${SPANISH_RENTAL_LAW_CONTEXT}

CONTRATO ANONIMIZADO A ANALIZAR:
${anonymizedText}

INSTRUCCIONES:
Analiza el contrato y proporciona una respuesta en formato JSON con la siguiente estructura:

{
  "isValid": boolean,
  "score": number (0-100),
  "summary": "string - resumen ejecutivo del análisis",
  "legalCompliance": {
    "durationCompliance": boolean,
    "depositCompliance": boolean,
    "paymentMethodCompliance": boolean,
    "terminationClauseCompliance": boolean,
    "rentIncreaseCompliance": boolean
  },
  "issues": [
    {
      "type": "error|warning|info",
      "category": "string",
      "description": "string",
      "article": "string - referencia legal",
      "suggestion": "string"
    }
  ],
  "recommendations": ["array de strings con recomendaciones"]
}

CRITERIOS DE EVALUACIÓN:
- ERROR: Incumplimiento grave de la ley (score -20 puntos cada uno)
- WARNING: Posibles problemas o cláusulas mejorables (score -10 puntos cada uno)
- INFO: Sugerencias de mejora sin impacto legal (score -5 puntos cada uno)

Score base: 100 puntos
isValid: true si score >= 70 y no hay errores críticos

Sé específico en las referencias legales y proporciona sugerencias constructivas.
`;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "Eres un experto abogado especializado en derecho inmobiliario español. Analiza contratos de alquiler anonimizados cumpliendo GDPR. Responde únicamente en formato JSON válido."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 2000
    });

    const analysisResult = JSON.parse(response.choices[0].message.content || '{}');

    console.log("Phase 2: OpenAI legal analysis completed successfully");

    // Add anonymization info to the summary for transparency
    const anonymizationSummary = anonymizationResult.detectedPatterns.length > 0 
      ? `\n\n✅ PRIVACIDAD: Se han anonimizado ${anonymizationResult.detectedPatterns.length} tipos de datos personales para cumplir con GDPR.`
      : `\n\n✅ PRIVACIDAD: No se detectaron datos personales sensibles en el contrato.`;
    
    // Validar y estructurar la respuesta
    return {
      isValid: analysisResult.isValid || false,
      score: Math.max(0, Math.min(100, analysisResult.score || 0)),
      issues: analysisResult.issues || [],
      recommendations: analysisResult.recommendations || [],
      summary: (analysisResult.summary || "Análisis completado") + anonymizationSummary,
      legalCompliance: {
        durationCompliance: analysisResult.legalCompliance?.durationCompliance || false,
        depositCompliance: analysisResult.legalCompliance?.depositCompliance || false,
        paymentMethodCompliance: analysisResult.legalCompliance?.paymentMethodCompliance || false,
        terminationClauseCompliance: analysisResult.legalCompliance?.terminationClauseCompliance || false,
        rentIncreaseCompliance: analysisResult.legalCompliance?.rentIncreaseCompliance || false,
      }
    };

  } catch (error) {
    console.error("Error analyzing contract:", error);
    throw new Error("Failed to analyze contract: " + (error instanceof Error ? error.message : 'Unknown error'));
  }
}

export async function extractTextFromFile(filePath: string, originalName?: string): Promise<string> {
  try {
    // Use original filename if provided, otherwise use the file path
    const fileName = originalName || filePath;
    const fileExtension = path.extname(fileName).toLowerCase();
    
    if (fileExtension === '.txt') {
      const content = await fs.readFile(filePath, 'utf-8');
      return content;
    } else if (fileExtension === '.pdf') {
      // Extract text from PDF using pdfjs-dist
      try {
        // Import pdfjs-dist for Node.js environment
        const pdfjsLib = await import('pdfjs-dist');
        
        // Configure for Node.js environment to prevent worker warnings
        if (pdfjsLib.GlobalWorkerOptions) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = '';
        }
        
        // Read the PDF file
        const dataBuffer = await fs.readFile(filePath);
        const data = new Uint8Array(dataBuffer);
        
        // Load the PDF document
        const loadingTask = pdfjsLib.getDocument({ data, useSystemFonts: true });
        const pdfDoc = await loadingTask.promise;
        
        let fullText = '';
        
        // Extract text from all pages
        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
          try {
            const page = await pdfDoc.getPage(pageNum);
            const textContent = await page.getTextContent();
            
            const pageText = textContent.items
              .map((item: any) => item.str || '')
              .join(' ');
            
            if (pageText.trim()) {
              fullText += pageText + '\n\n';
            }
          } catch (pageError) {
            console.warn(`Error processing page ${pageNum}:`, pageError);
          }
        }
        
        if (!fullText || fullText.trim().length === 0) {
          throw new Error("No se pudo extraer texto del archivo PDF. El archivo puede estar protegido, contener solo imágenes o estar dañado.");
        }
        
        return fullText.trim();
      } catch (pdfError) {
        console.error("PDF processing error:", pdfError);
        throw new Error("Error procesando el archivo PDF. Por favor, asegúrate de que el archivo no esté protegido y contenga texto extraíble.");
      }
    } else {
      throw new Error("Unsupported file format. Please upload a .txt or .pdf file.");
    }
  } catch (error) {
    console.error("Error extracting text from file:", error);
    throw error;
  }
}