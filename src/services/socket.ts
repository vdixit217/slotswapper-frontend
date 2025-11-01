import { io, Socket } from 'socket.io-client';
import { authService } from './auth';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5005';

let socket: Socket | null = null;

export const socketService = {
  connect: () => {
    const token = authService.getToken();
    if (!token) return;

    socket = io(SOCKET_URL, {
      auth: {
        token,
      },
    });

    socket.on('connect', () => {
      console.log('✅ Connected to WebSocket server');
    });

    socket.on('disconnect', () => {
      console.log('❌ Disconnected from WebSocket server');
    });

    socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error.message);
    });

    return socket;
  },

  disconnect: () => {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  },

  onSwapNotification: (callback: (notification: any) => void) => {
    if (socket) {
      socket.on('swap_notification', callback);
    }
  },

  offSwapNotification: () => {
    if (socket) {
      socket.off('swap_notification');
    }
  },

  getSocket: () => socket,
};

