/**
 * Host half of the glassTrans live-preview bundle.
 *
 * Starts the loopback-only preview server that serves the real popup page
 * with a small Chrome API mock. The Client half opens the URL in the right
 * Sidebar's Browser tab.
 */
import { startPreviewServer } from './server.js';

export function apply(ctx) {
  let controller;

  ctx.effect(() => {
    try {
      controller = startPreviewServer();
      controller.ready.catch((error) => {
        console.warn(`[glassTrans preview] server failed: ${error.message}`);
      });
    } catch (error) {
      console.warn(`[glassTrans preview] server could not start: ${error.message}`);
    }

    return () => {
      if (!controller) return undefined;
      const stopping = controller.close();
      controller = undefined;
      return stopping;
    };
  }, 'glasstrans-live-preview: preview server');
}
