import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { initNeo4j, closeNeo4j } from './db/neo4j.js';
import { initRedis, closeRedis } from './db/redis.js';
import { traceRouter } from './routes/trace.js';
const app = express();
const PORT = process.env.PORT || 8002;
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(pinoHttp({
    level: process.env.LOG_LEVEL || 'info',
    autoLogging: false,
}));
app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'tx-tracer-service' });
});
app.use('/api/v1/trace', traceRouter);
async function start() {
    try {
        initNeo4j();
        const redis = initRedis();
        await redis.connect();
        console.log('Database connections initialized');
        app.listen(PORT, () => {
            console.log(`TX Tracer Service running on port ${PORT}`);
        });
    }
    catch (err) {
        console.error('Failed to start:', err);
        process.exit(1);
    }
}
process.on('SIGINT', async () => {
    console.log('Shutting down...');
    await closeRedis();
    await closeNeo4j();
    process.exit(0);
});
process.on('SIGTERM', async () => {
    console.log('Shutting down...');
    await closeRedis();
    await closeNeo4j();
    process.exit(0);
});
start();
