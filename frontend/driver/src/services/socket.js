import { io } from 'socket.io-client';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'https://uber-clone-l9xh.onrender.com';

const socket = io(BASE_URL, {
    autoConnect: false,
    transports: ['websocket'],
});

export default socket;
