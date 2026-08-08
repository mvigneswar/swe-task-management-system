import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

// Singleton socket instance — connect once, reuse everywhere
const socket = io(SOCKET_URL, {
  autoConnect: false, // We manually connect after login
});

export default socket;
