import OpenAI from "openai";
import type { Property, AiChatMessage } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface PropertySearchResult {
  properties: Property[];
  explanation: string;
}

export interface AiChatResponse {
  content: string;
  propertyReferences: string[];
}

/**
 * AI Service for property inquiries and chat responses
 */
export class AIService {
  /**
   * Generate a chat response for property inquiries
   */
  async generateChatResponse(
    userMessage: string,
    conversationHistory: AiChatMessage[],
    availableProperties: Property[]
  ): Promise<AiChatResponse> {
    try {
      // Prepare conversation history for OpenAI
      const messages = [
        {
          role: "system" as const,
          content: `Eres un asistente especializado en propiedades inmobiliarias de Wivobe, una plataforma que conecta propietarios con inversores para reformas y explotación de propiedades.

Tu trabajo es ayudar a usuarios a encontrar propiedades que se ajusten a sus necesidades de inversión y reforma.

Contexto de propiedades disponibles:
${JSON.stringify(availableProperties.map(p => ({
  id: p.id,
  title: p.title,
  city: p.city,
  surface: p.surface,
  bedrooms: p.bedrooms,
  bathrooms: p.bathrooms,
  currentState: p.currentState,
  expectedRent: p.expectedRent,
  description: p.description
})), null, 2)}

Instrucciones:
- Responde en español de manera amigable y profesional
- Ayuda a filtrar y recomendar propiedades basándote en las preferencias del usuario
- Si mencionas propiedades específicas, incluye sus IDs en propertyReferences
- Proporciona información detallada sobre rentabilidad, ubicación y potencial de inversión
- Si no hay propiedades que coincidan exactamente, sugiere alternativas similares
- Mantén un tono conversacional pero informativo

Responde en formato JSON con esta estructura:
{
  "content": "tu respuesta aquí",
  "propertyReferences": ["property-id-1", "property-id-2"]
}`
        },
        // Add conversation history
        ...conversationHistory.slice(-10).map(msg => ({
          role: msg.role as "user" | "assistant",
          content: msg.content
        })),
        {
          role: "user" as const,
          content: userMessage
        }
      ];

      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: messages,
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 1000
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      return {
        content: result.content || "Lo siento, no pude procesar tu consulta. ¿Podrías reformularla?",
        propertyReferences: Array.isArray(result.propertyReferences) ? result.propertyReferences : []
      };

    } catch (error) {
      console.error("Error generating AI chat response:", error);
      return {
        content: "Lo siento, hay un problema técnico. Por favor, inténtalo de nuevo en unos momentos.",
        propertyReferences: []
      };
    }
  }

  /**
   * Generate a conversation title based on the first user message
   */
  async generateConversationTitle(firstMessage: string): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `Genera un título corto (máximo 6 palabras) para una conversación sobre propiedades inmobiliarias basándote en el primer mensaje del usuario. El título debe ser descriptivo y en español.

Responde solo con el título, sin comillas ni explicaciones adicionales.`
          },
          {
            role: "user",
            content: firstMessage
          }
        ],
        temperature: 0.5,
        max_tokens: 50
      });

      return response.choices[0].message.content?.trim() || "Consulta de propiedades";
    } catch (error) {
      console.error("Error generating conversation title:", error);
      return "Consulta de propiedades";
    }
  }

  /**
   * Search and filter properties based on natural language query
   */
  searchPropertiesWithAI(
    query: string,
    properties: Property[]
  ): Property[] {
    // Simple keyword-based filtering for now
    // In a more advanced implementation, we could use embeddings for semantic search
    const keywords = query.toLowerCase().split(' ');
    
    return properties.filter(property => {
      const searchText = [
        property.title,
        property.description,
        property.city,
        property.currentState,
        property.bedrooms?.toString(),
        property.bathrooms?.toString()
      ].join(' ').toLowerCase();

      return keywords.some(keyword => {
        if (keyword.length < 3) return false; // Skip very short words
        return searchText.includes(keyword);
      });
    });
  }
}

export const aiService = new AIService();