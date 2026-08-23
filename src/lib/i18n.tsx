import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'ta';

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, defaultText?: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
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
    status_PAID: 'Paid in Full',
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
  },
  ta: {
    // App & Brand
    app_name: 'வோல்ட்வொர்க் AI',
    app_tagline: 'AI ஆற்றல் கொண்ட மின் சேவை & தொழிலாளர் மேலாண்மை தளம்',
    hero_title: 'ஸ்மார்ட் மின் சேவை மேலாண்மை, AI இன் ஆற்றலுடன்',
    hero_subtitle: 'மின் ஒப்பந்தக்காரர்கள், கள தொழில்நுட்ப வல்லுநர்கள் மற்றும் வாடிக்கையாளர்களுக்கான முழுமையான மேலாண்மை தளம்.',
    get_started: 'தொடங்குங்கள்',
    login: 'உள்நுழைக',
    sign_up: 'பதிவு செய்க',
    logout: 'வெளியேறு',
    dashboard: 'டாஷ்போர்டு',

    // Roles
    role_admin: 'நிர்வாகி / தலைமை எலக்ட்ரீஷியன்',
    role_customer: 'வாடிக்கையாளர்',
    role_worker: 'மின் பணியாளர் / தொழில்நுட்ப வல்லுநர்',

    // Navigation
    nav_overview: 'மேலோட்டம்',
    nav_jobs: 'பணிகள் & சேவை கோரிக்கைகள்',
    nav_workers: 'களப் பணியாளர்கள்',
    nav_customers: 'வாடிக்கையாளர்கள்',
    nav_billing: 'ரசீதுகள் & பில்கள்',
    nav_salaries: 'பணியாளர் சம்பளம்',
    nav_attendance: 'வருகைப் பதிவு',
    nav_categories: 'சேவை பிரிவுகள்',
    nav_sms_logs: 'SMS பதிவுகள்',
    nav_analytics: 'வணிக பகுப்பாய்வு',
    nav_audit_logs: 'தணிக்கை பதிவுகள்',
    nav_my_requests: 'எனது சேவை கோரிக்கைகள்',
    nav_new_request: 'மின் சேவை முன்பதிவு',
    nav_history: 'முந்தைய பழுதுபார்ப்பு வரலாறு',
    nav_profile: 'சுயவிவரம்',
    nav_assigned_jobs: 'ஒதுக்கப்பட்ட பணிகள்',
    nav_my_salary: 'எனது சம்பள விவரம்',

    // Job Statuses
    status_REQUESTED: 'கோரப்பட்டது',
    status_AI_ANALYSIS: 'AI பகுப்பாய்வு செய்கிறது',
    status_ASSIGNED: 'பணியாளர் நியமிக்கப்பட்டார்',
    status_ACCEPTED: 'பணி ஏற்கப்பட்டது',
    status_ON_THE_WAY: 'தொழில்நுட்ப வல்லுநர் வழியில் உள்ளார்',
    status_REACHED: 'இடத்தை அடைந்தார்',
    status_WORK_STARTED: 'பணி நடைபெறுகிறது',
    status_COMPLETED: 'பணி முடிந்தது',
    status_WAITING_FOR_ADMIN_VERIFICATION: 'நிர்வாக சரிபார்ப்புக்கு காத்திருக்கிறது',
    status_ADMIN_VERIFIED: 'நிர்வாகி சரிபார்த்து ஒப்புதல் அளித்தார்',
    status_PAYMENT_PENDING: 'கட்டணம் நிலுவையில் உள்ளது',
    status_PAID: 'கட்டணம் செலுத்தப்பட்டது',
    status_CLOSED: 'சேவை முடிவடைந்தது',

    // Priority
    priority_low: 'குறைந்த முன்னுரிமை',
    priority_medium: 'நடுத்தர முன்னுரிமை',
    priority_high: 'அவசர முன்னுரிமை',
    priority_emergency: 'அதி அவசரம் ⚡',

    // Actions & Buttons
    btn_request_service: 'மின் சேவை கோருங்கள்',
    btn_assign_worker: 'பணியாளரை நியமிக்கவும்',
    btn_accept_job: 'பணியை ஏற்கவும்',
    btn_reject_job: 'நிராகரிக்கவும்',
    btn_on_the_way: 'வழியில் உள்ளதாக குறிக்கவும்',
    btn_reached: 'இடத்தை அடைந்ததாக குறிக்கவும்',
    btn_start_work: 'மின் பணியைத் தொடங்கவும்',
    btn_submit_completion: 'முடிந்த பணியை சமர்ப்பிக்கவும்',
    btn_verify_bill: 'சரிபார்த்து இறுதி தொகையை நிர்ணயிக்கவும்',
    btn_send_sms: 'வாடிக்கையாளருக்கு SMS அனுப்பவும்',
    btn_pay_now: 'ஆன்லைனில் கட்டணம் செலுத்தவும்',
    btn_record_payment: 'கட்டணத்தை பதிவு செய்யவும்',
    btn_check_in: 'இன்றைய வருகைப் பதிவு',
    btn_check_out: 'பணி முடித்து வெளியேறுதல்',
    btn_add_worker: 'புதிய பணியாளரைச் சேர்க்கவும்',
    btn_add_material: 'பொருட்களைச் சேர்க்கவும்',
    btn_ai_analyze: 'AI பகுப்பாய்வு செய்யவும்',
    btn_refresh: 'புதுப்பி',
    btn_cancel: 'ரத்து செய்',
    btn_save: 'சேமிக்கவும்',
    btn_view_details: 'விவரங்களை காண்க',
    btn_view_invoice: 'ரசீதை காண்க',
    btn_print: 'ரசீதை அச்சிடுக',

    // Dashboard Cards
    card_total_jobs: 'மொத்த பணிகள்',
    card_pending_jobs: 'நிலுவையில் உள்ள கோரிக்கைகள்',
    card_active_jobs: 'களத்தில் உள்ளவை',
    card_completed_jobs: 'முடிந்த பணிகள்',
    card_total_workers: 'மொத்த பணியாளர்கள்',
    card_available_workers: 'இப்போது இருப்பவர்கள்',
    card_total_customers: 'மொத்த வாடிக்கையாளர்கள்',
    card_today_revenue: 'இன்றைய வருவாய்',
    card_monthly_revenue: 'மாதாந்திர வருவாய்',
    card_pending_payments: 'நிலுவை கட்டணங்கள்',
    card_total_salary: 'மொத்த சம்பளச் செலவு',
    card_pending_salary: 'நிலுவை சம்பளம்',
    card_estimated_profit: 'மதிப்பிடப்பட்ட நிகர லாபம்',
    card_avg_time: 'சராசரி பணி நேரம்',

    // Verification & Final Amount
    lbl_suggested_total: 'கணினி பரிந்துரைத்த தொகை',
    lbl_final_amount: 'நிர்வாகி ஒப்புதல் அளித்த இறுதி தொகை',
    lbl_material_cost: 'பொருட்கள் செலவு',
    lbl_labour_charge: 'கூலி / வேலை கட்டணம்',
    lbl_additional_charges: 'கூடுதல் கட்டணங்கள்',
    lbl_sms_status: 'வாடிக்கையாளர் SMS நிலை',
    lbl_gps_location: 'GPS சேவை இருப்பிடம்',
    lbl_live_distance: 'வாடிக்கையாளரிடமிருந்து தூரம்',
    lbl_before_photos: 'பழுதுபார்ப்பதற்கு முன் படங்கள்',
    lbl_after_photos: 'பழுதுபார்த்த பின் படங்கள்',
    lbl_safety_warning: 'பாதுகாப்பு எச்சரிக்கை',
    lbl_ai_diagnostic: 'AI தொழில்நுட்ப நுண்ணறிவு',
    lbl_recommended_worker: 'AI பரிந்துரைக்கும் பணியாளர்கள்',

    // Empty States
    empty_no_jobs: 'இன்னும் பணிகள் இல்லை',
    empty_no_completed_jobs: 'முடிக்கப்பட்ட பணிகள் எதுவும் இல்லை',
    empty_no_workers: 'பணியாளர்கள் இல்லை',
    empty_no_customers: 'வாடிக்கையாளர்கள் இல்லை',
    empty_no_payments: 'கட்டண பதிவுகள் இல்லை',
    empty_no_salaries: 'சம்பள பதிவுகள் இல்லை',
    empty_no_notifications: 'அறிவிப்புகள் எதுவும் இல்லை',
    empty_no_materials: 'பொருட்கள் சேர்க்கப்படவில்லை',
  },
};

const I18nContext = createContext<I18nContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string, def?: string) => def || key,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLangState] = useState<Language>(() => {
    return (localStorage.getItem('voltwork_lang') as Language) || 'en';
  });

  const setLanguage = (lang: Language) => {
    setLangState(lang);
    localStorage.setItem('voltwork_lang', lang);
  };

  const t = (key: string, defaultText?: string): string => {
    const text = translations[language]?.[key] || translations['en']?.[key] || defaultText || key;
    return text;
  };

  return <I18nContext.Provider value={{ language, setLanguage, t }}>{children}</I18nContext.Provider>;
};

export const useI18n = () => useContext(I18nContext);
