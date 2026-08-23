import { Router } from 'express';
import { db } from '../db.ts';
import { authMiddleware, requireRole } from './auth.ts';
import type { Job, JobMaterial, JobStatus, JobStatusHistoryItem, Invoice } from '../../types/index.ts';

export const jobRouter = Router();

// GET /api/jobs (Role-filtered)
jobRouter.get('/', authMiddleware, (req: any, res) => {
  const user = req.user;
  const allJobs = db.getJobs();
  const allMaterials = db.getJobMaterials();

  let filteredJobs: Job[] = [];

  if (user.role === 'admin') {
    filteredJobs = allJobs;
  } else if (user.role === 'customer') {
    const customer = db.getCustomers().find((c) => c.userId === user.id);
    if (!customer) return res.json([]);
    filteredJobs = allJobs.filter((j) => j.customerId === customer.id);
  } else if (user.role === 'worker') {
    const worker = db.getWorkers().find((w) => w.userId === user.id);
    if (!worker) return res.json([]);
    filteredJobs = allJobs.filter((j) => j.assignedWorkerId === worker.id);
  }

  // Enrich with materials
  const enriched = filteredJobs.map((j) => {
    const materials = allMaterials.filter((m) => m.jobId === j.id);
    const materialCost = materials.reduce((sum, m) => sum + m.totalPrice, 0);
    const labour = j.workDetails?.labourCharge || 0;
    const additional = j.workDetails?.additionalCharges || 0;
    const suggestedTotal = materialCost + labour + additional;

    return {
      ...j,
      materials,
      suggestedTotal: suggestedTotal > 0 ? suggestedTotal : undefined,
    };
  });

  return res.json(enriched.reverse());
});

// GET /api/jobs/:id
jobRouter.get('/:id', authMiddleware, (req: any, res) => {
  const user = req.user;
  const job = db.getJobs().find((j) => j.id === req.params.id);

  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  // Role validation
  if (user.role === 'customer') {
    const customer = db.getCustomers().find((c) => c.userId === user.id);
    if (!customer || job.customerId !== customer.id) {
      return res.status(403).json({ error: 'Access denied to this job' });
    }
  } else if (user.role === 'worker') {
    const worker = db.getWorkers().find((w) => w.userId === user.id);
    if (!worker || job.assignedWorkerId !== worker.id) {
      return res.status(403).json({ error: 'Access denied to unassigned job' });
    }
  }

  const materials = db.getJobMaterials().filter((m) => m.jobId === job.id);
  const history = db.getJobStatusHistory().filter((h) => h.jobId === job.id);
  const invoice = db.getInvoices().find((inv) => inv.jobId === job.id);
  const assignedWorker = job.assignedWorkerId ? db.getWorkers().find((w) => w.id === job.assignedWorkerId) : null;

  const materialCost = materials.reduce((sum, m) => sum + m.totalPrice, 0);
  const labour = job.workDetails?.labourCharge || 0;
  const additional = job.workDetails?.additionalCharges || 0;
  const suggestedTotal = materialCost + labour + additional;

  return res.json({
    ...job,
    materials,
    statusHistory: history,
    invoice,
    suggestedTotal,
    assignedWorkerDetails: assignedWorker
      ? {
          id: assignedWorker.id,
          name: assignedWorker.name,
          phone: assignedWorker.phone,
          avatarUrl: assignedWorker.avatarUrl,
          experienceYears: assignedWorker.experienceYears,
          currentLat: assignedWorker.currentLat,
          currentLng: assignedWorker.currentLng,
          locationUpdatedAt: assignedWorker.locationUpdatedAt,
          isLocationSharing: assignedWorker.isLocationSharing,
          rating: assignedWorker.rating,
        }
      : null,
  });
});

