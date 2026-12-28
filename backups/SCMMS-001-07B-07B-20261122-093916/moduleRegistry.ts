export type SmartCmmsModuleStatus =
  | 'implemented'
  | 'planned';

export type SmartCmmsModuleGroup =
  | 'dashboard'
  | 'core'
  | 'healthcare'
  | 'analytics'
  | 'administration';

export interface SmartCmmsModule {
  id: string;
  path: string;
  group: SmartCmmsModuleGroup;
  label: {
    en: string;
    ar: string;
  };
  status: SmartCmmsModuleStatus;
}

export const smartCmmsModules: readonly SmartCmmsModule[] = [
  {
    id: 'dashboard',
    path: '/app/dashboard',
    group: 'dashboard',
    label: { en: 'Dashboard', ar: 'لوحة التحكم' },
    status: 'planned'
  },
  {
    id: 'assets',
    path: '/app/assets',
    group: 'core',
    label: { en: 'Asset Management', ar: 'إدارة الأصول' },
    status: 'planned'
  },
  {
    id: 'work-orders',
    path: '/app/work-orders',
    group: 'core',
    label: { en: 'Work Orders', ar: 'أوامر العمل' },
    status: 'planned'
  },
  {
    id: 'preventive-maintenance',
    path: '/app/preventive-maintenance',
    group: 'core',
    label: { en: 'Preventive Maintenance', ar: 'الصيانة الوقائية' },
    status: 'planned'
  },
  {
    id: 'inventory',
    path: '/app/inventory',
    group: 'core',
    label: { en: 'Inventory & Spare Parts', ar: 'المخزون وقطع الغيار' },
    status: 'planned'
  },
  {
    id: 'locations',
    path: '/app/locations',
    group: 'core',
    label: { en: 'Locations', ar: 'المواقع' },
    status: 'planned'
  },
  {
    id: 'requests',
    path: '/app/requests',
    group: 'core',
    label: { en: 'Service Requests', ar: 'طلبات الخدمة' },
    status: 'planned'
  },
  {
    id: 'purchase-orders',
    path: '/app/purchase-orders',
    group: 'core',
    label: { en: 'Purchase Orders', ar: 'أوامر الشراء' },
    status: 'planned'
  },
  {
    id: 'healthcare',
    path: '/app/healthcare',
    group: 'healthcare',
    label: { en: 'Healthcare', ar: 'القطاع الصحي' },
    status: 'implemented'
  },
  {
    id: 'biomedical',
    path: '/app/biomedical',
    group: 'healthcare',
    label: { en: 'Biomedical Engineering', ar: 'الهندسة الطبية' },
    status: 'planned'
  },
  {
    id: 'facilities',
    path: '/app/facilities',
    group: 'healthcare',
    label: { en: 'Healthcare Facilities', ar: 'المرافق الصحية' },
    status: 'planned'
  },
  {
    id: 'analytics',
    path: '/app/analytics',
    group: 'analytics',
    label: { en: 'Analytics & Reports', ar: 'التحليلات والتقارير' },
    status: 'planned'
  },
  {
    id: 'settings',
    path: '/app/settings',
    group: 'administration',
    label: { en: 'Settings & Administration', ar: 'الإعدادات والإدارة' },
    status: 'planned'
  }
];

export function getSmartCmmsModule(
  pathname: string
): SmartCmmsModule | undefined {
  return smartCmmsModules.find(
    (module) => module.path === pathname
  );
}
