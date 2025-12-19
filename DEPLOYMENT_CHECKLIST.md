# LUXPHONE - Deployment Checklist

## Pre-Deployment Checklist

### 1. Environment Variables

#### Backend (.env)

- [ ] `NODE_ENV=production`
- [ ] `DATABASE_URL` - Production Neon PostgreSQL connection string
- [ ] `JWT_SECRET` - Strong, unique secret (min 32 characters)
- [ ] `SESSION_SECRET` - Different from JWT_SECRET
- [ ] `CORS_ORIGIN` - Production frontend URLs (comma-separated)
- [ ] `FRONTEND_URL` - Production frontend URL
- [ ] `STRIPE_SECRET_KEY` - Production Stripe key (starts with `sk_live_`)
- [ ] `STRIPE_PUBLISHABLE_KEY` - Production Stripe key (starts with `pk_live_`)
- [ ] `STRIPE_WEBHOOK_SECRET` - Production webhook secret
- [ ] `GOOGLE_CLIENT_ID` - OAuth client ID
- [ ] `GOOGLE_CLIENT_SECRET` - OAuth client secret
- [ ] `GOOGLE_CALLBACK_URL` - Production callback URL

#### Frontend Client (.env)

- [ ] `VITE_API_URL` - Production API URL (e.g., `https://api.luxphone.vn/api/v1`)

#### Frontend Admin (.env)

- [ ] `VITE_API_URL` - Production API URL

---

### 2. Security Checks

- [ ] Remove all `console.log` statements from production code
- [ ] Verify CORS whitelist only contains production domains
- [ ] Ensure all secrets are different between staging and production
- [ ] Enable HTTPS on all services
- [ ] Set `cookie.secure: true` for production
- [ ] Review rate limiting settings
- [ ] Check Helmet security headers configuration

---

### 3. Database

- [ ] Run all migrations: `npm run db:migrate`
- [ ] Verify database indexes are created
- [ ] Backup existing data if upgrading
- [ ] Test database connection from production server

---

### 4. Build & Test

#### Backend

```bash
cd backend
npm install --production
npm run build
npm test  # If tests exist
```

#### Frontend Client

```bash
cd frontend/client
npm install
npm run build
# Check dist folder for output
```

#### Frontend Admin

```bash
cd frontend/admin
npm install
npm run build
```

---

### 5. Performance

- [ ] Enable gzip compression (already in app.ts)
- [ ] Configure CDN for static assets
- [ ] Set up Redis cache (optional)
- [ ] Enable browser caching headers

---

### 6. Monitoring & Logging

- [ ] Set up error tracking (Sentry, LogRocket)
- [ ] Configure Winston logging for production
- [ ] Set up uptime monitoring (Uptime Robot, Pingdom)
- [ ] Configure log aggregation (Cloudwatch, Papertrail)

---

### 7. Deployment Commands

#### Using PM2 (Recommended)

```bash
# Backend
cd backend
npm install --production
npm run build
pm2 start dist/server.js --name "luxphone-api"

# Or with ecosystem file
pm2 start ecosystem.config.js
```

#### Using Docker

```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

### 8. Post-Deployment Verification

- [ ] Health check endpoint: `GET /api/v1/health`
- [ ] Test user registration
- [ ] Test user login
- [ ] Test product listing
- [ ] Test cart functionality
- [ ] Test checkout flow
- [ ] Verify admin panel access
- [ ] Check SSL certificate

---

### 9. Rollback Plan

If deployment fails:

1. Revert to previous container/build
2. Restore database from backup if needed
3. Verify all services are running
4. Notify team of rollback

---

## Infrastructure Recommendations

### Backend Hosting

- **Recommended**: Railway, Render, or DigitalOcean App Platform
- **Alternative**: AWS ECS, Google Cloud Run, Heroku

### Frontend Hosting

- **Recommended**: Vercel, Netlify, or Cloudflare Pages
- **Alternative**: AWS S3 + CloudFront

### Database

- **Current**: Neon PostgreSQL (serverless)
- **Alternative**: Supabase, PlanetScale, AWS RDS

---

## Contact

For deployment issues, contact the development team.
