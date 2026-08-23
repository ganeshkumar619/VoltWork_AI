import express from 'express';
import { authRouter } from './routes/auth.ts';
import { customerRouter } from './routes/customers.ts';
import { workerRouter } from './routes/workers.ts';
import { jobRouter } from './routes/jobs.ts';
import { billingRouter } from './routes/billing.ts';
import { salaryRouter } from './routes/salaries.ts';
import { attendanceRouter } from './routes/attendance.ts';
import { smsRouter } from './routes/sms.ts';
import { aiRouter } from './routes/ai.ts';
import { analyticsRouter } from './routes/analytics.ts';
import { notificationRouter } from './routes/notifications.ts';
import { categoryRouter } from './routes/categories.ts';
import { auditRouter } from './routes/audit.ts';

export const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), platform: 'VoltWork AI v2.0' });
});

// OAuth Callback Route (Handles popup return and postMessage for OAuth flows)
app.get(['/auth/callback', '/auth/callback/'], (req, res) => {
  const { code, access_token, id_token, error } = req.query;

  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>VoltWork AI - Authenticating</title>
        <style>
          body {
            background-color: #020617;
            color: #f1f5f9;
            font-family: system-ui, -apple-system, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
          }
          .card {
            text-align: center;
            padding: 2rem;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 1rem;
            box-shadow: 0 0 20px rgba(34, 211, 238, 0.2);
          }
          .spinner {
            width: 32px;
            height: 32px;
            border: 3px solid rgba(34, 211, 238, 0.2);
            border-top-color: #22d3ee;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 1rem;
          }
          @keyframes spin { to { transform: rotate(360deg); } }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="spinner"></div>
          <h3 style="margin: 0 0 0.5rem; color: #38bdf8;">Authentication Successful</h3>
          <p style="margin: 0; font-size: 0.85rem; color: #94a3b8;">Returning to VoltWork AI...</p>
        </div>
        <script>
          const payload = {
            type: 'OAUTH_AUTH_SUCCESS',
            provider: 'google',
            code: ${JSON.stringify(code || '')},
            token: ${JSON.stringify(access_token || id_token || '')},
            error: ${JSON.stringify(error || '')}
          };

          if (window.opener) {
            window.opener.postMessage(payload, '*');
            setTimeout(() => window.close(), 400);
          } else {
            window.location.href = '/';
          }
        </script>
      </body>
    </html>
  `);
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/customers', customerRouter);
app.use('/api/workers', workerRouter);
app.use('/api/jobs', jobRouter);
app.use('/api/billing', billingRouter);
app.use('/api/salaries', salaryRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/sms', smsRouter);
app.use('/api/ai', aiRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/notifications', notificationRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/audit', auditRouter);

export default app;
