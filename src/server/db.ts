import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  User,
  CustomerProfile,
  WorkerProfile,
  ServiceCategory,
  Job,
  JobMaterial,
  JobStatusHistoryItem,
  Invoice,
  PaymentRecord,
  SalaryRecord,
  AttendanceRecord,
  NotificationItem,
  SMSLog,
  AuditLog,
  LocationTracking,
} from '../types/index.ts';

interface DatabaseSchema {
  users: User[];
  customers: CustomerProfile[];
  workers: WorkerProfile[];
  serviceCategories: ServiceCategory[];
  jobs: Job[];
  jobMaterials: JobMaterial[];
  jobStatusHistory: JobStatusHistoryItem[];
  invoices: Invoice[];
  payments: PaymentRecord[];
  salaryRecords: SalaryRecord[];
  attendance: AttendanceRecord[];
  notifications: NotificationItem[];
  smsLogs: SMSLog[];
  auditLogs: AuditLog[];
  locationTracking: LocationTracking[];
}

const DB_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'voltwork.db.json');

// Default electrical service categories with Tamil names and descriptions
const DEFAULT_CATEGORIES: ServiceCategory[] = [
  {
    id: 'cat-fan',
    name: 'Fan Repair',
    nameTa: 'மின்விசிறி பழுதுபார்ப்பு',
    requiredSkill: 'Fan Repair',
    defaultRefPrice: 350,
    description: 'Ceiling fan, exhaust fan, regulator replacement, bearing and winding fix',
    iconName: 'Fan',
  },
  {
    id: 'cat-light',
    name: 'Light Repair',
    nameTa: 'விளக்கு பழுதுபார்ப்பு',
    requiredSkill: 'Lighting',
    defaultRefPrice: 250,
    description: 'LED lights, tube lights, chandelier, panel lights, floodlight repair',
    iconName: 'Lamp',
  },
  {
    id: 'cat-switch',
    name: 'Switch Repair',
    nameTa: 'சுவிட்ச் பழுதுபார்ப்பு',
    requiredSkill: 'Switchgear',
    defaultRefPrice: 200,
    description: 'Modular switch replacement, faulty switchboard, gang box inspection',
    iconName: 'ToggleRight',
  },
  {
    id: 'cat-socket',
    name: 'Socket Repair',
    nameTa: 'சாக்கெட் பழுதுபார்ப்பு',
    requiredSkill: 'Switchgear',
    defaultRefPrice: 250,
    description: '16A power socket, 6A standard socket, earthing check, burnt pin fix',
    iconName: 'Plug',
  },
  {
    id: 'cat-wiring',
    name: 'Wiring',
    nameTa: 'மின் வயரிங்',
    requiredSkill: 'Wiring',
    defaultRefPrice: 1200,
    description: 'Complete home wiring, conduit wiring, short circuit isolation, re-wiring',
    iconName: 'Cable',
  },
  {
    id: 'cat-mcb',
    name: 'MCB / DB',
    nameTa: 'MCB / விநியோக பலகை',
    requiredSkill: 'MCB / DB',
    defaultRefPrice: 800,
    description: 'Distribution board overhaul, MCB tripping fix, RCCB / ELCB installation',
    iconName: 'ShieldAlert',
  },
  {
    id: 'cat-motor',
    name: 'Motor',
    nameTa: 'மின் மோட்டார்',
    requiredSkill: 'Motors',
    defaultRefPrice: 1500,
    description: 'Single/Three-phase motor starter, winding diagnosis, capacitor change',
    iconName: 'Cpu',
  },
  {
    id: 'cat-pump',
    name: 'Pump',
    nameTa: 'பம்ப் பழுதுபார்ப்பு',
    requiredSkill: 'Motors',
    defaultRefPrice: 950,
    description: 'Submersible pump, borewell starter, monoblock water pump electricals',
    iconName: 'Activity',
  },
  {
    id: 'cat-inverter',
    name: 'Inverter',
    nameTa: 'இன்வெர்ட்டர் & பேட்டரி',
    requiredSkill: 'Inverter',
    defaultRefPrice: 850,
    description: 'Inverter home backup wiring, battery connection, changeover switch',
    iconName: 'BatteryCharging',
  },
  {
    id: 'cat-appliance',
    name: 'Appliance Electrical Issue',
    nameTa: 'சாதன மின் சிக்கல்',
    requiredSkill: 'Appliances',
    defaultRefPrice: 600,
    description: 'Geyser, heater, AC point electrical line, washing machine plug points',
    iconName: 'Wrench',
  },
  {
    id: 'cat-new-install',
    name: 'New Electrical Installation',
    nameTa: 'புதிய மின் நிறுவல்',
    requiredSkill: 'Wiring',
    defaultRefPrice: 3500,
    description: 'Full house electrification, meter box connection, earthing rod setup',
    iconName: 'Building',
  },
  {
    id: 'cat-emergency',
    name: 'Emergency',
    nameTa: 'அவசர மின் சேவை',
    requiredSkill: 'Emergency',
    defaultRefPrice: 1000,
    description: 'Electrical fire sparks, total power blackout, neutral wire break',
    iconName: 'Flame',
  },
  {
    id: 'cat-other',
    name: 'Other',
    nameTa: 'மற்றவை',
    requiredSkill: 'General',
    defaultRefPrice: 400,
    description: 'General electrical inspection, energy audit, miscellaneous repairs',
    iconName: 'HelpCircle',
  },
];

