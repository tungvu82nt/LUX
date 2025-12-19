import express, { Application } from 'express';
// Trigger restart
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import config from './config/index.js';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import logger, { morganStream } from './utils/logger.js';
// Swagger
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';
// Passport for OAuth
import passport from './config/passport.js';
import session from 'express-session';

const app: Application = express();

// CORS configuration - Use whitelist from config for production security
const corsOptions = {
  origin: config.nodeEnv === 'production' 
    ? config.corsOrigin  // Whitelist in production
    : true,              // Allow all in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));

// Security middlewares - must come after CORS
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
}));

// Compression middleware (gzip)
app.use(compression());

// Logging
app.use(morgan(config.nodeEnv === 'development' ? 'dev' : 'combined', {
  stream: morganStream,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Session middleware for OAuth - Using separate sessionSecret for security
app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: config.nodeEnv === 'production' },
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Rate limiting - Apply to all API routes
app.use(config.apiPrefix, apiLimiter);

// API Routes
app.use(config.apiPrefix, routes);

// Swagger UI
app.use(`${config.apiPrefix}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: `${config.appName} v${config.appVersion}`,
    documentation: `${config.apiPrefix}/docs`,
  });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
