import { Router } from 'express';
import { db, hashPassword } from '../db.ts';
import { authMiddleware, requireRole } from './auth.ts';
import type { WorkerProfile, User } from '../../types/index.ts';

export const workerRouter = Router();

// GET /api/workers (Admin: full details including salary info; Worker/Customer: public profile info)
workerRouter.get('/', authMiddleware, (req: any, res) => {
  const user = req.user;
  const workers = db.getWorkers();
  const jobs = db.getJobs();

  const enriched = workers.map((w) => {
    const workerJobs = jobs.filter((j) => j.assignedWorkerId === w.id);
    const completedCount = workerJobs.filter((j) => j.status === 'COMPLETED' || j.status === 'CLOSED' || j.status === 'PAID' || j.status === 'ADMIN_VERIFIED').length;
    const activeJob = workerJobs.find((j) => ['ASSIGNED', 'ACCEPTED', 'ON_THE_WAY', 'REACHED', 'WORK_STARTED'].includes(j.status));

    // Sanitization: If not admin and not the worker themselves, strip private salary/financial data
    const isSelf = user.role === 'worker' && w.userId === user.id;
    const isAdmin = user.role === 'admin';

    const baseData = {
      ...w,
      completedJobsCount: completedCount,
      activeJobId: activeJob?.id,
      activeJobTitle: activeJob?.category,
    };

    if (!isAdmin && !isSelf) {
      delete (baseData as any).basicSalary;
      delete (baseData as any).commissionRate;
      delete (baseData as any).salaryType;
    }

    return baseData;
  });

  return res.json(enriched);
});

// GET /api/workers/:id
workerRouter.get('/:id', authMiddleware, (req: any, res) => {
  const user = req.user;
  const worker = db.getWorkers().find((w) => w.id === req.params.id || w.userId === req.params.id);

  if (!worker) {
    return res.status(404).json({ error: 'Worker not found' });
  }

  const isSelf = user.role === 'worker' && worker.userId === user.id;
  const isAdmin = user.role === 'admin';

  const jobs = db.getJobs().filter((j) => j.assignedWorkerId === worker.id);
  const attendance = db.getAttendance().filter((a) => a.workerId === worker.id);
  const salaries = isAdmin || isSelf ? db.getSalaryRecords().filter((s) => s.workerId === worker.id) : [];

  const responseData: any = {
    ...worker,
    assignedJobs: jobs,
    attendance,
    salaryRecords: salaries,
  };

  if (!isAdmin && !isSelf) {
    delete responseData.basicSalary;
    delete responseData.commissionRate;
    delete responseData.salaryType;
    delete responseData.salaryRecords;
  }

  return res.json(responseData);
});

// POST /api/workers (Admin adds new worker with credentials)
workerRouter.post('/', authMiddleware, requireRole('admin'), (req: any, res) => {
  try {
    const {
      name,
      phone,
      email,
      password,
      skills,
      experienceYears,
      address,
      employmentType,
      salaryType,
      basicSalary,
      commissionRate,
    } = req.body;

    if (!name || !phone || !email || !password) {
      return res.status(400).json({ error: 'Name, phone, email, and initial password are required' });
    }

    const users = db.getUsers();
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: 'Email already in use' });
    }

    const userId = `usr-work-${Date.now()}`;
    const workerId = `work-${Date.now()}`;
    const now = new Date().toISOString();

    const newUser: any = {
      id: userId,
      name,
      email: email.toLowerCase(),
      phone,
      role: 'worker',
      avatarUrl: `https://api.dicebear.com/7.x/personas/svg?seed=${encodeURIComponent(name)}`,
      createdAt: now,
      status: 'active',
      passwordHash: hashPassword(password),
    };

    const newWorker: WorkerProfile = {
      id: workerId,
      userId,
      name,
      phone,
      email: email.toLowerCase(),
      avatarUrl: newUser.avatarUrl,
      skills: Array.isArray(skills) ? skills : skills ? [skills] : ['General'],
      experienceYears: Number(experienceYears) || 1,
      address: address || '',
      availability: 'available',
      isLocationSharing: false,
      joiningDate: now.split('T')[0],
      employmentType: employmentType || 'full_time',
      salaryType: salaryType || 'monthly',
      basicSalary: Number(basicSalary) || 18000,
      commissionRate: Number(commissionRate) || 5,
      status: 'active',
      completedJobsCount: 0,
      rating: 5.0,
    };

    users.push(newUser);
    db.getWorkers().push(newWorker);
    db.save();

    db.logAudit({
      userId: req.user.id,
      userName: req.user.name,
      role: 'admin',
      action: 'WORKER_CREATED',
      details: `Admin added electrician/worker ${name} (${email})`,
    });

    db.addNotification({
      recipientRole: 'admin',
      title: 'New Electrician Added',
      titleTa: 'புதிய பணியாளர் சேர்க்கப்பட்டார்',
      message: `${name} has been enrolled as a field technician.`,
      messageTa: `${name} கள தொழில்நுட்ப வல்லுநராக சேர்க்கப்பட்டுள்ளார்.`,
      type: 'salary_updated',
    });

    return res.status(201).json(newWorker);
  } catch (error) {
    console.error('Create worker error:', error);
    return res.status(500).json({ error: 'Failed to create worker' });
  }
});