// POST /api/jobs (Create new job request)
jobRouter.post('/', authMiddleware, (req: any, res) => {
  try {
    const user = req.user;
    const {
      description,
      category,
      priority,
      preferredDate,
      address,
      latitude,
      longitude,
      notes,
      problemPhotoUrl,
      aiAnalysis,
      customerId: specifiedCustomerId,
    } = req.body;

    if (!description || !category) {
      return res.status(400).json({ error: 'Description and category are required' });
    }

    let customerId = '';
    let customerName = '';
    let customerPhone = '';
    let customerEmail = '';

    if (user.role === 'customer') {
      let customer = db.getCustomers().find((c) => c.userId === user.id);
      if (!customer) {
        customer = {
          id: `cust-${Date.now()}`,
          userId: user.id,
          name: user.name,
          phone: user.phone,
          email: user.email,
          address: address || '',
          latitude: latitude ? Number(latitude) : undefined,
          longitude: longitude ? Number(longitude) : undefined,
          createdAt: new Date().toISOString(),
        };
        db.getCustomers().push(customer);
      }
      customerId = customer.id;
      customerName = customer.name;
      customerPhone = customer.phone;
      customerEmail = customer.email;
    } else if (user.role === 'admin') {
      const customer = db.getCustomers().find((c) => c.id === specifiedCustomerId);
      if (!customer) {
        return res.status(400).json({ error: 'Valid customerId must be selected by admin' });
      }
      customerId = customer.id;
      customerName = customer.name;
      customerPhone = customer.phone;
      customerEmail = customer.email;
    } else {
      return res.status(403).json({ error: 'Workers cannot create service requests directly' });
    }

    const jobCount = db.getJobs().length + 1;
    const jobId = `JOB-${new Date().getFullYear()}-${String(jobCount).padStart(4, '0')}`;
    const now = new Date().toISOString();

    const newJob: Job = {
      id: jobId,
      customerId,
      customerName,
      customerPhone,
      customerEmail,
      address: address || 'Location Provided via GPS',
      latitude: latitude ? Number(latitude) : undefined,
      longitude: longitude ? Number(longitude) : undefined,
      description,
      category,
      priority: priority || 'medium',
      preferredDate: preferredDate || now.split('T')[0],
      problemPhotoUrl: problemPhotoUrl || undefined,
      aiAnalysis: aiAnalysis || undefined,
      status: 'REQUESTED',
      paymentStatus: 'pending',
      notes: notes || '',
      createdAt: now,
      updatedAt: now,
    };

    db.getJobs().push(newJob);

    // Initial status history
    const historyItem: JobStatusHistoryItem = {
      id: `hist-${Date.now()}`,
      jobId,
      status: 'REQUESTED',
      notes: 'Job request submitted by customer',
      updatedByUserId: user.id,
      updatedByName: user.name,
      role: user.role,
      timestamp: now,
      locationLat: latitude ? Number(latitude) : undefined,
      locationLng: longitude ? Number(longitude) : undefined,
    };
    db.getJobStatusHistory().push(historyItem);

    db.logAudit({
      userId: user.id,
      userName: user.name,
      role: user.role,
      action: 'JOB_CREATED',
      jobId,
      details: `New electrical service requested: ${category} (${priority || 'medium'})`,
    });

    db.addNotification({
      recipientRole: 'admin',
      title: 'New Service Request',
      titleTa: 'புதிய சேவை கோரிக்கை',
      message: `${customerName} requested ${category} service (${jobId})`,
      messageTa: `${customerName} ${category} சேவையைக் கோரியுள்ளார் (${jobId})`,
      jobId,
      type: 'job_created',
    });

    db.save();
    return res.status(201).json(newJob);
  } catch (error) {
    console.error('Job creation error:', error);
    return res.status(500).json({ error: 'Failed to create job request' });
  }
});

