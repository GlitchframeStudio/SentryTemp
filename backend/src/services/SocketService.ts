
import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';

/**
 * Socket Service
 * Handles real-time communication for the application
 */
export class SocketService {
    private static instance: SocketService;
    private io: SocketIOServer | null = null;

    private constructor() { }

    public static getInstance(): SocketService {
        if (!SocketService.instance) {
            SocketService.instance = new SocketService();
        }
        return SocketService.instance;
    }

    /**
     * Initialize Socket.IO with the HTTP server
     */
    public initialize(server: HttpServer): void {
        if (this.io) {
            return;
        }

        this.io = new SocketIOServer(server, {
            cors: {
                origin: ['http://localhost:3000', 'http://localhost:3001'],
                methods: ['GET', 'POST'],
                credentials: true
            }
        });

        this.io.on('connection', (socket: Socket) => {
            console.log('Client connected:', socket.id);
            this.handleConnection(socket);

            socket.on('disconnect', () => {
                console.log('Client disconnected:', socket.id);
                this.cleanupSocket(socket);
            });
        });

        console.log('ðŸ”Œ SocketService Initialized');
    }

    /**
     * Handle individual socket connection
     */
    private handleConnection(socket: Socket): void {
        // Authenticate or register client logic if needed
        // The real updates will occur organically using socketService.broadcast() from OSIService modules.

        // Handle client events
        socket.on('acknowledge-threat', (threatId) => {
            console.log(`Threat ${threatId} acknowledged by client ${socket.id}`);
            // Broadcast the acknowledgment to all clients to keep UI in sync
            this.broadcast('threat-acknowledged', { threatId, status: 'Acknowledged' });
        });
    }

    /**
     * Cleanup resources when a socket disconnects
     */
    private cleanupSocket(socket: Socket): void {
        // Any custom cleanup per socket
    }

    /**
     * Broadcast an event to all connected clients
     */
    public broadcast(event: string, data: any): void {
        if (this.io) {
            this.io.emit(event, data);
        }
    }
}

export const socketService = SocketService.getInstance();

