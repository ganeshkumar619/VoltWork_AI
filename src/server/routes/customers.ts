import { Router } from 'express';
import { db, hashPassword } from '../db.ts';
import { authMiddleware, requireRole } from './auth.ts';
import type { CustomerProfile, User } from '../../types/index.ts';

export const customerRouter = Router();

// GET /api/customers (Admin only)
customerRouter.get('/', authMiddleware, requireRole('admin'), (req: any, res) => {
  const includeDeleted = req.query.includeDeleted === 'true';
  const allCustomers = db.getCustomers();
  const jobs = db.getJobs();
  const payments = db.getPayments();

  const filteredCustomers = allCustomers.filter((c) => {
    const isDel = c.status === 'DELETED' || c.status === 'deleted';
    if (!includeDeleted && isDel) return false;
    return true;
  });

  const enriched = filteredCustomers.map((c) => {
    const custJobs = jobs.filter((j) => j.customerId === c.id && !j.isDeleted);
    const custPayments = payments.filter((p) => p.customerId === c.id && p.paymentStatus === 'paid');
    const totalSpent = custPayments.reduce((sum, p) => sum + p.amount, 0);

    // Calculate pending unpaid bills
    const unpaidJobs = custJobs.filter((j) => ['ADMIN_VERIFIED', 'PAYMENT_PENDING'].includes(j.status) && j.paymentStatus === 'pending');
    const unpaidAmount = unpaidJobs.reduce((sum, j) => sum + (j.finalAmount || 0), 0);

    const activeJobs = custJobs.filter((j) => ['REQUESTED', 'AI_ANALYSIS', 'ASSIGNED', 'ACCEPTED', 'ON_THE_WAY', 'REACHED', 'WORK_STARTED'].includes(j.status));

    return {
      ...c,
      totalJobs: custJobs.length,
      totalJobsCount: custJobs.length,
      totalSpent,
      recentJobs: custJobs.slice(-3),
      unpaidAmount,
      activeJobsCount: activeJobs.length,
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
    const isAssigned = db.getJobs().some((j) => j.customerId === customer.id && j.assignedWorkerId === user.id && !j.isDeleted);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Access denied' });
    }
  }

  const includeDeleted = req.query.includeDeleted === 'true' && user.role === 'admin';
  const jobs = db.getJobs().filter((j) => j.customerId === customer.id && (includeDeleted || !j.isDeleted));
  const payments = db.getPayments().filter((p) => p.customerId === customer.id);
  const totalSpent = payments.filter((p) => p.paymentStatus === 'paid').reduce((sum, p) => sum + p.amount, 0);

  return res.json({
    ...customer,
    totalJobs: jobs.length,
    totalJobsCount: jobs.length,
    totalSpent,
    serviceHistory: jobs,
    payments,
  });
});

// GET /api/customers/:id/history (Customer's complete repair history)
customerRouter.get('/:id/history', authMiddleware, (req: any, res) => {
  const user = req.user;
  const customerId = req.params.id;
  const customer = db.getCustomers().find((c) => c.id === customerId);

  if (!customer) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  if (user.role === 'customer' && customer.userId !== user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const includeDeleted = req.query.includeDeleted === 'true' && user.role === 'admin';
  const jobs = db.getJobs().filter((j) => j.customerId === customer.id && (includeDeleted || !j.isDeleted));
  const allMaterials = db.getJobMaterials();

  const enriched = jobs.map((j) => ({
    ...j,
    materials: allMaterials.filter((m) => m.jobId === j.id),
  }));

  return res.json({
    customer,
    jobs: enriched.reverse(),
    history: enriched,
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
      totalJobsCount: 0,
      totalSpent: 0,
      status: 'active',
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

  const { name, phone, email, address, latitude, longitude, notes, status } = req.body;
  if (name) customer.name = name;
  if (phone) customer.phone = phone;
  if (email) customer.email = email.toLowerCase();
  if (address !== undefined) customer.address = address;
  if (latitude !== undefined) customer.latitude = Number(latitude);
  if (longitude !== undefined) customer.longitude = Number(longitude);
  if (notes !== undefined) customer.notes = notes;
  if (status) customer.status = status;

  const user = db.getUsers().find((u) => u.id === customer.userId);
  if (user) {
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (email) user.email = email.toLowerCase();
    if (status) user.status = status === 'DELETED' || status === 'inactive' ? 'inactive' : 'active';
  }

  db.save();
  return res.json(customer);
});

// DELETE /api/customers/:id (Admin only)
customerRouter.delete('/:id', authMiddleware, requireRole('admin'), (req: any, res) => {
  const user = req.user;
  const customerId = req.params.id;
  const { hardDelete, reason, archiveHistory } = req.body || {};

  const customers = db.getCustomers();
  const customer = customers.find((c) => c.id === customerId);

  if (!customer) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  // Restriction: Cannot delete self
  if (customer.userId === user.id) {
    return res.status(400).json({ error: 'Cannot delete your own administrator account' });
  }

  // Safety Check 1: Active or Pending Jobs
  const jobs = db.getJobs();
  const pendingJobs = jobs.filter(
    (j) => j.customerId === customer.id && !j.isDeleted && ['REQUESTED', 'AI_ANALYSIS', 'ASSIGNED', 'ACCEPTED', 'ON_THE_WAY', 'REACHED', 'WORK_STARTED'].includes(j.status)
  );

  if (pendingJobs.length > 0) {
    const jobIds = pendingJobs.map((j) => j.id).join(', ');
    return res.status(400).json({
      error: `Cannot delete customer with open service requests (${jobIds}). Please resolve or cancel open orders before deletion.`,
      pendingJobsCount: pendingJobs.length,
      pendingJobIds: pendingJobs.map((j) => j.id),
    });
  }

  // Safety Check 2: Unpaid bills
  const unpaidJobs = jobs.filter(
    (j) => j.customerId === customer.id && !j.isDeleted && ['ADMIN_VERIFIED', 'PAYMENT_PENDING'].includes(j.status) && j.paymentStatus === 'pending'
  );
  if (unpaidJobs.length > 0) {
    const unpaidAmount = unpaidJobs.reduce((sum, j) => sum + (j.finalAmount || 0), 0);
    return res.status(400).json({
      error: `Cannot delete customer with unpaid bills (₹${unpaidAmount} pending across ${unpaidJobs.length} job(s)). Settle invoices before deletion.`,
      unpaidJobsCount: unpaidJobs.length,
      unpaidAmount,
    });
  }

  const now = new Date().toISOString();
  const deletionReason = reason?.trim() || 'Deleted by Administrator';

  if (hardDelete === true) {
    // Hard delete
    const custIndex = customers.findIndex((c) => c.id === customer.id);
    if (custIndex !== -1) {
      customers.splice(custIndex, 1);
    }
    const userIndex = db.getUsers().findIndex((u) => u.id === customer.userId);
    if (userIndex !== -1) {
      db.getUsers().splice(userIndex, 1);
    }

    db.logAudit({
      userId: user.id,
      userName: user.name,
      role: 'admin',
      action: 'HARD_DELETE_CUSTOMER',
      details: `Admin permanently purged customer ${customer.name} (${customer.phone}). Reason: ${deletionReason}`,
    });

    db.save();
    return res.json({
      success: true,
      message: `Customer ${customer.name} permanently deleted from database`,
      isHardDeleted: true,
    });
  } else {
    // Soft delete
    customer.status = 'DELETED';
    customer.deletedAt = now;
    customer.deletedBy = user.id;
    customer.deletedByName = user.name;
    customer.deletionReason = deletionReason;

    const linkedUser = db.getUsers().find((u) => u.id === customer.userId);
    if (linkedUser) {
      linkedUser.status = 'inactive';
    }

    // Soft delete all historical jobs if archiveHistory is true (default)
    let archivedJobsCount = 0;
    if (archiveHistory !== false) {
      const custJobs = jobs.filter((j) => j.customerId === customer.id && !j.isDeleted);
      custJobs.forEach((j) => {
        j.isDeleted = true;
        j.deletedAt = now;
        j.deletedBy = user.id;
        j.deletedByName = user.name;
        j.deletionReason = `Archived along with customer ${customer.name}`;
        archivedJobsCount++;
      });
    }

    db.logAudit({
      userId: user.id,
      userName: user.name,
      role: 'admin',
      action: 'DELETE_CUSTOMER',
      details: `Admin soft-deleted customer ${customer.name} (${customer.phone}). Archived ${archivedJobsCount} history jobs. Reason: ${deletionReason}`,
    });

    db.save();
    return res.json({
      success: true,
      message: `Customer ${customer.name} deactivated and marked as deleted`,
      customer,
      archivedJobsCount,
    });
  }
});

// POST /api/customers/:id/restore (Admin only - restore soft-deleted customer)
customerRouter.post('/:id/restore', authMiddleware, requireRole('admin'), (req: any, res) => {
  const user = req.user;
  const customerId = req.params.id;

  const customers = db.getCustomers();
  const customer = customers.find((c) => c.id === customerId);

  if (!customer) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  customer.status = 'active';
  delete (customer as any).deletedAt;
  delete (customer as any).deletedBy;
  delete (customer as any).deletedByName;
  delete (customer as any).deletionReason;

  const linkedUser = db.getUsers().find((u) => u.id === customer.userId);
  if (linkedUser) {
    linkedUser.status = 'active';
  }

  // Also restore jobs that were archived during customer deletion
  const jobs = db.getJobs();
  const restoredJobs = jobs.filter((j) => j.customerId === customer.id && j.isDeleted && j.deletionReason?.includes('Archived along with customer'));
  restoredJobs.forEach((j) => {
    j.isDeleted = false;
    delete (j as any).deletedAt;
    delete (j as any).deletedBy;
    delete (j as any).deletedByName;
    delete (j as any).deletionReason;
  });

  db.logAudit({
    userId: user.id,
    userName: user.name,
    role: 'admin',
    action: 'RESTORE_CUSTOMER',
    details: `Admin restored customer ${customer.name} (${customer.phone}) and ${restoredJobs.length} associated jobs`,
  });

  db.save();
  return res.json({
    success: true,
    message: `Customer ${customer.name} successfully restored to active status`,
    customer,
  });
});

// DELETE /api/customers/:id/history (Admin only - delete all history records for a customer)
customerRouter.delete('/:id/history', authMiddleware, requireRole('admin'), (req: any, res) => {
  const user = req.user;
  const customerId = req.params.id;
  const { reason, hardDelete } = req.body || {};

  const customer = db.getCustomers().find((c) => c.id === customerId);
  if (!customer) {
    return res.status(404).json({ error: 'Customer not found' });
  }

  const jobs = db.getJobs();
  const now = new Date().toISOString();
  const deletionReason = reason?.trim() || `Admin deleted history for customer ${customer.name}`;

  if (hardDelete === true) {
    const remainingJobs = jobs.filter((j) => j.customerId !== customer.id);
    db.getJobs().length = 0;
    db.getJobs().push(...remainingJobs);

    db.logAudit({
      userId: user.id,
      userName: user.name,
      role: 'admin',
      action: 'HARD_DELETE_CUSTOMER_HISTORY',
      details: `Admin permanently purged all historical jobs for customer ${customer.name}. Reason: ${deletionReason}`,
    });

    db.save();
    return res.json({
      success: true,
      message: `All service history permanently purged for customer ${customer.name}`,
    });
  } else {
    let count = 0;
    jobs.forEach((j) => {
      if (j.customerId === customer.id && !j.isDeleted) {
        j.isDeleted = true;
        j.deletedAt = now;
        j.deletedBy = user.id;
        j.deletedByName = user.name;
        j.deletionReason = deletionReason;
        count++;
      }
    });

    db.logAudit({
      userId: user.id,
      userName: user.name,
      role: 'admin',
      action: 'DELETE_CUSTOMER_HISTORY',
      details: `Admin soft-deleted all ${count} history records for customer ${customer.name}. Reason: ${deletionReason}`,
    });

    db.save();
    return res.json({
      success: true,
      message: `Soft-deleted ${count} service history records for ${customer.name}`,
      deletedCount: count,
    });
  }
});

