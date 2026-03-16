import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      path: '/socket.io',           // must match backend socketio_path
      transports: ['websocket', 'polling'],  // try websocket first
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
      timeout: 10000,
      autoConnect: true,
    });

    socket.on('connect', () => {
      console.log('[WS] Connected to CypherMotive node:', socket?.id);
    });

    socket.on('connect_error', (err) => {
      console.warn('[WS] Connection error:', err.message);
    });

    socket.on('disconnect', (reason) => {
      console.warn('[WS] Disconnected:', reason);
    });
  }
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
