/**
 * Minimal Chrome DevTools Protocol client used by the local verification
 * scripts. Uses Node's built-in WebSocket (Node 22+).
 */

export async function connect(wsUrl) {
  const socket = new WebSocket(wsUrl);
  const pending = new Map();
  const listeners = new Map();
  let nextId = 1;

  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });

  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(JSON.stringify(message.error)));
      else resolve(message.result);
      return;
    }
    if (message.method) {
      const handlers = listeners.get(message.method) || [];
      for (const handler of handlers) handler(message.params);
    }
  });

  function send(method, params = {}, sessionId) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }

  function on(method, handler) {
    if (!listeners.has(method)) listeners.set(method, []);
    listeners.get(method).push(handler);
    return () => {
      const handlers = listeners.get(method) || [];
      listeners.set(
        method,
        handlers.filter((item) => item !== handler)
      );
    };
  }

  return {
    send,
    on,
    close: () => socket.close(),
  };
}

export async function openTarget(url, port = 9333) {
  const response = await fetch(
    `http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`,
    { method: 'PUT' }
  );
  if (!response.ok) throw new Error(`Cannot open target: ${response.status}`);
  return response.json();
}

export async function listTargets(port = 9333) {
  const response = await fetch(`http://127.0.0.1:${port}/json/list`);
  return response.json();
}

export async function closeTarget(targetId, port = 9333) {
  const response = await fetch(`http://127.0.0.1:${port}/json/close/${targetId}`);
  return response.text();
}

export async function evalInPage(client, expression, options = {}) {
  const result = await client.send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
    ...options,
  });
  if (result.exceptionDetails) {
    throw new Error(
      result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text ||
        'Evaluation failed'
    );
  }
  return result.result.value;
}

export async function captureScreenshot(client, path) {
  const result = await client.send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: false,
  });
  const { writeFile } = await import('node:fs/promises');
  await writeFile(path, Buffer.from(result.data, 'base64'));
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
