
import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/secrets';
import { AccessService } from './AccessService';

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
                origin: (process.env['CORS_ORIGINS'] ||
                    'http://localhost:3000,http://localhost:3001,http://127.0.0.1:3000,http://127.0.0.1:3001')
                    .split(',')
                    .map((o) => o.trim())
                    .filter(Boolean),
                methods: ['GET', 'POST'],
                credentials: true
            }
        });

        // Live telemetry follows the same rule as the API: open on this machine until an
        // admin login exists, then a valid session token is required.
        this.io.use(async (socket, next) => {
            try {
                const header = socket.handshake.headers.authorization;
                const cookieToken = /(?:^|;\s*)SentryTemp_token=([^;]+)/.exec(socket.handshake.headers.cookie || '')?.[1];
                const token =
                    (socket.handshake.auth && (socket.handshake.auth as any).token) ||
                    (header && header.startsWith('Bearer ') ? header.slice(7) : undefined) ||
                    (cookieToken ? decodeURIComponent(cookieToken) : undefined);

                if (!token) {
                    const open = AccessService.isLoopback({ socket: socket.request.socket, ip: socket.handshake.address } as any)
                        && !(await AccessService.isLocked());
                    return open ? next() : next(new Error('Authentication required'));
                }
                jwt.verify(token, getJwtSecret());
                return next();
            } catch {
                return next(new Error('Authentication failed'));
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

        console.log('🔌 SocketService Initialized');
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