// Helper to hash passwords
export function hashPassword(plain: string): string {
  return crypto.createHash('sha256').update(plain + 'voltwork_salt_2026').digest('hex');
}

export function generateToken(user: User): string {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    timestamp: Date.now(),
  };
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

export function verifyToken(token?: string): { id: string; email: string; role: string; name: string } | null {
  if (!token) return null;
  try {
    const raw = Buffer.from(token, 'base64').toString('utf-8');
    const parsed = JSON.parse(raw);
    if (parsed.id && parsed.role) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

class Database {
  private data: DatabaseSchema = {
    users: [],
    customers: [],
    workers: [],
    serviceCategories: [],
    jobs: [],
    jobMaterials: [],
    jobStatusHistory: [],
    invoices: [],
    payments: [],
    salaryRecords: [],
    attendance: [],
    notifications: [],
    smsLogs: [],
    auditLogs: [],
    locationTracking: [],
  };

  private isLoaded = false;

  constructor() {
    this.init();
  }

  private init() {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
      } catch (err) {
        console.error('Error reading db file, re-initializing:', err);
        this.bootstrap();
      }
    } else {
      this.bootstrap();
    }

    // Ensure default categories exist
    if (!this.data.serviceCategories || this.data.serviceCategories.length === 0) {
      this.data.serviceCategories = [...DEFAULT_CATEGORIES];
      this.save();
    }

    // Ensure admin exists
    const adminExists = this.data.users?.some((u) => u.role === 'admin');
    if (!adminExists) {
      const defaultAdmin: User & { passwordHash: string } = {
        id: 'usr-admin-01',
        name: 'Master Electrician & Admin',
        email: 'admin@voltwork.ai',
        phone: '+91 98765 43210',
        role: 'admin',
        createdAt: new Date().toISOString(),
        status: 'active',
        passwordHash: hashPassword('admin123'),
      } as any;
      this.data.users.push(defaultAdmin);
      this.save();
    }

    this.isLoaded = true;
  }

  private bootstrap() {
    const defaultAdmin: User & { passwordHash: string } = {
      id: 'usr-admin-01',
      name: 'Master Electrician & Admin',
      email: 'admin@voltwork.ai',
      phone: '+91 98765 43210',
      role: 'admin',
      createdAt: new Date().toISOString(),
      status: 'active',
      passwordHash: hashPassword('admin123'),
    } as any;

    this.data = {
      users: [defaultAdmin],
      customers: [],
      workers: [],
      serviceCategories: [...DEFAULT_CATEGORIES],
      jobs: [],
      jobMaterials: [],
      jobStatusHistory: [],
      invoices: [],
      payments: [],
      salaryRecords: [],
      attendance: [],
      notifications: [],
      smsLogs: [],
      auditLogs: [],
      locationTracking: [],
    };
    this.save();
  }

  public save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write database file:', err);
    }
  }

  // Getters
  public getUsers() {
    return this.data.users;
  }
  public getCustomers() {
    return this.data.customers;
  }
  public getWorkers() {
    return this.data.workers;
  }
  public getServiceCategories() {
    return this.data.serviceCategories;
  }
  public getJobs() {
    return this.data.jobs;
  }
  public getJobMaterials() {
    return this.data.jobMaterials;
  }
  public getJobStatusHistory() {
    return this.data.jobStatusHistory;
  }
  public getInvoices() {
    return this.data.invoices;
  }
  public getPayments() {
    return this.data.payments;
  }
  public getSalaryRecords() {
    return this.data.salaryRecords;
  }
  public getAttendance() {
    return this.data.attendance;
  }
  public getNotifications() {
    return this.data.notifications;
  }
  public getSMSLogs() {
    return this.data.smsLogs;
  }
  public getAuditLogs() {
    return this.data.auditLogs;
  }
  public getLocationTracking() {
    if (!this.data.locationTracking) {
      this.data.locationTracking = [];
    }
    return this.data.locationTracking;
  }

  public addLocationTracking(entry: Omit<LocationTracking, 'id' | 'timestamp'>) {
    const item: LocationTracking = {
      id: `loc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    this.getLocationTracking().push(item);
    this.save();
    return item;
  }

  // Helpers
  public logAudit(entry: Omit<AuditLog, 'id' | 'timestamp'>) {
    const log: AuditLog = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    this.data.auditLogs.unshift(log);
    this.save();
    return log;
  }

  public addNotification(entry: Omit<NotificationItem, 'id' | 'createdAt' | 'isRead'>) {
    const item: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
      isRead: false,
      ...entry,
    };
    this.data.notifications.unshift(item);
    this.save();
    return item;
  }
}

export const db = new Database();
