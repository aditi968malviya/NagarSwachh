import fs from 'node:fs';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Development fallback: starts a local MongoDB process when no MONGO_URI is configured.
let mongod;

export async function startLocalMongo() {
  if (!process.env.MONGOMS_SYSTEM_BINARY) {
    const commonPaths = [
      'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe',
      'C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe',
      'C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe',
    ];
    for (const p of commonPaths) {
      if (fs.existsSync(p)) {
        process.env.MONGOMS_SYSTEM_BINARY = p;
        break;
      }
    }
  }
  mongod = await MongoMemoryServer.create();
  console.log('[db] No MONGO_URI set, started a local MongoDB for development');
  return mongod.getUri();
}

export async function stopLocalMongo() {
  if (mongod) await mongod.stop();
}
