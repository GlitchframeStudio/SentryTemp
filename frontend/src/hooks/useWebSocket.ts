import { TokenManager } from '../services/api';
import { useEffect, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

export interface WebSocketMessage {
  type: string;
  data: any;
  [key: string]: any; // Allow indexing
}

export function useWebSocket(url: string) {
  const [data, setData] = useState<WebSocketMessage | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  // Memoize sendMessage function for better performance
  const sendMessage = useCallback((event: string, payload: any) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit(event, payload);
    } else {
      console.warn('Socket.IO is not connected');
    }
  }, []);

  useEffect(() => {
    // Determine the base URL for the socket
    // If url is ws://domain/ws/dashboard, extract just domain mapping
    let baseUrl = url;
    if (url.startsWith('ws://') || url.startsWith('wss://')) {
      baseUrl = url.replace(/^ws/, 'http');
    }
    baseUrl = baseUrl.replace(/\/ws\/dashboard$/, '');

    const socket = io(baseUrl, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
      auth: (cb) => cb({ token: TokenManager.getToken() }),
      reconnectionDelayMax: 5000,
    });

    socket.on('connect', () => {
      console.log('Socket.IO connected:', baseUrl);
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Socket.IO disconnected:', baseUrl);
      setIsConnected(false);
    });

    // Universal listener mapping for Dashboard compatibility
    const eventsToListen = [
      'metrics-update',
      'health-update',
      'system-metrics',
      'threat-detected',
      'threat_update',
      'threat-acknowledged',
      'file-activity'
    ];

    eventsToListen.forEach((eventName) => {
      socket.on(eventName, (payload) => {
        setData({
          type: eventName,
          data: payload,
          ...payload
        });
      });
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [url]);

  return { data, isConnected, sendMessage };
}

