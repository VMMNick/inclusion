/** Збирає всі тексти, які застосунок може прочитати вголос: npm run voice:texts */
import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: new URL('../..', import.meta.url).pathname,
  define: { __APP_VERSION__: '"voice"', __VOICE__: 'false' },
  test: { environment: 'jsdom', include: ['tools/voice/collect.js'], testTimeout: 600000 }
});
