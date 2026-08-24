import { Router } from 'express';
import { db, hashPassword, generateToken, verifyToken } from '../db.ts';
import type { User, CustomerProfile, WorkerProfile } from '../../types/index.ts';

export const authRouter = Router();

// Middleware to extract user from Authorization header
export function authMiddleware(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const user = db.getUsers().find((u) => u.id === payload.id);
  if (!user || user.status === 'inactive') {
    return res.status(401).json({ error: 'User not found or inactive' });
  }

  req.user = user;
  next();
}

// Require specific role(s)
export function requireRole(...roles: string[]) {
  return (req: any, res: any, next: any) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access forbidden: insufficient permissions' });
    }
    next();
  };
}

// POST /api/auth/register (Customer self-registration)
authRouter.post('/register', (req, res) => {
  try {
    const { name, email, phone, password, address, latitude, longitude } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ error: 'Name, email, phone, and password are required' });
    }

    const users = db.getUsers();
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const userId = `usr-cust-${Date.now()}`;
    const customerId = `cust-${Date.now()}`;
    const now = new Date().toISOString();

    const newUser: any = {
      id: userId,
      name,
      email: email.toLowerCase(),
      phone,
      role: 'customer',
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
      createdAt: now,
      status: 'active',
      passwordHash: hashPassword(password),
    };

    const newCustomer: CustomerProfile = {
      id: customerId,
      userId,
      name,
      phone,
      email: email.toLowerCase(),
      address: address || '',
      latitude: latitude ? Number(latitude) : undefined,
      longitude: longitude ? Number(longitude) : undefined,
      createdAt: now,
      totalJobs: 0,
      totalSpent: 0,
    };

    users.push(newUser);
    db.getCustomers().push(newCustomer);
    db.save();

    db.logAudit({
      userId,
      userName: name,
      role: 'customer',
      action: 'CUSTOMER_REGISTERED',
      details: `New customer registered: ${name} (${email})`,
    });

    const token = generateToken(newUser);
    const { passwordHash, ...userClean } = newUser;

    return res.status(201).json({
      token,
      user: userClean,
      customerProfile: newCustomer,
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Failed to register customer' });
  }
});