// POST /api/jobs/:id/assign (Admin assigns worker)
jobRouter.post('/:id/assign', authMiddleware, requireRole('admin'), (req: any, res) => {
  const job = db.getJobs().find((j) => j.id === req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });

  const { workerId, scheduledDate, notes } = req.body;
  const worker = db.getWorkers().find((w) => w.id === workerId);
  if (!worker) return res.status(400).json({ error: 'Worker not found' });

  const previousWorker = job.assignedWorkerName;
  job.assignedWorkerId = worker.id;
  job.assignedWorkerName = worker.name;
  job.assignedWorkerPhone = worker.phone;
  job.status = 'ASSIGNED';
  job.scheduledDate = scheduledDate || job.scheduledDate || new Date().toISOString();
  job.updatedAt = new Date().toISOString();
  if (notes) job.notes = (job.notes ? job.notes + '\n' : '') + `[Admin Note]: ${notes}`;

  worker.availability = 'on_job';

  const historyItem: JobStatusHistoryItem = {
    id: `hist-${Date.now()}`,
    jobId: job.id,
    status: 'ASSIGNED',
    notes: `Assigned to electrician ${worker.name}`,
    updatedByUserId: req.user.id,
    updatedByName: req.user.name,
    role: 'admin',
    timestamp: new Date().toISOString(),
  };
  db.getJobStatusHistory().push(historyItem);

  db.logAudit({
    userId: req.user.id,
    userName: req.user.name,
    role: 'admin',
    action: 'JOB_ASSIGNED',
    jobId: job.id,
    previousValue: previousWorker || 'None',
    newValue: worker.name,
    details: `Assigned job ${job.id} to worker ${worker.name}`,
  });

  // Notify Worker
  db.addNotification({
    userId: worker.userId,
    recipientRole: 'worker',
    title: 'New Job Assigned',
    titleTa: 'புதிய பணி ஒதுக்கப்பட்டது',
    message: `You have been assigned job ${job.id} (${job.category}) at ${job.address}`,
    messageTa: `உங்களுக்கு ${job.id} (${job.category}) பணி ${job.address} முகவரியில் ஒதுக்கப்பட்டுள்ளது`,
    jobId: job.id,
    type: 'worker_assigned',
  });

  // Notify Customer
  db.addNotification({
    recipientRole: 'customer',
    title: 'Technician Assigned',
    titleTa: 'தொழில்நுட்ப பணியாளர் நியமிக்கப்பட்டார்',
    message: `Electrician ${worker.name} (${worker.phone}) has been assigned to your request (${job.id}).`,
    messageTa: `மின் பணியாளர் ${worker.name} உங்கள் கோரிக்கைக்கு நியமிக்கப்பட்டுள்ளார் (${job.id}).`,
    jobId: job.id,
    type: 'worker_assigned',
  });

  db.save();
  return res.json(job);
});

