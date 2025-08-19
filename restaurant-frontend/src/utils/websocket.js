import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export function createStompClient(onConnect) {
  const url = process.env.REACT_APP_WS_BASE || 'http://localhost:8080/ws';
  const client = new Client({
    webSocketFactory: () => new SockJS(url),
    reconnectDelay: 3000,
    onConnect,
  });
  client.activate();
  return client;
}
