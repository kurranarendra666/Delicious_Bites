import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';

// import authRoutes from './modules/auth/auth.controller';
import authcontroller from './modules/auth/auth.controller';
import menuRoutes from './modules/menu/menu.routes';
import orderRoutes from './modules/order/order.route';
import profileRoutes from './modules/profile/profile.routes';

const app = express();

// ----------------- Security & logging -----------------
app.use(
  helmet({
    crossOriginResourcePolicy: false, // ✅ allow static images
  })
);

// ----------------- Enable CORS -----------------
app.use(
  cors({
    origin: ["http://localhost:5173"], // frontend dev server
    credentials: true, // allow cookies if needed
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// ----------------- Rate limiter -----------------
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 500,
  message: "Too many requests from this IP, please try again later",
});
app.use('/api/', apiLimiter);

// ----------------- Health check -----------------
app.get('/health', (_: Request, res: Response) => res.json({ ok: true }));

// ----------------- Serve static images -----------------
// Example: public/images/pizza.jpeg -> http://localhost:5000/images/pizza.jpeg
app.use(
  '/images',
  express.static(path.join(process.cwd(), 'public/images'), {
    setHeaders: (res) => {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    },
  })
);

// serve uploaded profile pics
app.use(
  "/profile-pics",
  express.static(path.join(process.cwd(), "public/profile-pics"), {
    setHeaders: (res) => {
      // allow embedding from your Vite origin
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
      res.setHeader("Access-Control-Allow-Credentials", "true");
    },
  })
);

// ----------------- API routes -----------------
app.use('/api/auth', authcontroller);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/profile', profileRoutes);

// ----------------- 404 handler -----------------
app.use((req: Request, res: Response) => {
  res.status(404).json({ message: 'Not found' });
});

// ----------------- Global error handler -----------------
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

export default app;
