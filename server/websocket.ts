import { Server as HTTPServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { User } from '../drizzle/schema';

interface WebSocketMessage {
  type: 'subscribe' | 'unsubscribe' | 'update' | 'error';
  channel?: string;
  data?: unknown;
  error?: string;
}

interface SubscribedClient {
  ws: WebSocket;
  user: User;
  channels: Set<string>;
}

let wss: WebSocketServer | null = null;
const clients: Map<WebSocket, SubscribedClient> = new Map();

export function initializeWebSocket(server: HTTPServer) {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('[WebSocket] New client connected');

    ws.on('message', (message: string) => {
      try {
        const parsed: WebSocketMessage = JSON.parse(message);
        handleMessage(ws, parsed);
      } catch (error) {
        console.error('[WebSocket] Failed to parse message:', error);
        ws.send(JSON.stringify({
          type: 'error',
          error: 'Invalid message format'
        }));
      }
    });

    ws.on('close', () => {
      clients.delete(ws);
      console.log('[WebSocket] Client disconnected');
    });

    ws.on('error', (error: Error) => {
      console.error('[WebSocket] Error:', error);
    });
  });

  return wss;
}

function handleMessage(ws: WebSocket, message: WebSocketMessage) {
  const client = clients.get(ws);

  if (!client) {
    ws.send(JSON.stringify({
      type: 'error',
      error: 'Not authenticated'
    }));
    return;
  }

  switch (message.type) {
    case 'subscribe':
      if (message.channel) {
        client.channels.add(message.channel);
        ws.send(JSON.stringify({
          type: 'subscribe',
          channel: message.channel,
          data: { success: true }
        }));
      }
      break;

    case 'unsubscribe':
      if (message.channel) {
        client.channels.delete(message.channel);
        ws.send(JSON.stringify({
          type: 'unsubscribe',
          channel: message.channel,
          data: { success: true }
        }));
      }
      break;

    default:
      ws.send(JSON.stringify({
        type: 'error',
        error: 'Unknown message type'
      }));
  }
}

export function registerWebSocketClient(ws: WebSocket, user: User) {
  clients.set(ws, {
    ws,
    user,
    channels: new Set()
  });
  console.log(`[WebSocket] User ${user.id} registered`);
}

export function broadcastToChannel(channel: string, data: unknown) {
  if (!wss) return;

  const message = JSON.stringify({
    type: 'update',
    channel,
    data
  });

  clients.forEach((client) => {
    if (client.channels.has(channel)) {
      client.ws.send(message);
    }
  });
}

export function broadcastToUser(userId: number, channel: string, data: unknown) {
  const message = JSON.stringify({
    type: 'update',
    channel,
    data
  });

  clients.forEach((client) => {
    if (client.user.id === userId && client.channels.has(channel)) {
      client.ws.send(message);
    }
  });
}

// Channels for real-time updates
export const WS_CHANNELS = {
  PERFORMANCE: 'performance',
  AGENTS: 'agents',
  TRADES: 'trades',
  STRATEGIES: 'strategies',
  NOTIFICATIONS: 'notifications'
} as const;
