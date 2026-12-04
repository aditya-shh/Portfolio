import { createRealtimeClient, type RealtimeClient } from '@neon/realtime/client';

let cachedClientUrl: string | null = null;
let cachedClient: RealtimeClient | null = null;

export function getRealtimeClient(url: string): RealtimeClient {
  if (!cachedClient || cachedClientUrl !== url) {
    if (cachedClient) {
      cachedClient.close();
    }
    cachedClientUrl = url;
    cachedClient = createRealtimeClient({ url });
  }
  return cachedClient;
}
