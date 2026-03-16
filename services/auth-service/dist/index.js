import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { initPostgres, closePostgres } from './db/postgres.js';
import { initRedis, closeRedis } from './db/redis.js';
import { authRouter } from './routes/auth.js';
const app = express();
const PORT = process.env.PORT || 8007;
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(pinoHttp({
    level: process.env.LOG_LEVEL || 'info',
    autoLogging: false,
}));
app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'auth-service' });
});
app.use('/api/v1/auth', authRouter);
async function start() {
    try {
        initPostgres();
        const redis = initRedis();
        await redis.connect();
        console.log('Database connections initialized');
        app.listen(PORT, () => {
            console.log(`Auth Service running on port ${PORT}`);
        });
    }
    catch (err) {
        console.error('Failed to start:', err);
        process.exit(1);
    }
}
const shutdown = async () => {
    console.log('Shutting down...');
    await closeRedis();
    await closePostgres();
    process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
start();
