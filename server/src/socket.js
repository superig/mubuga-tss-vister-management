import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from './config/env.js';
import User from './models/User.js';

let io = null;

const allowedOrigins = env.clientUrl
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin) || (!env.isProduction && /^http:\/\/localhost:\d+$/.test(origin))) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed'));
      },
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!token) return next(new Error('Authentication required'));
      const payload = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(payload.sub);
      if (!user || !user.isActive) return next(new Error('Account is not active'));
      socket.data.user = { id: String(user._id), role: user.role, fullName: user.fullName };
      return next();
    } catch {
      return next(new Error('Invalid session'));
    }
  });

  io.on('connection', (socket) => {
    const { id, role } = socket.data.user;
    socket.join(`user:${id}`);
    socket.join(`role:${role}`);
    socket.emit('connected', { userId: id, role });
  });

  return io;
}

export function getIO() {
  return io;
}

export function emitToUser(userId, event, payload) {
  if (io && userId) io.to(`user:${String(userId)}`).emit(event, payload);
}

export function emitToRoles(roles, event, payload) {
  if (!io) return;
  for (const role of roles) io.to(`role:${role}`).emit(event, payload);
}

/** Pushes a "something changed" signal so open dashboards can refetch. */
export function broadcastVisitChange(reason, visit = null, staffUserId = null) {
  const payload = { reason, visitId: visit?._id ? String(visit._id) : null, at: new Date().toISOString() };
  emitToRoles(['ADMIN', 'RECEPTIONIST'], 'visits:changed', payload);
  if (staffUserId) emitToUser(staffUserId, 'visits:changed', payload);
}

export function disconnectUserSockets(userId) {
  if (io && userId) io.in(`user:${String(userId)}`).disconnectSockets(true);
}
