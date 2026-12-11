import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { loadConfig } from './config/env.js';

let server;
let shutdownPromise;

export function listenHttpServer(app, port) {
  return new Promise((resolve, reject) => {
    const httpServer = app.listen(port, '127.0.0.1');
    const onListening = () => {
      httpServer.removeListener('error', onError);
      resolve(httpServer);
    };
    const onError = error => {
      httpServer.removeListener('listening', onListening);
      reject(error);
    };
    httpServer.once('listening', onListening);
    httpServer.once('error', onError);
  });
}

export function closeHttpServer(httpServer, timeoutMs = 5000) {
  if (!httpServer) return Promise.resolve();
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = error => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error); else resolve();
    };
    const timer = setTimeout(() => {
      try {
        httpServer.closeIdleConnections?.();
        httpServer.closeAllConnections?.();
        finish(new Error('HTTP server shutdown timed out'));
      } catch (error) {
        finish(error);
      }
    }, timeoutMs);
    httpServer.close(error => finish(error));
  });
}

function startupMessage(error) {
  if (error?.code === 'EADDRINUSE') return 'The configured port is already in use';
  if (error?.code === 'EACCES') return 'The configured port cannot be bound';
  if (error?.message?.startsWith('JWT_SECRET') || error?.message?.startsWith('CLIENT_URL') || error?.message?.startsWith('MONGO_URI')) return error.message;
  return 'Configuration, database, or HTTP startup failed';
}

async function shutdown(signal) {
  if (shutdownPromise) return shutdownPromise;
  shutdownPromise = (async () => {
    let shutdownError;
    try {
      await closeHttpServer(server);
    } catch (error) {
      shutdownError = error;
      console.error('ApplyTrack HTTP shutdown failed:', error.name || 'Error');
    } finally {
      try {
        await disconnectDatabase();
      } catch (error) {
        shutdownError ||= error;
        console.error('ApplyTrack database shutdown failed:', error.name || 'Error');
      }
    }
    if (shutdownError) process.exitCode = 1;
    else console.log(`ApplyTrack stopped after ${signal}`);
  })();
  return shutdownPromise;
}

async function start() {
  const config = loadConfig();
  const app = createApp({ secret: config.jwtSecret, clientOrigin: config.clientUrl, production: config.production });
  await connectDatabase(config.mongoUri);
  server = await listenHttpServer(app, config.port);
  console.log(`ApplyTrack API listening on http://localhost:${config.port}`);
}

process.once('SIGINT', () => { void shutdown('SIGINT'); });
process.once('SIGTERM', () => { void shutdown('SIGTERM'); });

try {
  await start();
} catch (error) {
  console.error('ApplyTrack could not start:', startupMessage(error));
  await shutdown('startup failure');
  process.exitCode = 1;
}