// POST /api/jobs/:id/worker-status (Worker updates status: ACCEPTED, ON_THE_WAY, REACHED, WORK_STARTED, REJECTED)
jobRouter.post('/:id/worker-status', authMiddleware, requireRole('worker'), (req: any, res) => {
  const user = req.user;
  const worker = db.getWorkers().find((w) => w.userId === user.id);
  if (!worker) return res.status(403).json({ error: 'Worker profile not found' });

  const job = db.getJobs().find((j) => j.id === req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });

  if (job.assignedWorkerId !== worker.id) {
    return res.status(403).json({ error: 'Not authorized for this job' });
  }

  const { status, notes, latitude, longitude } = req.body;
  const validTransitions: JobStatus[] = ['ACCEPTED', 'ON_THE_WAY', 'REACHED', 'WORK_STARTED'];

  if (status === 'REJECTED') {
    job.assignedWorkerId = undefined;
    job.assignedWorkerName = undefined;
    job.assignedWorkerPhone = undefined;
    job.status = 'REQUESTED';
    worker.availability = 'available';

    const hist: JobStatusHistoryItem = {
      id: `hist-${Date.now()}`,
      jobId: job.id,
      status: 'REQUESTED',
      notes: `Rejected by worker ${worker.name}. Reason: ${notes || 'Busy'}`,
      updatedByUserId: user.id,
      updatedByName: user.name,
      role: 'worker',
      timestamp: new Date().toISOString(),
    };
    db.getJobStatusHistory().push(hist);

    db.addNotification({
      recipientRole: 'admin',
      title: 'Job Rejected by Electrician',
      titleTa: 'பணியாளரால் பணி நிராகரிக்கப்பட்டது',
      message: `${worker.name} could not accept job ${job.id}. Please reassign.`,
      messageTa: `${worker.name} ${job.id} பணியை ஏற்க முடியவில்லை. தயவுசெய்து மீண்டும் ஒதுக்கவும்.`,
      jobId: job.id,
      type: 'worker_rejected',
    });

    db.save();
    return res.json(job);
  }

  if (!validTransitions.includes(status)) {
    return res.status(400).json({ error: `Invalid worker status transition: ${status}` });
  }

  job.status = status;
  job.updatedAt = new Date().toISOString();

  if (latitude !== undefined && longitude !== undefined) {
    worker.currentLat = Number(latitude);
    worker.currentLng = Number(longitude);
    worker.locationUpdatedAt = new Date().toISOString();
  }

  if (status === 'ON_THE_WAY') {
    worker.isLocationSharing = true;
  }

  const hist: JobStatusHistoryItem = {
    id: `hist-${Date.now()}`,
    jobId: job.id,
    status,
    notes: notes || `Status updated to ${status}`,
    updatedByUserId: user.id,
    updatedByName: user.name,
    role: 'worker',
    timestamp: new Date().toISOString(),
    locationLat: latitude ? Number(latitude) : undefined,
    locationLng: longitude ? Number(longitude) : undefined,
  };
  db.getJobStatusHistory().push(hist);

  // Notify customer with helpful status message
  let notifMsg = `Job ${job.id} status is now ${status}`;
  let notifMsgTa = `பணி ${job.id} நிலை இப்போது ${status}`;
  let notifType: any = 'work_started';

  if (status === 'ACCEPTED') {
    notifMsg = `${worker.name} has accepted your service request.`;
    notifMsgTa = `${worker.name} உங்கள் சேவை கோரிக்கையை ஏற்றுக்கொண்டார்.`;
    notifType = 'worker_accepted';
  } else if (status === 'ON_THE_WAY') {
    notifMsg = `${worker.name} is on the way to your location.`;
    notifMsgTa = `${worker.name} உங்கள் இடத்திற்கு வந்துகொண்டிருக்கிறார்.`;
    notifType = 'worker_on_the_way';
  } else if (status === 'REACHED') {
    notifMsg = `${worker.name} has reached your service location.`;
    notifMsgTa = `${worker.name} உங்கள் சேவை இடத்தை அடைந்துள்ளார்.`;
    notifType = 'worker_reached';
  } else if (status === 'WORK_STARTED') {
    notifMsg = `${worker.name} has started the electrical repair work.`;
    notifMsgTa = `${worker.name} மின் பழுதுபார்ப்பு பணியைத் தொடங்கியுள்ளார்.`;
    notifType = 'work_started';
  }

  db.addNotification({
    recipientRole: 'customer',
    title: 'Service Status Update',
    titleTa: 'சேவை நிலை புதுப்பிப்பு',
    message: notifMsg,
    messageTa: notifMsgTa,
    jobId: job.id,
    type: notifType,
  });

  db.save();
  return res.json(job);
});

