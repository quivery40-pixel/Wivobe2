import { useState, useEffect, useRef, useCallback, memo, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useWebSocket, type WebSocketMessage } from "@/hooks/useWebSocket";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { MessageWithDetails, User } from "@shared/schema";
import { 
  MessageCircle, 
  Send, 
  X, 
  Phone, 
  Mail,
  Clock,
  Shield,
  ShieldCheck
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

// Mobile-safe date formatting with fallback
function safeDateFormat(date: Date): string {
  try {
    return formatDistanceToNow(date, {
      addSuffix: true,
      locale: es,
    });
  } catch (error) {
    console.warn('Date formatting failed, using fallback:', error);
    try {
      // Fallback without locale
      return formatDistanceToNow(date, { addSuffix: true });
    } catch (fallbackError) {
      console.warn('Date formatting fallback failed:', fallbackError);
      // Simple fallback
      return date.toLocaleString();
    }
  }
}

interface ChatComponentProps {
  propertyId: string;
  otherUser: User;
  isOwner: boolean;
  initialOpen?: boolean; // Optional prop to open chat immediately
}

export default function ChatComponent({ propertyId, otherUser, isOwner, initialOpen = false }: ChatComponentProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [newMessage, setNewMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Sync internal state with initialOpen prop changes (only when prop changes, not internal state)
  useEffect(() => {
    setIsOpen(initialOpen);
  }, [initialOpen]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Mark as read mutation - defined early to avoid closure issues
  const markAsReadMutation = useMutation({
    mutationFn: async ({ propertyId, senderId }: { propertyId: string; senderId: string }) => {
      return apiRequest('POST', '/api/messages/mark-read', {
        propertyId,
        senderId
      });
    }
  });

  // Stable reference to mark as read function
  const markAsRead = useCallback((propertyId: string, senderId: string) => {
    markAsReadMutation.mutate({ propertyId, senderId });
  }, [markAsReadMutation.mutate]);

  // Handle real-time messages via WebSocket - memoized for better performance
  const handleWebSocketMessage = useCallback((wsMessage: WebSocketMessage) => {
    if (wsMessage.propertyId === propertyId) {
      if (wsMessage.type === 'new_message' && wsMessage.senderId === otherUser.id) {
        // Refresh messages when we receive a new message from this conversation
        queryClient.invalidateQueries({ queryKey: ['/api/messages', propertyId, otherUser.id] });
        // Also refresh conversations list to update unread counts
        queryClient.invalidateQueries({ queryKey: ['/api/messages/conversations'] });
        // Mark messages as read if chat is open
        if (isOpen) {
          markAsRead(propertyId, otherUser.id);
        }
      } else if (wsMessage.type === 'typing' && wsMessage.senderId === otherUser.id) {
        // Handle typing indicator
        const isTypingValue = wsMessage.isTyping ?? false;
        setOtherUserTyping(isTypingValue);
        if (isTypingValue) {
          // Auto-clear typing indicator after 3 seconds
          setTimeout(() => setOtherUserTyping(false), 3000);
        }
      } else if (wsMessage.type === 'messages_read' && wsMessage.readById === otherUser.id) {
        // Handle read receipts - refresh to show read status
        queryClient.invalidateQueries({ queryKey: ['/api/messages', propertyId, otherUser.id] });
      }
    }
  }, [propertyId, otherUser.id, queryClient, isOpen, markAsRead]);

  const { isConnected } = useWebSocket(handleWebSocketMessage);
  
  // Detect mobile devices for better typing indicator UX - moved early to prevent TDZ
  const isMobile = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
           (window.innerWidth <= 768);
  }, []);
  
  // Monitor WebSocket connection for real-time updates and clean up typing indicator
  useEffect(() => {
    if (!isConnected) {
      console.log('💬 Chat usando modo de respaldo - las actualizaciones pueden ser más lentas');
      // Clear typing indicator when WebSocket disconnects
      setOtherUserTyping(false);
    }
  }, [isConnected]);

  // Mobile typing indicator fallback using HTTP polling
  useEffect(() => {
    if (!isMobile || !isOpen || isConnected) {
      return; // Only use fallback on mobile when WebSocket is not working
    }

    console.log('📱 Iniciando polling de typing indicator para móvil');
    
    const pollTypingStatus = async () => {
      try {
        const response = await fetch(`/api/messages/typing/${propertyId}/${otherUser.id}`, {
          method: 'GET',
          credentials: 'include',
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.isTyping !== otherUserTyping) {
            setOtherUserTyping(data.isTyping);
            if (data.isTyping) {
              // Auto-clear typing indicator after 5 seconds on mobile
              setTimeout(() => setOtherUserTyping(false), 5000);
            }
          }
        }
      } catch (error) {
        console.warn('Error polling typing status:', error);
      }
    };

    // Poll every 3 seconds when WebSocket is unavailable on mobile (optimized from 2s)
    const pollInterval = setInterval(pollTypingStatus, 3000);
    
    return () => {
      clearInterval(pollInterval);
    };
  }, [isMobile, isOpen, isConnected, propertyId, otherUser.id, otherUserTyping]);

  // Typing indicator mutation
  const typingMutation = useMutation({
    mutationFn: async ({ isTyping }: { isTyping: boolean }) => {
      return apiRequest('POST', '/api/messages/typing', {
        propertyId,
        receiverId: otherUser.id,
        isTyping
      });
    }
  });


  const { data: messages = [], isLoading } = useQuery<MessageWithDetails[]>({
    queryKey: ['/api/messages', propertyId, otherUser.id],
    enabled: isOpen && !!user && !!otherUser.id,
    retry: false,
    // Optimized polling: 8 seconds when WebSocket disconnected (reduced from 5s to lower server load)
    refetchInterval: isConnected ? false : 8000,
    refetchIntervalInBackground: false,
    // Only refetch on window focus when WebSocket is disconnected to avoid redundant fetches
    refetchOnWindowFocus: !isConnected,
    staleTime: 3000, // Increased from 1s to 3s to reduce unnecessary refetches
  });


  // Handle typing indicator with mobile optimizations
  const handleTyping = useCallback((value: string) => {
    setNewMessage(value);

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Send typing indicator if not already typing
    if (!isTyping && value.length > 0) {
      setIsTyping(true);
      // Try WebSocket first, with HTTP fallback for mobile reliability
      if (isConnected) {
        typingMutation.mutate({ isTyping: true });
      } else {
        // Force HTTP request when WebSocket is not available
        console.log('📱 Usando HTTP fallback para typing indicator');
        typingMutation.mutate({ isTyping: true });
      }
    }

    // Set timeout to stop typing indicator - longer timeout for mobile
    if (value.length > 0) {
      const timeout = isMobile ? 4000 : 2000; // 4 seconds on mobile, 2 on desktop
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        if (isConnected || !isMobile) {
          typingMutation.mutate({ isTyping: false });
        } else {
          // Ensure HTTP fallback for mobile
          console.log('📱 Deteniendo typing indicator via HTTP en móvil');
          typingMutation.mutate({ isTyping: false });
        }
      }, timeout);
    } else {
      // Stop typing immediately if message is empty
      setIsTyping(false);
      typingMutation.mutate({ isTyping: false });
    }
  }, [isTyping, typingMutation, isConnected, isMobile]);

  // Mark messages as read when chat opens
  useEffect(() => {
    if (isOpen && messages.length > 0) {
      const unreadMessages = messages.filter(m => m.senderId === otherUser.id && !m.isRead);
      if (unreadMessages.length > 0) {
        markAsReadMutation.mutate({
          propertyId,
          senderId: otherUser.id
        });
      }
    }
  }, [isOpen, messages, otherUser.id, propertyId, markAsReadMutation]);

  // Cleanup typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      console.log('🚀 Sending message:', {
        propertyId,
        receiverId: otherUser.id,
        contentLength: content.length,
        contentPreview: content.substring(0, 50)
      });
      
      setIsProcessing(true);
      
      try {
        const response = await apiRequest('POST', '/api/messages', {
          propertyId,
          receiverId: otherUser.id,
          content,
        });
        console.log('✅ Message sent successfully:', response);
        return response;
      } catch (error) {
        console.error('❌ Error sending message:', error);
        throw error;
      } finally {
        setIsProcessing(false);
      }
    },
    onSuccess: () => {
      console.log('✅ Message mutation onSuccess triggered');
      setNewMessage('');
      queryClient.invalidateQueries({ queryKey: ['/api/messages', propertyId, otherUser.id] });
      // Also refresh conversations list
      queryClient.invalidateQueries({ queryKey: ['/api/messages/conversations'] });
    },
    onError: (error) => {
      console.error('❌ Message mutation onError triggered:', error);
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Debes estar autenticado para enviar mensajes.",
          variant: "destructive",
        });
        return;
      }
      
      toast({
        title: "Error",
        description: "No se pudo enviar el mensaje. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });


  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      // Find the actual scrollable div inside ScrollArea component
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  const getInitials = useCallback((firstName?: string | null, lastName?: string | null) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
  }, []);

  const handleStartChat = useCallback(() => {
    setIsOpen(!isOpen);
  }, [isOpen]);

  const handleSendMessage = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    console.log('📝 handleSendMessage called:', {
      newMessage,
      trimmed: newMessage.trim(),
      length: newMessage.trim().length
    });
    
    if (!newMessage.trim()) {
      console.log('⚠️ Empty message, not sending');
      return;
    }
    
    console.log('✉️ Calling sendMessageMutation.mutate');
    sendMessageMutation.mutate(newMessage.trim());
  }, [newMessage, sendMessageMutation]);

  if (!user) return null;

  return (
    <div className="space-y-4">
      {/* Contact Options - Only show if chat is not open or not initially opened */}
      {!isOpen && !initialOpen && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageCircle className="h-5 w-5" />
              <span>Contactar con {isOwner ? 'el inversor' : 'el propietario'}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-4">
              <Avatar>
                <AvatarImage src={otherUser.profileImageUrl ?? undefined} />
                <AvatarFallback>{getInitials(otherUser.firstName, otherUser.lastName)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium" data-testid="text-other-user-name">
                  {otherUser.firstName} {otherUser.lastName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isOwner ? 'Inversor interesado' : 'Propietario verificado'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {/* Email Contact */}
              {otherUser.email && (
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => window.open(`mailto:${otherUser.email}`, '_blank')}
                  data-testid="button-email-contact"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  {otherUser.email}
                </Button>
              )}

              {/* Phone Contact */}
              {otherUser.phone && (
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => window.open(`tel:${otherUser.phone}`, '_blank')}
                  data-testid="button-phone-contact"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  {otherUser.phone}
                </Button>
              )}

              {/* Live Chat */}
              <Button
                className="w-full"
                onClick={handleStartChat}
                data-testid="button-toggle-chat"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Chat Privado
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="h-96">
          <CardHeader className="flex flex-row items-center justify-between py-3">
            <div className="flex items-center space-x-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={otherUser.profileImageUrl ?? undefined} />
                <AvatarFallback className="text-xs">
                  {getInitials(otherUser.firstName, otherUser.lastName)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">
                  {otherUser.firstName} {otherUser.lastName}
                </p>
                <p className="text-xs text-muted-foreground">
                  Chat privado sobre esta propiedad
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              data-testid="button-close-chat"
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent className="p-0">
            {/* Messages Area */}
            <ScrollArea ref={scrollAreaRef} className="h-64 p-4">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-2">
                  <MessageCircle className="h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    No hay mensajes aún
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Inicia la conversación enviando un mensaje
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {[...messages].reverse().map((message) => {
                    const isOwnMessage = message.senderId === user.id;
                    
                    return (
                      <div
                        key={message.id}
                        className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                        data-testid={`message-${message.id}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-3 ${
                            isOwnMessage
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-xs opacity-70 flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {safeDateFormat(new Date(message.createdAt || new Date()))}
                              {message.senderId === user.id && (
                                <span className="ml-2 flex items-center">
                                  {message.isRead ? (
                                    <ShieldCheck className="h-3 w-3 text-blue-500" />
                                  ) : (
                                    <Shield className="h-3 w-3 text-gray-400" />
                                  )}
                                </span>
                              )}
                            </p>
                            {!isOwnMessage && !message.isRead && (
                              <Badge variant="secondary" className="text-xs">
                                Nuevo
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
            
            {/* Typing Indicator */}
            {otherUserTyping && (
              <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400 italic flex items-center gap-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                {otherUser.firstName} está escribiendo...
              </div>
            )}

            {/* Message Input */}
            <div className="border-t p-4">
              <form onSubmit={handleSendMessage} className="flex space-x-2">
                <Input
                  placeholder="Escribe tu mensaje..."
                  value={newMessage}
                  onChange={(e) => handleTyping(e.target.value)}
                  disabled={sendMessageMutation.isPending}
                  data-testid="input-message"
                />
                <Button
                  type="submit"
                  disabled={!newMessage.trim() || sendMessageMutation.isPending || isProcessing}
                  data-testid="button-send-message"
                >
                  {(sendMessageMutation.isPending || isProcessing) ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}