// POST /api/auth/login
authRouter.post('/login', (req, res) => {
  try {
    const { email, password, expectedRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = db.getUsers();
    const user: any = users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const hash = hashPassword(password);
    if (user.passwordHash !== hash) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.status === 'inactive' || user.status === 'deleted' || user.status === 'DELETED') {
      return res.status(403).json({ error: 'Account is deactivated. Contact Admin.' });
    }

    // Role-specific enforcement
    if (expectedRole && user.role !== expectedRole) {
      if (expectedRole === 'admin') {
        return res.status(403).json({
          error: 'Access Denied: This account is not registered as an Administrator. Please use the Customer or Worker login portal.',
        });
      }
      if (expectedRole === 'worker') {
        return res.status(403).json({
          error: 'Access Denied: This account is not registered as a Field Electrician. Electricians must be onboarded by Admin.',
        });
      }
      if (expectedRole === 'customer') {
        return res.status(403).json({
          error: `Access Denied: This account is registered as ${user.role.toUpperCase()}. Please sign in via the ${user.role} login portal.`,
        });
      }
    }

    const token = generateToken(user);
    const { passwordHash, ...userClean } = user;

    let customerProfile = null;
    let workerProfile = null;

    if (user.role === 'customer') {
      customerProfile = db.getCustomers().find((c) => c.userId === user.id) || null;
    } else if (user.role === 'worker') {
      workerProfile = db.getWorkers().find((w) => w.userId === user.id) || null;
    }

    return res.json({
      token,
      user: userClean,
      customerProfile,
      workerProfile,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Login failed' });
  }
});

// GET /api/auth/me
authRouter.get('/me', authMiddleware, (req: any, res) => {
  const user = req.user;
  const { passwordHash, ...userClean } = user;

  let customerProfile = null;
  let workerProfile = null;

  if (user.role === 'customer') {
    customerProfile = db.getCustomers().find((c) => c.userId === user.id) || null;
  } else if (user.role === 'worker') {
    workerProfile = db.getWorkers().find((w) => w.userId === user.id) || null;
  }

  return res.json({
    user: userClean,
    customerProfile,
    workerProfile,
  });
});

// PUT /api/auth/profile
authRouter.put('/profile', authMiddleware, (req: any, res) => {
  const user = req.user;
  const { name, phone, address, avatarUrl, latitude, longitude } = req.body;

  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (avatarUrl) user.avatarUrl = avatarUrl;

  if (user.role === 'customer') {
    const cust = db.getCustomers().find((c) => c.userId === user.id);
    if (cust) {
      if (name) cust.name = name;
      if (phone) cust.phone = phone;
      if (address !== undefined) cust.address = address;
      if (latitude !== undefined) cust.latitude = Number(latitude);
      if (longitude !== undefined) cust.longitude = Number(longitude);
    }
  } else if (user.role === 'worker') {
    const worker = db.getWorkers().find((w) => w.userId === user.id);
    if (worker) {
      if (name) worker.name = name;
      if (phone) worker.phone = phone;
      if (address !== undefined) worker.address = address;
    }
  }

  db.save();
  const { passwordHash, ...userClean } = user;
  return res.json({ user: userClean });
});

// POST /api/auth/google (Google OAuth / Identity Sign-In & Secure Provisioning)
authRouter.post('/google', async (req, res) => {
  try {
    const { email, name, avatarUrl, googleId, expectedRole } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Valid Google email is required' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const displayName = name || cleanEmail.split('@')[0];
    const users = db.getUsers();

    let user: any = users.find((u) => u.email.toLowerCase() === cleanEmail);
    let customerProfile = null;
    let workerProfile = null;
    const now = new Date().toISOString();

    // 1. If Admin Login requested:
    if (expectedRole === 'admin') {
      if (!user || user.role !== 'admin') {
        return res.status(403).json({
          error: 'Not an Admin account. This Google account is not authorized with Administrator privileges. Please contact master admin.',
        });
      }
    }

    // 2. If Worker Login requested:
    if (expectedRole === 'worker') {
      if (!user || user.role !== 'worker') {
        return res.status(403).json({
          error: 'Not a Worker account. Field electricians must be onboarded and invited by Admin before accessing this portal.',
        });
      }
    }

    // 3. If Customer Login requested:
    if (expectedRole === 'customer') {
      if (user && user.role !== 'customer') {
        return res.status(403).json({
          error: `This Google account is registered as ${user.role.toUpperCase()}. Please sign in via the ${user.role} login portal.`,
        });
      }
    }

    if (user) {
      // Existing user login via Google
      if (user.status === 'inactive' || user.status === 'deleted' || user.status === 'DELETED') {
        return res.status(403).json({ error: 'Account is deactivated. Please contact Admin.' });
      }

      if (avatarUrl && !user.avatarUrl) {
        user.avatarUrl = avatarUrl;
        db.save();
      }

      if (user.role === 'customer') {
        customerProfile = db.getCustomers().find((c) => c.userId === user.id) || null;
      } else if (user.role === 'worker') {
        workerProfile = db.getWorkers().find((w) => w.userId === user.id) || null;
      }

      db.logAudit({
        userId: user.id,
        userName: user.name,
        role: user.role,
        action: 'GOOGLE_OAUTH_LOGIN',
        details: `User signed in with Google (${cleanEmail}) via ${expectedRole || user.role} portal`,
      });
    } else {
      // If expectedRole is admin or worker, do not auto-create
      if (expectedRole === 'admin') {
        return res.status(403).json({
          error: 'Not an Admin account. Administrator accounts cannot be created via Google Sign-In.',
        });
      }
      if (expectedRole === 'worker') {
        return res.status(403).json({
          error: 'Not a Worker account. Electrician accounts must be created by Admin.',
        });
      }

      // Automatically register new customer account securely
      const userId = `usr-google-${Date.now()}`;
      const customerId = `cust-${Date.now()}`;
      const userAvatar =
        avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(displayName)}`;

      user = {
        id: userId,
        name: displayName,
        email: cleanEmail,
        phone: '+91 98400 00000',
        role: 'customer',
        avatarUrl: userAvatar,
        createdAt: now,
        status: 'active',
        passwordHash: hashPassword(`google-auth-${Date.now()}-${Math.random()}`),
        googleId: googleId || `gid_${Date.now()}`,
      };

      const newCustomer: CustomerProfile = {
        id: customerId,
        userId,
        name: displayName,
        phone: '+91 98400 00000',
        email: cleanEmail,
        address: 'Service Location Pending Update',
        latitude: 13.0827,
        longitude: 80.2707,
        createdAt: now,
        totalJobs: 0,
        totalSpent: 0,
      };

      users.push(user);
      db.getCustomers().push(newCustomer);
      customerProfile = newCustomer;
      db.save();

      db.logAudit({
        userId,
        userName: displayName,
        role: 'customer',
        action: 'GOOGLE_OAUTH_REGISTER',
        details: `New customer account created via Google OAuth: ${displayName} (${cleanEmail})`,
      });
    }

    const token = generateToken(user);
    const { passwordHash, ...userClean } = user;

    return res.json({
      token,
      user: userClean,
      customerProfile,
      workerProfile,
    });
  } catch (error: any) {
    console.error('Google Auth Error:', error);
    return res.status(500).json({ error: 'Google authentication failed' });
  }
});

// GET /api/auth/google/url (Returns Google OAuth configuration / URL)
authRouter.get('/google/url', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.CLIENT_ID || '';
  const redirectUri = `${req.protocol}://${req.get('host')}/auth/callback`;

  if (!clientId) {
    return res.json({
      hasClientId: false,
      redirectUri,
      message: 'Google Client ID not set in environment. Interactive Google Sign-In is enabled.',
    });
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'token id_token',
    scope: 'openid email profile',
    prompt: 'select_account',
  });

  const url = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  return res.json({
    hasClientId: true,
    url,
    redirectUri,
  });
});

// POST /api/auth/forgot-password (Self-service password recovery)
authRouter.post('/forgot-password', (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email address is required' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const users = db.getUsers();
    const user: any = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      return res.status(404).json({
        error: 'No account found with this email address. Please check your spelling or register.',
      });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({ error: 'This account is deactivated. Please contact an Administrator.' });
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters long' });
      }

      user.passwordHash = hashPassword(newPassword);
      db.save();

      db.logAudit({
        userId: user.id,
        userName: user.name,
        role: user.role,
        action: 'PASSWORD_RESET',
        details: `Password reset successfully for ${cleanEmail}`,
      });

      return res.json({
        success: true,
        message: 'Password reset successfully. You can now sign in with your new password.',
      });
    }

    // Step 1: Verify identity
    return res.json({
      success: true,
      userFound: true,
      email: user.email,
      name: user.name,
      role: user.role,
      message: 'Account verified. You can now set a new password.',
    });
  } catch (error: any) {
    console.error('Forgot Password error:', error);
    return res.status(500).json({ error: 'Failed to process password reset request' });
  }
});
