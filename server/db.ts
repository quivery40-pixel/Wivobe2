import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import { Logger } from './logger';

// Configure Neon for better connection handling
neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Configure connection pool with proper settings for stability
export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  max: 10,              // Maximum pool size
  idleTimeoutMillis: 30000,  // 30 seconds idle timeout
  connectionTimeoutMillis: 5000,  // 5 seconds connection timeout
  maxUses: 7500,        // Maximum uses before refreshing connection
  allowExitOnIdle: false, // Don't exit on idle
});

// Add error handling for the pool
pool.on('error', (err) => {
  Logger.error('Database pool error', 'database', undefined, err);
});

// Graceful shutdown handling
process.on('SIGTERM', async () => {
  Logger.info('Received SIGTERM, closing database pool...', 'database');
  await pool.end();
  process.exit(0);
});

process.on('SIGINT', async () => {
  Logger.info('Received SIGINT, closing database pool...', 'database');
  await pool.end();
  process.exit(0);
});

export const db = drizzle({ client: pool, schema });