// PUT /api/workers/:id (Admin updates worker, or worker updates own basic profile)
workerRouter.put('/:id', authMiddleware, (req: any, res) => {
  const user = req.user;
  const worker = db.getWorkers().find((w) => w.id === req.params.id || w.userId === req.params.id);

  if (!worker) {
    return res.status(404).json({ error: 'Worker not found' });
  }

  const isSelf = user.role === 'worker' && worker.userId === user.id;
  const isAdmin = user.role === 'admin';

  if (!isAdmin && !isSelf) {
    return res.status(403).json({ error: 'Unauthorized to edit worker' });
  }

  const {
    name,
    phone,
    avatarUrl,
    skills,
    experienceYears,
    address,
    availability,
    employmentType,
    salaryType,
    basicSalary,
    commissionRate,
    status,
  } = req.body;

  if (name) worker.name = name;
  if (phone) worker.phone = phone;
  if (avatarUrl) worker.avatarUrl = avatarUrl;
  if (address !== undefined) worker.address = address;

  if (isAdmin) {
    if (skills) worker.skills = Array.isArray(skills) ? skills : [skills];
    if (experienceYears !== undefined) worker.experienceYears = Number(experienceYears);
    if (availability) worker.availability = availability;
    if (employmentType) worker.employmentType = employmentType;
    if (salaryType) worker.salaryType = salaryType;
    if (basicSalary !== undefined) worker.basicSalary = Number(basicSalary);
    if (commissionRate !== undefined) worker.commissionRate = Number(commissionRate);
    if (status) worker.status = status;
  }

  const linkedUser = db.getUsers().find((u) => u.id === worker.userId);
  if (linkedUser) {
    if (name) linkedUser.name = name;
    if (phone) linkedUser.phone = phone;
    if (avatarUrl) linkedUser.avatarUrl = avatarUrl;
    if (status && isAdmin) linkedUser.status = status;
  }

  db.save();
  return res.json(worker);
});

// POST /api/workers/:id/location (Worker updates live GPS location with consent)
workerRouter.post('/:id/location', authMiddleware, (req: any, res) => {
  const user = req.user;
  const worker = db.getWorkers().find((w) => w.id === req.params.id || w.userId === user.id);

  if (!worker) {
    return res.status(404).json({ error: 'Worker not found' });
  }

  // Only worker themselves or admin can update location
  if (user.role === 'worker' && worker.userId !== user.id) {
    return res.status(403).json({ error: 'Cannot update other worker location' });
  }

  const { latitude, longitude, isLocationSharing } = req.body;

  if (latitude !== undefined && longitude !== undefined) {
    worker.currentLat = Number(latitude);
    worker.currentLng = Number(longitude);
    worker.locationUpdatedAt = new Date().toISOString();
  }

  if (isLocationSharing !== undefined) {
    worker.isLocationSharing = Boolean(isLocationSharing);
  }

  db.save();
  return res.json({
    success: true,
    currentLat: worker.currentLat,
    currentLng: worker.currentLng,
    locationUpdatedAt: worker.locationUpdatedAt,
    isLocationSharing: worker.isLocationSharing,
  });
});
