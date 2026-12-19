import { TokenManager } from './api';
import { io, Socket } from 'socket.io-client';

export interface SocketEvents {
  'metrics-update': (data: {
    threatsBlocked: number;
    activeMonitors: number;
    criticalAlerts: number;
    timestamp: string;
  }) => void;
  'health-update': (data: {
    cpu: number;
    memory: number;
    network: number;
    storage: number;
    timestamp: string;
  }) => void;
  'threat-detected': (threat: {
    id: number;
    type: string;
    severity: string;
    source: string;
    time: string;
    status: string;
    description?: string;
  }) => void;
  'threat-acknowledged': (data: { threatId: number; status: string }) => void;
}

class WebSocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<Function>> = new Map();
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor() {
    this.connect();
  }

  private connect(): void {
    const WEBSOCKET_URL = import.meta.env.VITE_WEBSOCKET_URL || 'http://localhost:5003';

    this.socket = io(WEBSOCKET_URL, {
      autoConnect: true,
      withCredentials: true,
      auth: (cb) => cb({ token: TokenManager.getToken() }),
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('WebSocket connected:', this.socket?.id);
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.emit('connected', this.socket?.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      this.isConnected = false;
      this.emit('disconnected', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      this.reconnectAttempts++;
      this.emit('error', error);
    });

    // Setup listeners for all socket events
    this.socket.onAny((eventName, ...args) => {
      this.emit(eventName, ...args);
    });
  }

  public on<K extends keyof SocketEvents>(event: K, callback: SocketEvents[K]): void;
  public on(event: string, callback: Function): void;
  public on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  public off<K extends keyof SocketEvents>(event: K, callback: SocketEvents[K]): void;
  public off(event: string, callback: Function): void;
  public off(event: string, callback: Function): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(callback);
      if (eventListeners.size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  public emit(event: string, ...args: any[]): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(...args);
        } catch (error) {
          console.error(`Error in WebSocket event handler for ${event}:`, error);
        }
      });
    }
  }

  public send(event: string, data?: any): void {
    if (this.socket && this.isConnected) {
      this.socket.emit(event, data);
    } else {
      console.warn('WebSocket not connected. Cannot send event:', event);
    }
  }

  public acknowledgeThreat(threatId: number): void {
    this.send('acknowledge-threat', threatId);
  }

  public getConnectionStatus(): {
    connected: boolean;
    socketId?: string;
    reconnectAttempts: number;
  } {
    const status = {
      connected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
    } as {
      connected: boolean;
      socketId?: string;
      reconnectAttempts: number;
    };

    if (this.socket?.id) {
      status.socketId = this.socket.id;
    }

    return status;
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.listeners.clear();
    }
  }

  public reconnect(): void {
    if (this.socket) {
      this.socket.connect();
    } else {
      this.connect();
    }
  }
}

// Create singleton instance
const webSocketService = new WebSocketService();

export default webSocketService;
