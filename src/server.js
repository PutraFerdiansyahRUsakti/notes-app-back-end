import express from 'express';
import router from './routes.js';
import cors from 'cors';

const app = express();
app.use(cors({
    origin: '*',
}));
const port = process.env.PORT || 5000;

app.use(express.json());

app.use('/', router);

app.listen(port, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${port}`);
});
