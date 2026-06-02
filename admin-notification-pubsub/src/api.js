import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const publisher = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

app.post('/notifications', async (req, res) => {
    const payload = {
        title: req.body.title || 'Default Title',
        createdAt: new Date().toISOString()
    };

    try {
        const receivers = await publisher.publish('notifications', JSON.stringify(payload));
        res.status(200).json({ message: 'Notification sent successfully' });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }

})

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});