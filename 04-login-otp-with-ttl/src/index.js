import express from "express";
import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

function otpKey(phone) {
    return `otp:${phone}`;
}

app.post('/otp', async (req, res) => {
    const { phone } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000);
    await redis.set(otpKey(phone), otp, 'EX', 30); // Set the OTP in Redis with an expiration of 30 seconds
    res.json({ message: 'OTP Sent', otp });
});

app.post('/otp/verify', async (req, res) => {
    const { phone, otp } = req.body;
    const savedOtp = await redis.get(otpKey(phone));

    if (!savedOtp) return res.status(400).json({ message: 'OTP expired or not found' });

    if (savedOtp === otp.toString()) {
        res.json({ message: 'OTP Verified Successfully' });
    } else {
        res.status(400).json({ message: 'Invalid OTP' });
    }
    await redis.del(otpKey(phone));
});

app.get('/otp/:phone/ttl', async (req, res) => {
    const { phone } = req.params;
    const ttl = await redis.ttl(otpKey(phone));
    res.json({ ttl });
});

app.listen(3000, () => {
    console.log('Server is running on port http://localhost:3000');
});