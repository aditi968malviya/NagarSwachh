import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/auth.js';
import User from '../models/User.js';

let io = null;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    },
    pingInterval: 10000,
    pingTimeout: 5000,
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (token) {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id).select('name email role active department');
        if (user && user.active) {
          socket.user = user;
        }
      }
      next();
    } catch {
      // Allow connection even without token, but unauthenticated sockets won't join private rooms
      next();
    }
  });

  io.on('connection', (socket) => {
    if (socket.user) {
      const roleRoom = `role:${socket.user.role}`;
      const userRoom = `user:${socket.user._id}`;
      socket.join(roleRoom);
      socket.join(userRoom);
      if (socket.user.role === 'admin' || socket.user.role === 'supervisor') {
        socket.join('staff:controllers');
      }
      if (['admin', 'supervisor', 'operator'].includes(socket.user.role)) {
        socket.join('staff:all');
      }
    }

    socket.on('disconnect', () => {});
  });

  console.log('[socket] Socket.io real-time engine initialized');
  return io;
}

export function getIO() {
  return io;
}

export function broadcastLive(data) {
  if (!io) return;
  // Broadcast to staff (unfiltered)
  io.to('staff:all').emit('live:snapshot', data);

  // For individual citizens, send only their requests and relevant vehicles
  io.sockets.sockets.forEach((s) => {
    if (s.user && s.user.role === 'citizen') {
      const citizenId = String(s.user._id);
      const filteredRequests = (data.requests || []).filter(
        (r) => String(r.citizen?._id || r.citizen) === citizenId
      );
      const reqIds = new Set(filteredRequests.map((r) => String(r._id)));
      const filteredVehicles = (data.vehicles || []).filter((v) => v.requestId && reqIds.has(String(v.requestId)));
      s.emit('live:snapshot', {
        sim: { running: data.sim?.running, speed: data.sim?.speed },
        vehicles: filteredVehicles,
        requests: filteredRequests,
      });
    }
  });
}

export function emitRequestEvent(event, request) {
  if (!io) return;
  io.to('staff:all').emit(event, request);
  if (request.citizen) {
    const citizenId = String(request.citizen._id || request.citizen);
    io.to(`user:${citizenId}`).emit(event, request);
  }
}

export function emitAlert(alert) {
  if (!io) return;
  io.to('staff:controllers').emit('alert:new', alert);
}
