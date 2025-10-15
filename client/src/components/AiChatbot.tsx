import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { AiChatConversationWithMessages, AiChatMessage, PropertyWithOwner } from "@shared/schema";
import { 
  Bot, 
  Send, 
  MessageCircle,
  Sparkles,
  Home,
  Euro,
  MapPin,
  Bed,
  Bath,
  Square,
  Plus,
  X
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface AiChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PropertyCard {
  id: string;
  title: string;
  city: string;
  surface: number;
  bedrooms: number;
  bathrooms: number;
  expectedRent: string;
  currentState: string;
}

export function AiChatbot({ isOpen, onClose }: AiChatbotProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const [currentInput, setCurrentInput] = useState("");
  const [currentConversation, setCurrentConversation] = useState<AiChatConversationWithMessages | null>(null);
  const [referencedProperties, setReferencedProperties] = useState<PropertyWithOwner[]>([]);

  // Get user's conversations
  const { data: conversations = [], isLoading: loadingConversations } = useQuery({
    queryKey: ['/api/ai-chat/conversations'],
    enabled: !!user && isOpen,
  });

  // Type conversations safely
  const typedConversations = conversations as any[];

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [currentConversation?.messages]);

  // Load referenced properties when conversation changes
  useEffect(() => {
    if (currentConversation?.messages) {
      const allPropertyRefs = currentConversation.messages
        .filter(msg => msg.role === 'assistant' && msg.propertyReferences && msg.propertyReferences.length > 0)
        .flatMap(msg => msg.propertyReferences || []);
      
      const uniquePropertyIds = Array.from(new Set(allPropertyRefs));
      
      if (uniquePropertyIds.length > 0) {
        loadReferencedProperties(uniquePropertyIds);
      } else {
        setReferencedProperties([]);
      }
    }
  }, [currentConversation?.messages]);

  const loadReferencedProperties = async (propertyIds: string[]) => {
    try {
      const response = await apiRequest('GET', `/api/ai-chat/properties?ids=${propertyIds.join(',')}`);
      setReferencedProperties(response as unknown as PropertyWithOwner[]);
    } catch (error) {
      console.error('Error loading referenced properties:', error);
    }
  };

  // Start new conversation
  const startConversationMutation = useMutation({
    mutationFn: async (message: string) => {
      return await apiRequest('POST', '/api/ai-chat/conversations', { message });
    },
    onSuccess: (data) => {
      setCurrentConversation(data as unknown as AiChatConversationWithMessages);
      setCurrentInput("");
      queryClient.invalidateQueries({ queryKey: ['/api/ai-chat/conversations'] });
      toast({
        title: "¡Conversation iniciada!",
        description: "El asistente AI está aquí para ayudarte con consultas sobre propiedades.",
      });
    },
    onError: (error) => {
      console.error("Error starting AI conversation:", error);
      toast({
        title: "Error",
        description: "No se pudo iniciar la conversación con el asistente AI.",
        variant: "destructive",
      });
    }
  });

  // Send message to current conversation
  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      if (!currentConversation) throw new Error("No conversation selected");
      return await apiRequest('POST', `/api/ai-chat/conversations/${currentConversation.id}/messages`, { message });
    },
    onSuccess: (data: any) => {
      if (currentConversation) {
        setCurrentConversation({
          ...currentConversation,
          messages: [...currentConversation.messages, data.userMessage, data.aiMessage]
        });
      }
      setCurrentInput("");
    },
    onError: (error) => {
      console.error("Error sending message:", error);
      toast({
        title: "Error",
        description: "No se pudo enviar el mensaje.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInput.trim()) return;

    if (currentConversation) {
      sendMessageMutation.mutate(currentInput);
    } else {
      startConversationMutation.mutate(currentInput);
    }
  };

  const selectConversation = async (conversationId: string) => {
    try {
      const conversation = await apiRequest('GET', `/api/ai-chat/conversations/${conversationId}`);
      setCurrentConversation(conversation as unknown as AiChatConversationWithMessages);
    } catch (error) {
      console.error("Error loading conversation:", error);
      toast({
        title: "Error",
        description: "No se pudo cargar la conversación.",
        variant: "destructive",
      });
    }
  };

  const startNewConversation = () => {
    setCurrentConversation(null);
    setReferencedProperties([]);
    setCurrentInput("");
  };

  const formatPropertyPrice = (price: string | number) => {
    const numPrice = typeof price === 'string' ? parseFloat(price) : price;
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(numPrice);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl h-[80vh] flex flex-col bg-white dark:bg-gray-900 border shadow-2xl">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Bot className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold">Asistente AI de Wivobe</CardTitle>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Consultas instantáneas sobre propiedades
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {currentConversation && (
              <Button
                variant="outline"
                size="sm"
                onClick={startNewConversation}
                className="flex items-center space-x-1"
                data-testid="button-new-conversation"
              >
                <Plus className="h-4 w-4" />
                <span>Nueva</span>
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="button-close-chatbot"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <div className="flex-1 flex min-h-0">
          {/* Conversations sidebar */}
          <div className="w-80 border-r bg-gray-50 dark:bg-gray-800/50 flex flex-col">
            <div className="p-4 border-b">
              <h3 className="font-medium text-sm text-gray-700 dark:text-gray-300">
                Conversaciones recientes
              </h3>
            </div>
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-1">
                {loadingConversations ? (
                  <div className="p-4 text-center text-gray-500">
                    Cargando...
                  </div>
                ) : typedConversations.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">
                    No hay conversaciones aún.
                    <br />
                    ¡Inicia una nueva consulta!
                  </div>
                ) : (
                  typedConversations.map((conv: any) => (
                    <button
                      key={conv.id}
                      onClick={() => selectConversation(conv.id)}
                      className={`w-full p-3 text-left rounded-lg transition-colors ${
                        currentConversation?.id === conv.id
                          ? 'bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'
                      }`}
                      data-testid={`conversation-${conv.id}`}
                    >
                      <div className="flex items-start space-x-2">
                        <MessageCircle className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {conv.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {conv.updatedAt && formatDistanceToNow(new Date(conv.updatedAt), {
                              addSuffix: true,
                              locale: es
                            })}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Main chat area */}
          <div className="flex-1 flex flex-col">
            {currentConversation ? (
              <>
                {/* Chat messages */}
                <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
                  <div className="space-y-4">
                    {currentConversation.messages.map((message: AiChatMessage, index: number) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-3 ${
                            message.role === 'user'
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                          }`}
                        >
                          {message.role === 'assistant' && (
                            <div className="flex items-center space-x-2 mb-2">
                              <Sparkles className="h-4 w-4 text-blue-500" />
                              <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                Asistente AI
                              </span>
                            </div>
                          )}
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          <div className="flex justify-end mt-2">
                            <span className="text-xs opacity-70">
                              {message.createdAt && formatDistanceToNow(new Date(message.createdAt), {
                                addSuffix: true,
                                locale: es
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {(startConversationMutation.isPending || sendMessageMutation.isPending) && (
                      <div className="flex justify-start">
                        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
                          <div className="flex items-center space-x-2">
                            <Sparkles className="h-4 w-4 text-blue-500 animate-pulse" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              El asistente está pensando...
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>

                {/* Referenced properties */}
                {referencedProperties.length > 0 && (
                  <>
                    <Separator />
                    <div className="p-4 bg-gray-50 dark:bg-gray-800/50">
                      <h4 className="text-sm font-medium mb-3 flex items-center space-x-2">
                        <Home className="h-4 w-4" />
                        <span>Propiedades mencionadas</span>
                      </h4>
                      <div className="grid grid-cols-1 gap-3">
                        {referencedProperties.map((property) => (
                          <Card key={property.id} className="p-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h5 className="font-medium text-sm mb-1">{property.title}</h5>
                                <div className="flex items-center space-x-4 text-xs text-gray-600 dark:text-gray-400">
                                  <div className="flex items-center space-x-1">
                                    <MapPin className="h-3 w-3" />
                                    <span>{property.city}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <Square className="h-3 w-3" />
                                    <span>{property.surface}m²</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <Bed className="h-3 w-3" />
                                    <span>{property.bedrooms}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <Bath className="h-3 w-3" />
                                    <span>{property.bathrooms}</span>
                                  </div>
                                </div>
                                <div className="mt-2 flex items-center justify-between">
                                  <Badge variant="secondary" className="text-xs">
                                    {property.currentState.replace('-', ' ')}
                                  </Badge>
                                  <div className="flex items-center space-x-1 font-medium text-green-600 dark:text-green-400">
                                    <Euro className="h-3 w-3" />
                                    <span className="text-sm">
                                      {formatPropertyPrice(property.expectedRent)}/mes
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              // Welcome screen
              <div className="flex-1 flex items-center justify-center p-8">
                <div className="text-center max-w-md">
                  <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-full w-16 h-16 mx-auto mb-4">
                    <Bot className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">
                    ¡Hola! Soy tu asistente de propiedades
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Puedo ayudarte a encontrar propiedades, calcular rentabilidad,
                    y responder preguntas sobre inversiones inmobiliarias.
                  </p>
                  <div className="text-left bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                    <p className="text-sm font-medium mb-2">Ejemplos de consultas:</p>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      <li>• "Busco un piso en Madrid para reformar"</li>
                      <li>• "¿Qué propiedades tienen mejor rentabilidad?"</li>
                      <li>• "Quiero invertir 50.000€, ¿qué opciones tengo?"</li>
                      <li>• "Propiedades con 2 habitaciones en Barcelona"</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Input form */}
            <div className="border-t p-4">
              <form onSubmit={handleSubmit} className="flex space-x-2">
                <Input
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={
                    currentConversation
                      ? "Continúa la conversación..."
                      : "Pregunta sobre propiedades, inversiones, rentabilidad..."
                  }
                  disabled={startConversationMutation.isPending || sendMessageMutation.isPending}
                  className="flex-1"
                  data-testid="input-ai-message"
                />
                <Button
                  type="submit"
                  disabled={
                    !currentInput.trim() ||
                    startConversationMutation.isPending ||
                    sendMessageMutation.isPending
                  }
                  data-testid="button-send-ai-message"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}