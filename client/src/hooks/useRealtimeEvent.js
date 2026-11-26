import { useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';

/** Subscribe to a socket event without re-binding on every render. */
export default function useRealtimeEvent(event, handler) {
  const socket = useSocket();
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!socket) return undefined;
    const listener = (payload) => handlerRef.current?.(payload);
    socket.on(event, listener);
    return () => socket.off(event, listener);
  }, [socket, event]);
}
