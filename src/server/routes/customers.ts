import { Router } from 'express';
import { db, hashPassword } from '../db.ts';
import { authMiddleware, requireRole } from './auth.ts';
import type { CustomerProfile, User } from '../../types/index.ts';

export const customerRouter = Router();

// GET /api/customers (Admin only)
customerRouter.get('/', authMiddleware, requireRole('admin'), (req, res) => {
  const customers = db.getCustomers();
  const jobs = db.getJobs();
  const payments = db.getPayments();

  const enriched = customers.map((c) => {
    const custJobs = jobs.filter((j) => j.customerId === c.id);
    const custPayments = payments.filter((p) => p.customerId === c.id && p.paymentStatus === 'paid');
    const totalSpent = custPayments.reduce((sum, p) => sum + p.amount, 0);

    return {
      ...c,
      totalJobs: custJobs.length,
      totalSpent,
      recentJobs: custJobs.slice(-3),
    };
  });

  return res.json(enriched);
});

// GET /api/customers/:id
customerRouter.get('/:id', authMiddleware, (req: any, res) => {
  const user = req.user;
  const customerId = req.params.id;
  const customer = db.getCustomers().find((c) => c.id === customerId || c.userId === user.id);

  if (!customer) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  // Security: Customer can only view own profile; admin can view any
  if (user.role === 'customer' && customer.userId !== user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  // Workers cannot browse unrelated customer profiles directly unless assigned
  if (user.role === 'worker') {
    const isAssigned = db.getJobs().some((j) => j.customerId === customer.id && j.assignedWorkerId === user.id);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Access denied' });
    }
  }

  const jobs = db.getJobs().filter((j) => j.customerId === customer.id);
  const payments = db.getPayments().filter((p) => p.customerId === customer.id);
  const totalSpent = payments.filter((p) => p.paymentStatus === 'paid').reduce((sum, p) => sum + p.amount, 0);

  return res.json({
    ...customer,
    totalJobs: jobs.length,
    totalSpent,
    serviceHistory: jobs,
    payments,
  });
});

// POST /api/customers (Admin creates customer manually)
customerRouter.post('/', authMiddleware, requireRole('admin'), (req: any, res) => {
  try {
    const { name, phone, email, address, latitude, longitude, notes } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: 'Customer name and phone are required' });
    }

    const userId = `usr-cust-${Date.now()}`;
    const customerId = `cust-${Date.now()}`;
    const now = new Date().toISOString();

    const userEmail = email ? email.toLowerCase() : `cust_${Date.now()}@voltwork.local`;

    const newUser: any = {
      id: userId,
      name,
      email: userEmail,
      phone,
      role: 'customer',
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
      createdAt: now,
      status: 'active',
      passwordHash: hashPassword('customer123'),
    };

    const newCustomer: CustomerProfile = {
      id: customerId,
      userId,
      name,
      phone,
      email: userEmail,
      address: address || '',
      latitude: latitude ? Number(latitude) : undefined,
      longitude: longitude ? Number(longitude) : undefined,
      notes: notes || '',
      createdAt: now,
      totalJobs: 0,
      totalSpent: 0,
    };

    db.getUsers().push(newUser);
    db.getCustomers().push(newCustomer);
    db.save();

    db.logAudit({
      userId: req.user.id,
      userName: req.user.name,
      role: 'admin',
      action: 'CUSTOMER_CREATED',
      details: `Admin created customer profile for ${name}`,
    });

    return res.status(201).json(newCustomer);
  } catch (error) {
    console.error('Create customer error:', error);
    return res.status(500).json({ error: 'Failed to create customer' });
  }
});

// PUT /api/customers/:id (Admin updates customer)
customerRouter.put('/:id', authMiddleware, requireRole('admin'), (req: any, res) => {
  const customer = db.getCustomers().find((c) => c.id === req.params.id);
  if (!customer) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  const { name, phone, email, address, latitude, longitude, notes } = req.body;
  if (name) customer.name = name;
  if (phone) customer.phone = phone;
  if (email) customer.email = email.toLowerCase();
  if (address !== undefined) customer.address = address;
  if (latitude !== undefined) customer.latitude = Number(latitude);
  if (longitude !== undefined) customer.longitude = Number(longitude);
  if (notes !== undefined) customer.notes = notes;

  const user = db.getUsers().find((u) => u.id === customer.userId);
  if (user) {
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (email) user.email = email.toLowerCase();
  }

  db.save();
  return res.json(customer);
});
