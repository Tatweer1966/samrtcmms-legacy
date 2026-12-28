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
    status: 'implemented'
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


export interface SmartCmmsNavigationItem {
  id: string;
  path: string;
  label: {
    en: string;
    ar: string;
  };
  status: SmartCmmsModuleStatus;
}

export interface SmartCmmsNavigationGroup {
  id: string;
  label: {
    en: string;
    ar: string;
  };
  items: readonly SmartCmmsNavigationItem[];
}

export const smartCmmsNavigation: readonly SmartCmmsNavigationGroup[] = [
  {
    id: 'dashboard',
    label: { en: 'Dashboard', ar: 'لوحة التحكم' },
    items: [
      {
        id: 'dashboard',
        path: '/app/dashboard',
        label: { en: 'Executive Dashboard', ar: 'لوحة التحكم التنفيذية' },
        status: 'planned'
      }
    ]
  },
  {
    id: 'core',
    label: { en: 'Core CMMS', ar: 'إدارة الصيانة الرئيسية' },
    items: [
      {
        id: 'assets',
        path: '/app/assets',
        label: { en: 'Asset Management', ar: 'إدارة الأصول' },
        status: 'implemented'
      },
      {
        id: 'locations',
        path: '/app/locations',
        label: { en: 'Locations & Facilities', ar: 'المواقع والمرافق' },
        status: 'planned'
      },
      {
        id: 'work-orders',
        path: '/app/work-orders',
        label: { en: 'Work Orders', ar: 'أوامر العمل' },
        status: 'implemented'
      },
      {
        id: 'requests',
        path: '/app/requests',
        label: { en: 'Service Requests', ar: 'طلبات الخدمة' },
        status: 'planned'
      },
      {
        id: 'preventive-maintenance',
        path: '/app/preventive-maintenance',
        label: { en: 'Preventive Maintenance', ar: 'الصيانة الوقائية' },
        status: 'planned'
      },
      {
        id: 'meters',
        path: '/app/meters',
        label: { en: 'Meters & Readings', ar: 'العدادات والقراءات' },
        status: 'planned'
      },
      {
        id: 'inventory',
        path: '/app/inventory',
        label: { en: 'Inventory & Spare Parts', ar: 'المخزون وقطع الغيار' },
        status: 'planned'
      },
      {
        id: 'purchase-orders',
        path: '/app/purchase-orders',
        label: { en: 'Purchase Orders', ar: 'أوامر الشراء' },
        status: 'planned'
      },
      {
        id: 'vendors',
        path: '/app/vendors',
        label: { en: 'Vendors & Contractors', ar: 'الموردون والمقاولون' },
        status: 'planned'
      },
      {
        id: 'people-teams',
        path: '/app/people-teams',
        label: { en: 'People & Teams', ar: 'الأفراد وفرق العمل' },
        status: 'planned'
      },
      {
        id: 'files',
        path: '/app/files',
        label: { en: 'Files & Documents', ar: 'الملفات والمستندات' },
        status: 'planned'
      }
    ]
  },
  {
    id: 'healthcare',
    label: { en: 'Healthcare', ar: 'القطاع الصحي' },
    items: [
      {
        id: 'healthcare',
        path: '/app/healthcare',
        label: { en: 'Healthcare Overview', ar: 'نظرة عامة على القطاع الصحي' },
        status: 'implemented'
      },
      {
        id: 'biomedical',
        path: '/app/biomedical',
        label: { en: 'Biomedical Engineering', ar: 'الهندسة الطبية' },
        status: 'planned'
      },
      {
        id: 'facilities',
        path: '/app/facilities',
        label: { en: 'Healthcare Facilities', ar: 'المرافق الصحية' },
        status: 'planned'
      },
      {
        id: 'medical-equipment',
        path: '/app/medical-equipment',
        label: { en: 'Medical Equipment', ar: 'الأجهزة الطبية' },
        status: 'planned'
      },
      {
        id: 'calibration',
        path: '/app/calibration',
        label: { en: 'Compliance & Calibration', ar: 'الامتثال والمعايرة' },
        status: 'planned'
      }
    ]
  },
  {
    id: 'analytics',
    label: { en: 'Analytics & Reports', ar: 'التحليلات والتقارير' },
    items: [
      {
        id: 'analytics',
        path: '/app/analytics',
        label: { en: 'Analytics Overview', ar: 'نظرة عامة على التحليلات' },
        status: 'planned'
      },
      {
        id: 'work-order-analytics',
        path: '/app/work-order-analytics',
        label: { en: 'Work Order Analytics', ar: 'تحليلات أوامر العمل' },
        status: 'planned'
      },
      {
        id: 'asset-analytics',
        path: '/app/asset-analytics',
        label: { en: 'Asset Reliability & Cost', ar: 'موثوقية الأصول والتكاليف' },
        status: 'planned'
      },
      {
        id: 'inventory-analytics',
        path: '/app/inventory-analytics',
        label: { en: 'Inventory Consumption', ar: 'استهلاك المخزون' },
        status: 'planned'
      },
      {
        id: 'request-analytics',
        path: '/app/request-analytics',
        label: { en: 'Request Analytics', ar: 'تحليلات الطلبات' },
        status: 'planned'
      },
      {
        id: 'reports',
        path: '/app/reports',
        label: { en: 'Custom Reports', ar: 'التقارير المخصصة' },
        status: 'planned'
      }
    ]
  },
  {
    id: 'administration',
    label: { en: 'Administration', ar: 'الإعدادات والإدارة' },
    items: [
      {
        id: 'settings',
        path: '/app/settings',
        label: { en: 'General Settings', ar: 'الإعدادات العامة' },
        status: 'planned'
      },
      {
        id: 'users-roles',
        path: '/app/users-roles',
        label: { en: 'Users & Roles', ar: 'المستخدمون والصلاحيات' },
        status: 'planned'
      },
      {
        id: 'categories',
        path: '/app/categories',
        label: { en: 'Categories & Classifications', ar: 'الفئات والتصنيفات' },
        status: 'planned'
      },
      {
        id: 'custom-fields',
        path: '/app/custom-fields',
        label: { en: 'Custom Fields', ar: 'الحقول المخصصة' },
        status: 'planned'
      },
      {
        id: 'workflows',
        path: '/app/workflows',
        label: { en: 'Workflows & Checklists', ar: 'مسارات العمل وقوائم التحقق' },
        status: 'planned'
      },
      {
        id: 'integrations',
        path: '/app/integrations',
        label: { en: 'Integrations & API Keys', ar: 'التكاملات ومفاتيح API' },
        status: 'planned'
      },
      {
        id: 'imports',
        path: '/app/imports',
        label: { en: 'Data Import', ar: 'استيراد البيانات' },
        status: 'planned'
      },
      {
        id: 'audit',
        path: '/app/audit',
        label: { en: 'Audit & Security', ar: 'التدقيق والأمن' },
        status: 'planned'
      }
    ]
  }
];

export function getSmartCmmsNavigationItem(
  pathname: string
): SmartCmmsNavigationItem | undefined {
  for (const group of smartCmmsNavigation) {
    const item = group.items.find(
      (candidate) => candidate.path === pathname
    );

    if (item) {
      return item;
    }
  }

  return undefined;
}