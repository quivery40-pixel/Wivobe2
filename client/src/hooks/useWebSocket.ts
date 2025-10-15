import { useEffect, useRef, useCallback, useState } from 'react';
import { useAuth } from './useAuth';

export interface WebSocketMessage {
  type: string;
  message?: any;
  propertyId?: string;
  senderId?: string;
  userId?: string;
  isTyping?: boolean;
  readById?: string;
}

export function useWebSocket(onMessage?: (message: WebSocketMessage) => void) {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user } = useAuth();
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const resetAttemptsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const maxReconnectAttempts = 5;
  const onMessageRef = useRef(onMessage);

  // Keep onMessageRef up to date without triggering reconnections
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  const connect = useCallback(() => {
    if (!user?.id || wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      console.log('Connecting to WebSocket:', wsUrl);
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('WebSocket connected - authentication via HTTP session');
        setIsConnected(true);
        reconnectAttemptsRef.current = 0;
        
        // Clear any pending reset timeout
        if (resetAttemptsTimeoutRef.current) {
          clearTimeout(resetAttemptsTimeoutRef.current);
          resetAttemptsTimeoutRef.current = null;
        }
        
        // No need to send auth message - server authenticates using HTTP session cookies
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data) as WebSocketMessage;
          console.log('WebSocket message received:', message);
          
          // Handle authentication success message from server
          if (message.type === 'auth_success') {
            console.log('WebSocket authenticated successfully for user:', message.userId);
            return;
          }
          
          if (onMessageRef.current) {
            onMessageRef.current(message);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      wsRef.current.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        wsRef.current = null;
        setIsConnected(false);
        
        // Don't reconnect if server rejected for authentication (code 1008)
        if (event.code === 1008) {
          console.log('WebSocket connection rejected: Not authenticated');
          return;
        }
        
        // Attempt to reconnect if not manually closed and user is still logged in
        if (event.code !== 1000 && user?.id) {
          if (reconnectAttemptsRef.current < maxReconnectAttempts) {
            reconnectAttemptsRef.current++;
            const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
            
            console.log(`Attempting to reconnect in ${delay}ms (attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts})`);
            
            reconnectTimeoutRef.current = setTimeout(() => {
              connect();
            }, delay);
          } else {
            // Reset attempts after 2 minutes to allow indefinite reconnection
            console.log('Max reconnect attempts reached. Will reset and try again in 2 minutes.');
            resetAttemptsTimeoutRef.current = setTimeout(() => {
              console.log('Resetting reconnect attempts counter');
              reconnectAttemptsRef.current = 0;
              connect();
            }, 120000); // 2 minutes
          }
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    } catch (error) {
      console.error('Error connecting to WebSocket:', error);
    }
  }, [user?.id]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (resetAttemptsTimeoutRef.current) {
      clearTimeout(resetAttemptsTimeoutRef.current);
      resetAttemptsTimeoutRef.current = null;
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnected');
      wsRef.current = null;
    }
    
    setIsConnected(false);
    reconnectAttemptsRef.current = 0;
  }, []);

  const sendMessage = useCallback((message: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, cannot send message');
    }
  }, []);

  // Connect when user is available, disconnect when user logs out
  useEffect(() => {
    if (user?.id) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [user?.id, connect, disconnect]);

  return {
    isConnected,
    sendMessage,
    connect,
    disconnect
  };
}