// POST /api/jobs/:id/worker-complete (Worker submits completed work details)
// STRICT RULE: Worker CANNOT approve the bill or set final customer amount!
jobRouter.post('/:id/worker-complete', authMiddleware, requireRole('worker'), (req: any, res) => {
  const user = req.user;
  const worker = db.getWorkers().find((w) => w.userId === user.id);
  if (!worker) return res.status(403).json({ error: 'Worker profile not found' });

  const job = db.getJobs().find((j) => j.id === req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });

  if (job.assignedWorkerId !== worker.id) {
    return res.status(403).json({ error: 'Not authorized for this job' });
  }

  const {
    workSummary,
    labourCharge,
    additionalCharges,
    additionalChargesReason,
    beforePhotos,
    afterPhotos,
    materialsList, // array of { materialName, quantity, unitPrice }
  } = req.body;

  const now = new Date().toISOString();

  // Save materials
  if (Array.isArray(materialsList)) {
    // remove previous materials for this job if any re-submit
    const allMaterials = db.getJobMaterials();
    const otherMaterials = allMaterials.filter((m) => m.jobId !== job.id);
    db.getJobMaterials().length = 0;
    db.getJobMaterials().push(...otherMaterials);

    materialsList.forEach((m: any) => {
      if (m.materialName && Number(m.quantity) > 0) {
        const item: JobMaterial = {
          id: `mat-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          jobId: job.id,
          materialName: m.materialName,
          quantity: Number(m.quantity) || 1,
          unitPrice: Number(m.unitPrice) || 0,
          totalPrice: (Number(m.quantity) || 1) * (Number(m.unitPrice) || 0),
          addedByWorkerId: worker.id,
          createdAt: now,
        };
        db.getJobMaterials().push(item);
      }
    });
  }

  job.workDetails = {
    description: workSummary || 'Work completed as requested',
    workSummary: workSummary || '',
    labourCharge: Number(labourCharge) || 0,
    additionalCharges: Number(additionalCharges) || 0,
    additionalChargesReason: additionalChargesReason || '',
    beforePhotos: Array.isArray(beforePhotos) ? beforePhotos : [],
    afterPhotos: Array.isArray(afterPhotos) ? afterPhotos : [],
    submittedAt: now,
  };

  // Status transitions to WAITING_FOR_ADMIN_VERIFICATION
  job.status = 'WAITING_FOR_ADMIN_VERIFICATION';
  job.completedAt = now;
  job.updatedAt = now;

  // Turn off active location sharing
  worker.isLocationSharing = false;
  worker.availability = 'available';
  worker.completedJobsCount = (worker.completedJobsCount || 0) + 1;

  const hist: JobStatusHistoryItem = {
    id: `hist-${Date.now()}`,
    jobId: job.id,
    status: 'WAITING_FOR_ADMIN_VERIFICATION',
    notes: `Work completed by ${worker.name}. Submitted for Admin verification.`,
    updatedByUserId: user.id,
    updatedByName: user.name,
    role: 'worker',
    timestamp: now,
  };
  db.getJobStatusHistory().push(hist);

  db.logAudit({
    userId: user.id,
    userName: user.name,
    role: 'worker',
    action: 'JOB_WORK_SUBMITTED',
    jobId: job.id,
    details: `${worker.name} submitted completion details for job ${job.id}`,
  });

  // Notify Admin for review
  db.addNotification({
    recipientRole: 'admin',
    title: 'Job Completed - Verification Required',
    titleTa: 'பணி முடிந்தது - நிர்வாக சரிபார்ப்பு தேவை',
    message: `${worker.name} completed job ${job.id}. Please review materials, labour and set final bill amount.`,
    messageTa: `${worker.name} ${job.id} பணியை முடித்தார். பொருட்கள், கூலியை சரிபார்த்து இறுதி தொகையை ஒப்புதல் அளிக்கவும்.`,
    jobId: job.id,
    type: 'work_completed',
  });

  db.save();
  return res.json(job);
});

// POST /api/jobs/:id/admin-verify (ADMIN ONLY: review, set final amount, approve bill)
// STRICT RULE: Only Admin can approve final amount & generate final bill!
jobRouter.post('/:id/admin-verify', authMiddleware, requireRole('admin'), (req: any, res) => {
  const user = req.user;
  const job = db.getJobs().find((j) => j.id === req.params.id);

  if (!job) return res.status(404).json({ error: 'Job not found' });

  const { finalAmount, notes } = req.body;

  if (finalAmount === undefined || isNaN(Number(finalAmount)) || Number(finalAmount) < 0) {
    return res.status(400).json({ error: 'Valid final amount is required' });
  }

  const materials = db.getJobMaterials().filter((m) => m.jobId === job.id);
  const materialCost = materials.reduce((sum, m) => sum + m.totalPrice, 0);
  const labourCharge = job.workDetails?.labourCharge || 0;
  const additionalCharges = job.workDetails?.additionalCharges || 0;
  const suggestedTotal = materialCost + labourCharge + additionalCharges;

  const now = new Date().toISOString();
  const prevAmount = job.finalAmount;

  job.finalAmount = Number(finalAmount);
  job.finalAmountApprovedBy = user.name;
  job.finalAmountApprovedAt = now;
  job.status = 'ADMIN_VERIFIED';
  job.paymentStatus = 'pending';
  job.verifiedAt = now;
  job.updatedAt = now;
  if (notes) job.notes = (job.notes ? job.notes + '\n' : '') + `[Verification Note]: ${notes}`;

  // Create or Update Invoice
  const invoices = db.getInvoices();
  let invoice = invoices.find((inv) => inv.jobId === job.id);
  if (!invoice) {
    const invCount = invoices.length + 1;
    invoice = {
      id: `INV-${new Date().getFullYear()}-${String(invCount).padStart(4, '0')}`,
      jobId: job.id,
      customerId: job.customerId,
      customerName: job.customerName,
      customerPhone: job.customerPhone,
      customerAddress: job.address,
      workerId: job.assignedWorkerId,
      workerName: job.assignedWorkerName,
      category: job.category,
      materialCost,
      labourCharge,
      additionalCharges,
      suggestedTotal,
      finalAmount: Number(finalAmount),
      approvedByAdminId: user.id,
      approvedByAdminName: user.name,
      approvedAt: now,
      status: 'pending',
      createdAt: now,
    };
    invoices.push(invoice);
  } else {
    invoice.materialCost = materialCost;
    invoice.labourCharge = labourCharge;
    invoice.additionalCharges = additionalCharges;
    invoice.suggestedTotal = suggestedTotal;
    invoice.finalAmount = Number(finalAmount);
    invoice.approvedByAdminId = user.id;
    invoice.approvedByAdminName = user.name;
    invoice.approvedAt = now;
  }

  const hist: JobStatusHistoryItem = {
    id: `hist-${Date.now()}`,
    jobId: job.id,
    status: 'ADMIN_VERIFIED',
    notes: `Bill verified and approved by Admin ${user.name}. Final Amount: ₹${finalAmount}`,
    updatedByUserId: user.id,
    updatedByName: user.name,
    role: 'admin',
    timestamp: now,
  };
  db.getJobStatusHistory().push(hist);

  db.logAudit({
    userId: user.id,
    userName: user.name,
    role: 'admin',
    action: 'JOB_VERIFIED_BILL_APPROVED',
    jobId: job.id,
    previousValue: prevAmount ? `₹${prevAmount}` : `Suggested ₹${suggestedTotal}`,
    newValue: `₹${finalAmount}`,
    details: `Admin ${user.name} approved final amount ₹${finalAmount} for job ${job.id}`,
  });

  // Notify Customer that final bill is approved and ready
  db.addNotification({
    recipientRole: 'customer',
    title: 'Bill Approved & Ready',
    titleTa: 'ரசீது ஒப்புதல் அளிக்கப்பட்டது',
    message: `Your electrical service (${job.id}) bill of ₹${finalAmount} has been approved. You can now view invoice and make payment.`,
    messageTa: `உங்கள் மின் சேவை (${job.id}) ₹${finalAmount} ரசீது ஒப்புதல் அளிக்கப்பட்டது. நீங்கள் தொகையை செலுத்தலாம்.`,
    jobId: job.id,
    type: 'bill_approved',
  });

  db.save();
  return res.json({ job, invoice });
});

// GET /api/jobs/customer/:customerId/history (Full previous repair history for a customer)
jobRouter.get('/customer/:customerId/history', authMiddleware, (req: any, res) => {
  const { customerId } = req.params;
  const user = req.user;

  const customer = db.getCustomers().find((c) => c.id === customerId);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  if (user.role === 'customer' && customer.userId !== user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const jobs = db.getJobs().filter((j) => j.customerId === customer.id);
  const allMaterials = db.getJobMaterials();

  const history = jobs.map((j) => ({
    ...j,
    materials: allMaterials.filter((m) => m.jobId === j.id),
  }));

  return res.json(history.reverse());
});
