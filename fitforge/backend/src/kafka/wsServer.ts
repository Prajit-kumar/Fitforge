import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import { verifyToken } from '../middleware/auth';

type Client = { ws: WebSocket; userId: string };
const clients = new Set<Client>();
let wss: WebSocketServer | null = null;

export function initWebSocket(server: http.Server) {
  wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    if (!request.url?.startsWith('/ws/activity')) {
      socket.destroy();
      return;
    }
    const url = new URL(request.url, 'http://localhost');
    const token = url.searchParams.get('token');
    if (!token) {
      socket.destroy();
      return;
    }
    try {
      const payload = verifyToken(token);
      wss!.handleUpgrade(request, socket, head, (ws) => {
        const client: Client = { ws, userId: payload.sub };
        clients.add(client);
        ws.on('close', () => clients.delete(client));
        ws.on('error', () => clients.delete(client));
        ws.send(JSON.stringify({ type: 'hello', userId: payload.sub }));
      });
    } catch {
      socket.destroy();
    }
  });

  // eslint-disable-next-line no-console
  console.log('[ws] activity WebSocket initialised at /ws/activity');
}

export function broadcastToUser(userId: string, message: unknown) {
  const payload = JSON.stringify(message);
  for (const c of clients) {
    if (c.userId === userId && c.ws.readyState === c.ws.OPEN) {
      c.ws.send(payload);
    }
  }
}
