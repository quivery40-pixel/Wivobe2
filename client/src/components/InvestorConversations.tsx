import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useWebSocket, type WebSocketMessage } from "@/hooks/useWebSocket";
import { 
  MessageCircle, 
  Clock,
  Shield,
  ShieldCheck,
  Home
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import ChatComponent from "./chat-component";
import type { User as UserType } from "@shared/schema";

interface Conversation {
  propertyId: string;
  otherUser: UserType;
  lastMessage: {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    createdAt: string;
    isRead: boolean;
    property: {
      id: string;
      title: string;
    };
  };
  unreadCount: number;
}

function getInitials(firstName?: string, lastName?: string): string {
  const first = firstName?.[0]?.toUpperCase() || '';
  const last = lastName?.[0]?.toUpperCase() || '';
  return first + last || 'U';
}

export default function InvestorConversations() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [selectedConversation, setSelectedConversation] = useState<{
    propertyId: string;
    otherUser: UserType;
  } | null>(null);

  // Handle real-time conversation updates via WebSocket
  const handleWebSocketMessage = (wsMessage: WebSocketMessage) => {
    if (wsMessage.type === 'new_message') {
      // Refresh conversations list when any new message arrives
      queryClient.invalidateQueries({ queryKey: ['/api/messages/conversations'] });
    }
  };

  const { isConnected } = useWebSocket(handleWebSocketMessage);

  const { data: conversations = [], isLoading, error } = useQuery<Conversation[]>({
    queryKey: ['/api/messages/conversations'],
    enabled: !!user,
    retry: false,
    // Always use HTTP polling as fallback - more aggressive for reliability
    refetchInterval: 5000, // Poll every 5 seconds for new messages
    refetchOnWindowFocus: true, // Refresh when user returns to tab
    staleTime: 2000, // Consider data stale after 2 seconds
  });
  

  // Show last message preview
  const getPreviewText = (content: string): string => {
    return content.length > 50 ? content.substring(0, 50) + '...' : content;
  };

  if (selectedConversation) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Conversación</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedConversation(null)}
            data-testid="button-back-conversations"
          >
            ← Volver a conversaciones
          </Button>
        </div>
        <ChatComponent
          propertyId={selectedConversation.propertyId}
          otherUser={selectedConversation.otherUser}
          isOwner={false}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <MessageCircle className="h-5 w-5" />
          <h3 className="text-xl font-semibold text-foreground">Mensajes</h3>
          {conversations.length > 0 && (
            <Badge variant="secondary" className="ml-2">
              {conversations.length}
            </Badge>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <ScrollArea className="h-[600px]">
            {isLoading ? (
              <div className="p-4 space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center space-x-3 p-3">
                    <div className="w-10 h-10 bg-muted rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-3 bg-muted rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 p-8">
                <MessageCircle className="h-12 w-12 text-red-500" />
                <div className="space-y-2">
                  <p className="text-sm font-medium">Error al cargar conversaciones</p>
                  <p className="text-xs text-muted-foreground">
                    {error.message || 'Ha ocurrido un error. Inténtalo de nuevo.'}
                  </p>
                </div>
              </div>
            ) : conversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 p-8">
                <MessageCircle className="h-12 w-12 text-muted-foreground" />
                <div className="space-y-2">
                  <p className="text-sm font-medium">No hay conversaciones aún</p>
                  <p className="text-xs text-muted-foreground">
                    Contacta a propietarios desde las propiedades que te interesen
                  </p>
                </div>
              </div>
            ) : (
              <div className="divide-y">
                {conversations.map((conversation) => {
                  const lastMessage = conversation.lastMessage;
                  const isUnread = conversation.unreadCount > 0;
                  const preview = getPreviewText(lastMessage.content);

                  return (
                    <div
                      key={`${conversation.propertyId}-${conversation.otherUser.id}`}
                      className={`p-4 hover:bg-muted/30 cursor-pointer transition-colors ${
                        isUnread ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                      }`}
                      onClick={() => setSelectedConversation(conversation)}
                      data-testid={`conversation-${conversation.propertyId}-${conversation.otherUser.id}`}
                    >
                      <div className="flex items-start space-x-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={conversation.otherUser.profileImageUrl || undefined} />
                          <AvatarFallback className="text-sm">
                            {getInitials(conversation.otherUser.firstName || undefined, conversation.otherUser.lastName || undefined)}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center space-x-2">
                              <p className={`text-sm font-medium truncate ${isUnread ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {conversation.otherUser.firstName} {conversation.otherUser.lastName}
                              </p>
                              <Badge variant="outline" className="text-xs">
                                <Home className="h-3 w-3 mr-1" />
                                Propietario
                              </Badge>
                            </div>
                            {isUnread && (
                              <Badge variant="default" className="text-xs">
                                {conversation.unreadCount}
                              </Badge>
                            )}
                          </div>
                          
                          <p className="text-xs text-muted-foreground mb-2 truncate">
                            📍 {lastMessage.property.title}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <p className={`text-xs truncate flex-1 ${isUnread ? 'font-medium' : ''}`}>
                              {preview}
                            </p>
                            <div className="flex items-center text-xs text-muted-foreground ml-2">
                              <Clock className="h-3 w-3 mr-1" />
                              {formatDistanceToNow(new Date(lastMessage.createdAt), {
                                addSuffix: true,
                                locale: es,
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}