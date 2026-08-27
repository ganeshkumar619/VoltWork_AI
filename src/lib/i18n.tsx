import React, { createContext, useContext } from 'react';

export type Language = 'en';

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, defaultText?: string) => string;
}

const translations: Record<string, string> = {
  // App & Brand
  app_name: 'VoltWork AI',
  app_tagline: 'AI-Powered Electrical Service & Workforce Management Platform',
  hero_title: 'Smart Electrical Service Management, Powered by AI',
  hero_subtitle: 'Complete enterprise ecosystem for electrical contractors, dispatchers, field technicians, and customers.',
  get_started: 'Get Started',
  login: 'Login',
  sign_up: 'Sign Up',
  logout: 'Sign Out',
  dashboard: 'Dashboard',

  // Roles
  role_admin: 'Admin / Electrician',
  role_customer: 'Customer',
  role_worker: 'Electrician / Worker',

  // Navigation
  nav_overview: 'Overview',
  nav_jobs: 'Jobs & Service Requests',
  nav_workers: 'Field Workers',
  nav_customers: 'Customers',
  nav_billing: 'Billing & Invoices',
  nav_salaries: 'Worker Salaries',
  nav_attendance: 'Attendance',
  nav_categories: 'Service Categories',
  nav_sms_logs: 'SMS Logs',
  nav_analytics: 'Analytics',
  nav_audit_logs: 'Audit Logs',
  nav_my_requests: 'My Service Requests',
  nav_new_request: 'Book Electrical Service',
  nav_history: 'Repair History',
  nav_profile: 'My Profile',
  nav_assigned_jobs: 'Assigned Jobs',
  nav_my_salary: 'My Salary & Pay',

  // Job Statuses
  status_REQUESTED: 'Requested',
  status_AI_ANALYSIS: 'AI Analyzing',
  status_ASSIGNED: 'Worker Assigned',
  status_ACCEPTED: 'Job Accepted',
  status_ON_THE_WAY: 'Technician On The Way',
  status_REACHED: 'Technician Reached',
  status_WORK_STARTED: 'Work In Progress',
  status_COMPLETED: 'Work Completed',
  status_WAITING_FOR_ADMIN_VERIFICATION: 'Waiting for Admin Verification',
  status_ADMIN_VERIFIED: 'Admin Verified & Approved',
  status_PAYMENT_PENDING: 'Payment Pending',
  status_PAID: 'PAID ✓',
  status_CLOSED: 'Service Closed',

  // Priority
  priority_low: 'Low Priority',
  priority_medium: 'Medium Priority',
  priority_high: 'High Priority',
  priority_emergency: 'Emergency ⚡',

  // Actions & Buttons
  btn_request_service: 'Request Electrical Service',
  btn_assign_worker: 'Assign Electrician',
  btn_accept_job: 'Accept Job',
  btn_reject_job: 'Decline',
  btn_on_the_way: 'Mark On The Way',
  btn_reached: 'Mark Reached Location',
  btn_start_work: 'Start Electrical Work',
  btn_submit_completion: 'Submit Completed Work',
  btn_verify_bill: 'Verify & Set Final Bill',
  btn_send_sms: 'Send SMS to Customer',
  btn_pay_now: 'Pay Invoice Online',
  btn_record_payment: 'Record Payment',
  btn_check_in: 'Daily Check-In',
  btn_check_out: 'Daily Check-Out',
  btn_add_worker: 'Add New Electrician',
  btn_add_material: 'Add Material Line Item',
  btn_ai_analyze: 'Run AI Problem Analysis',
  btn_refresh: 'Refresh',
  btn_cancel: 'Cancel',
  btn_save: 'Save Changes',
  btn_view_details: 'View Details',
  btn_view_invoice: 'View Invoice',
  btn_print: 'Print Receipt',

  // Dashboard Cards
  card_total_jobs: 'Total Jobs',
  card_pending_jobs: 'Pending Requests',
  card_active_jobs: 'Active on Field',
  card_completed_jobs: 'Completed Jobs',
  card_total_workers: 'Total Workers',
  card_available_workers: 'Available Now',
  card_total_customers: 'Total Customers',
  card_today_revenue: "Today's Revenue",
  card_monthly_revenue: 'Monthly Revenue',
  card_pending_payments: 'Pending Payments',
  card_total_salary: 'Total Salary Expense',
  card_pending_salary: 'Pending Salary Payout',
  card_estimated_profit: 'Estimated Net Profit',
  card_avg_time: 'Avg. Completion Time',

  // Verification & Final Amount
  lbl_suggested_total: 'System Suggested Total',
  lbl_final_amount: 'Final Admin-Approved Amount',
  lbl_material_cost: 'Material Cost',
  lbl_labour_charge: 'Labour Charge',
  lbl_additional_charges: 'Additional Charges',
  lbl_sms_status: 'Customer SMS Status',
  lbl_gps_location: 'GPS Service Coordinates',
  lbl_live_distance: 'Distance from Customer',
  lbl_before_photos: 'Before Repair Photos',
  lbl_after_photos: 'After Repair Photos',
  lbl_safety_warning: 'Safety Advisory',
  lbl_ai_diagnostic: 'AI Diagnostic Insights',
  lbl_recommended_worker: 'AI Recommended Technicians',

  // Empty States
  empty_no_jobs: 'No jobs yet',
  empty_no_completed_jobs: 'No completed jobs yet',
  empty_no_workers: 'No workers yet',
  empty_no_customers: 'No customers yet',
  empty_no_payments: 'No payments recorded',
  empty_no_salaries: 'No salary records',
  empty_no_notifications: 'No notifications',
  empty_no_materials: 'No materials added yet',
};

const I18nContext = createContext<I18nContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string, def?: string) => def || key,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const language: Language = 'en';
  const setLanguage = () => {};

  const t = (key: string, defaultText?: string): string => {
    return translations[key] || defaultText || key;
  };

  return <I18nContext.Provider value={{ language, setLanguage, t }}>{children}</I18nContext.Provider>;
};

export const useI18n = () => useContext(I18nContext);
