import express from "express";
import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

const QUEUE_KEY = "queue:emails";

app.post('/send-email', async (req, res) => {
    const job = {
        to: req.body.to,
        subject: req.body.subject || "No Subject",
        body: req.body.body || "No Content",
        createdAt: new Date().toISOString()
    }
    try {
        await redis.lpush(QUEUE_KEY, JSON.stringify(job));
        res.status(200).json({ message: 'Email sent to the queue', job });
    }
    catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/emails/process-one', async (req, res) => {
    try {
        const rawjob = await redis.rpop(QUEUE_KEY);
        if (!rawjob) {
            return res.status(200).json({ message: 'No emails in the queue' });
        }
        const job = JSON.parse(rawjob);
        console.log('Processing email:', job);
        res.status(200).json({ message: 'Email processed', job });
    }
    catch (error) {
        console.error('Error processing email:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/emails/queue-length', async (req, res) => {
    try {
        const length = await redis.llen(QUEUE_KEY);
        res.status(200).json({ length });
    }
    catch (error) {
        console.error('Error getting queue length:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(3000, () => {
    console.log('Server is running on port http://localhost:3000');
});