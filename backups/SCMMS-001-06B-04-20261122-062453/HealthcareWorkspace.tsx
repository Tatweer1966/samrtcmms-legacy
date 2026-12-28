import { useMemo, useState } from 'react';
import {
  Alert, Box, Button, Card, CardContent, Chip, Container, Dialog, DialogActions,
  DialogContent, DialogTitle, Grid, MenuItem, Stack, Tab, Tabs, TextField,
  Typography
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

type Domain = 'operations' | 'biomedical' | 'facilities' | 'resources' | 'analytics' | 'settings';
type State = 'open' | 'in_progress' | 'complete';
type RecordItem = { id: string; title: string; category: string; location: string; owner: string; priority: string; status: State; due: string; notes: string; assetId?: string; manufacturer?: string; serialNumber?: string; riskLevel?: string; lastService?: string; nextService?: string; quantity?: string; reorderPoint?: string; contractEnd?: string; workType?: string; completedAt?: string; partId?: string; partQty?: string; calibrationResult?: string; responseDue?: string; respondedAt?: string; resolutionDue?: string; downtimeHours?: string; laborCost?: string; partsCost?: string; contractId?: string; contractStart?: string; warrantyEnd?: string; supplierContact?: string; slaHours?: string };
const categoryOptions: Record<Domain, string[]> = { operations: ['Corrective', 'Preventive', 'Inspection', 'Service request'], biomedical: ['Medical device', 'Calibration', 'Electrical safety', 'Lifecycle'], facilities: ['HVAC', 'Electrical', 'Generator', 'Medical gases', 'Water', 'Elevators'], resources: ['Spare parts', 'Supplier', 'Contract', 'Warranty', 'Purchase request'], analytics: [], settings: ['Hospital', 'Department', 'Location', 'Asset classification', 'Priority', 'Maintenance template'] };
const extraFields: Record<Domain, (keyof RecordItem)[]> = { operations: ['assetId', 'workType', 'completedAt', 'partId', 'partQty', 'calibrationResult', 'responseDue', 'respondedAt', 'resolutionDue', 'downtimeHours', 'laborCost', 'partsCost', 'contractId'], biomedical: ['assetId', 'manufacturer', 'serialNumber', 'riskLevel', 'lastService', 'nextService'], facilities: ['assetId', 'lastService', 'nextService'], resources: ['assetId', 'quantity', 'reorderPoint', 'contractEnd', 'contractStart', 'warrantyEnd', 'supplierContact', 'slaHours'], analytics: [], settings: [] };
const dateFields = new Set(['lastService', 'nextService', 'contractEnd', 'completedAt', 'responseDue', 'respondedAt', 'resolutionDue', 'contractStart', 'warrantyEnd']);
const numericFields = new Set(['quantity', 'reorderPoint', 'partQty', 'downtimeHours', 'laborCost', 'partsCost', 'slaHours']);
const domains: Domain[] = ['operations', 'biomedical', 'facilities', 'resources', 'analytics', 'settings'];
const strings = {
  en: {
    title: 'SmartCmms Healthcare', notice: 'Frontend workbench: entries are held in memory only. No server changes or persistent transactions are performed.',
    operations: 'Maintenance Operations', biomedical: 'Biomedical Engineering', facilities: 'Facilities & Infrastructure', resources: 'Resources & Contracts', analytics: 'Analytics & Reports', settings: 'Settings & Configuration',
    search: 'Search records', category: 'Category', status: 'Status', all: 'All', open: 'Open', in_progress: 'In progress', complete: 'Completed',
    add: 'New record', edit: 'Edit', save: 'Save', cancel: 'Cancel', remove: 'Delete', titleField: 'Description / asset name',
    location: 'Hospital / department / location', owner: 'Assigned team / supplier', priority: 'Priority', due: 'Due date', notes: 'Notes',
    id: 'Reference', actions: 'Actions', empty: 'No records match your filters', total: 'Total records', outstanding: 'Outstanding', completed: 'Completed',
    overdue: 'Overdue', compliance: 'Completion rate', export: 'Export CSV', shortcuts: 'Existing application workflows',
    workorders: 'Work orders', assets: 'Assets', locations: 'Locations', requests: 'Service requests',
    confirmDelete: 'Delete this in-memory record?', newRecord: 'Create record', editRecord: 'Edit record',
    priorityHigh: 'High', priorityMedium: 'Medium', priorityLow: 'Low',
    operationsHint: 'Corrective and preventive maintenance, inspections, scheduling and work requests',
    biomedicalHint: 'Medical device registry, calibration, safety checks and lifecycle tracking',
    facilitiesHint: 'HVAC, electrical, generators, medical gases, water and building systems',
    resourcesHint: 'Parts, suppliers, purchase requests, warranties and service contracts',
    analyticsHint: 'Operational summaries calculated from current in-memory records',
    settingsHint: 'Departments, classifications, priorities and lookup records (frontend only)',
    validation: 'Description and location are required',
    stateNotice: 'Changes reset on page refresh. Use existing application screens for server-backed transactions.',
    assetId: 'Asset ID', workType: 'Maintenance type', completedAt: 'Completion date', manufacturer: 'Manufacturer', serialNumber: 'Serial number', riskLevel: 'Clinical risk', lastService: 'Last service', nextService: 'Next service', quantity: 'Stock quantity', reorderPoint: 'Reorder point', contractEnd: 'Contract expiry', details: 'Details', lowStock: 'Low stock', expiring: 'Expiring in 30 days', invalidDates: 'Next service cannot precede last service', invalidNumbers: 'Stock values must be non-negative numbers', selectCategory: 'Select category', print: 'Print', allDomains: 'All domains', assetMissing: 'Asset ID is required for biomedical equipment',
    cannotComplete: 'Enter a completion date before closing a work order', linkedAsset: 'Linked equipment', assetUnknown: 'Select an existing biomedical equipment ID', serviceHistory: 'Equipment service history', schedule: 'Upcoming biomedical service', noHistory: 'No work orders linked to this equipment', createWorkOrder: 'Create work order', linkedOrders: 'Linked work orders', selectAsset: 'Select equipment', closeAfterStart: 'Completion date cannot precede the work-order due date', activeOrders: 'Active work orders', missingEquipment: 'No biomedical equipment registered yet', equipment: 'Equipment', referenceWarning: 'Linked equipment cannot be deleted while referenced by work orders', partId: 'Spare part', partQty: 'Consumed quantity', calibrationResult: 'Calibration / inspection result', insufficientStock: 'Insufficient available spare-parts stock', invalidPart: 'Select a registered spare part', requiredPartQty: 'Enter a positive whole-number quantity', consumed: 'Consumed parts', available: 'Available stock', preventive: 'Preventive maintenance due', calibrationDue: 'Calibration / safety checks due', contractsDue: 'Contracts expiring within 30 days', inventoryLedger: 'Spare parts availability', partUsage: 'Work-order parts usage', notApplicable: 'Not applicable', responseDue: 'SLA response deadline', respondedAt: 'First response', resolutionDue: 'SLA resolution deadline', downtimeHours: 'Downtime (hours)', laborCost: 'Labor cost', partsCost: 'Other parts cost', contractId: 'Service contract', contractStart: 'Contract start', warrantyEnd: 'Warranty expiry', supplierContact: 'Supplier contact', slaHours: 'SLA target (hours)', slaBreached: 'SLA breaches', responseBreached: 'Response breaches', resolutionBreached: 'Resolution breaches', maintenanceCost: 'Total maintenance cost', downtimeTotal: 'Total downtime hours', preventiveRate: 'Preventive work orders', correctiveRate: 'Corrective work orders', contractCoverage: 'Equipment with contract', slaBoard: 'SLA exceptions', contractBoard: 'Contract and warranty monitoring', maintenanceReport: 'Maintenance performance', noExceptions: 'No exceptions in current records', contractUnknown: 'Select an existing contract', contractReferenced: 'This contract is referenced by a work order', dateOrderInvalid: 'End date cannot precede start date', responseDateInvalid: 'First response cannot precede work-order due date', resolutionDateInvalid: 'Resolution deadline cannot precede response deadline', invalidCost: 'Cost and downtime must be non-negative numbers', costCurrency: 'Cost amounts (currency as entered)', analyticsCaution: 'Metrics are indicative and use only current in-memory records; no contractual SLA policy is enforced by a server.'  
  },
  ar: {
    title: 'سمارت لإدارة الصيانة الطبية والمرافق الصحية', notice: 'واجهة تشغيل أولية: البيانات محفوظة في ذاكرة الصفحة فقط، دون عمليات على الخادم أو حفظ دائم.',
    operations: 'عمليات الصيانة', biomedical: 'الهندسة الطبية', facilities: 'المرافق والبنية التحتية', resources: 'الموارد والعقود', analytics: 'التحليلات والتقارير', settings: 'الإعدادات والتهيئة',
    search: 'بحث في السجلات', category: 'التصنيف', status: 'الحالة', all: 'الكل', open: 'مفتوح', in_progress: 'قيد التنفيذ', complete: 'مكتمل',
    add: 'سجل جديد', edit: 'تعديل', save: 'حفظ', cancel: 'إلغاء', remove: 'حذف', titleField: 'الوصف / اسم الأصل',
    location: 'المستشفى / القسم / الموقع', owner: 'الفريق المسؤول / المورد', priority: 'الأولوية', due: 'تاريخ الاستحقاق', notes: 'ملاحظات',
    id: 'المرجع', actions: 'إجراءات', empty: 'لا توجد سجلات مطابقة', total: 'إجمالي السجلات', outstanding: 'غير مكتمل', completed: 'مكتمل',
    overdue: 'متأخر', compliance: 'نسبة الإنجاز', export: 'تصدير CSV', shortcuts: 'مسارات النظام الحالية',
    workorders: 'أوامر العمل', assets: 'الأصول', locations: 'المواقع', requests: 'طلبات الخدمة',
    confirmDelete: 'هل تريد حذف هذا السجل المؤقت؟', newRecord: 'إنشاء سجل', editRecord: 'تعديل سجل',
    priorityHigh: 'عالية', priorityMedium: 'متوسطة', priorityLow: 'منخفضة',
    operationsHint: 'الصيانة التصحيحية والوقائية والفحص والجدولة وطلبات العمل',
    biomedicalHint: 'سجل الأجهزة الطبية والمعايرة وفحوص السلامة ودورة حياة الجهاز',
    facilitiesHint: 'التكييف والكهرباء والمولدات والغازات الطبية والمياه وأنظمة المباني',
    resourcesHint: 'قطع الغيار والموردون وطلبات الشراء والضمانات وعقود الخدمة',
    analyticsHint: 'مؤشرات تشغيلية محسوبة من السجلات المؤقتة الحالية',
    settingsHint: 'الأقسام والتصنيفات والأولويات وجداول التعريف (واجهة فقط)',
    validation: 'الوصف والموقع مطلوبان',
    stateNotice: 'تُفقد التغييرات عند تحديث الصفحة. استخدم شاشات النظام الحالية للمعاملات المرتبطة بالخادم.',
    assetId: 'رقم الأصل', workType: 'نوع الصيانة', completedAt: 'تاريخ الإغلاق', manufacturer: 'الشركة المصنعة', serialNumber: 'الرقم المسلسل', riskLevel: 'الخطورة السريرية', lastService: 'آخر صيانة', nextService: 'الصيانة القادمة', quantity: 'الكمية بالمخزن', reorderPoint: 'حد إعادة الطلب', contractEnd: 'انتهاء العقد', details: 'التفاصيل', lowStock: 'مخزون منخفض', expiring: 'تنتهي خلال 30 يومًا', invalidDates: 'لا يجوز أن تسبق الصيانة القادمة آخر صيانة', invalidNumbers: 'يجب أن تكون الكميات أرقامًا غير سالبة', selectCategory: 'اختر التصنيف', print: 'طباعة', allDomains: 'جميع المجالات', assetMissing: 'رقم الأصل مطلوب للأجهزة الطبية', cannotComplete: 'أدخل تاريخ الإغلاق قبل إكمال أمر العمل',
    linkedAsset: 'الجهاز المرتبط',
    assetUnknown: 'اختر رقم جهاز طبي مسجل أو تحقق من عدم تكرار الرقم',
    serviceHistory: 'سجل صيانة الجهاز',
    schedule: 'الصيانة الطبية القادمة',
    noHistory: 'لا توجد أوامر عمل مرتبطة بهذا الجهاز',
    createWorkOrder: 'إنشاء أمر عمل',
    linkedOrders: 'أوامر العمل المرتبطة',
    selectAsset: 'اختر الجهاز',
    closeAfterStart: 'لا يجوز أن يسبق تاريخ الإغلاق تاريخ استحقاق أمر العمل',
    activeOrders: 'أوامر العمل النشطة',
    missingEquipment: 'لا توجد أجهزة طبية مسجلة بعد',
    equipment: 'الأجهزة الطبية',
    referenceWarning: 'لا يمكن حذف جهاز مرتبط بأوامر عمل', partId: 'قطعة الغيار', partQty: 'الكمية المستهلكة', calibrationResult: 'نتيجة المعايرة / الفحص', insufficientStock: 'رصيد قطع الغيار المتاح غير كاف', invalidPart: 'اختر قطعة غيار مسجلة', requiredPartQty: 'أدخل كمية صحيحة موجبة', consumed: 'القطع المستهلكة', available: 'الرصيد المتاح', preventive: 'الصيانة الوقائية المستحقة', calibrationDue: 'المعايرة وفحوص السلامة المستحقة', contractsDue: 'العقود التي تنتهي خلال 30 يوماً', inventoryLedger: 'أرصدة قطع الغيار', partUsage: 'استهلاك قطع الغيار بأوامر العمل', notApplicable: 'غير منطبق', responseDue: 'الموعد النهائي للاستجابة', respondedAt: 'الاستجابة الأولى', resolutionDue: 'الموعد النهائي للحل', downtimeHours: 'ساعات توقف الجهاز', laborCost: 'تكلفة العمالة', partsCost: 'تكلفة قطع إضافية', contractId: 'عقد الخدمة', contractStart: 'بداية العقد', warrantyEnd: 'انتهاء الضمان', supplierContact: 'بيانات اتصال المورد', slaHours: 'هدف اتفاقية مستوى الخدمة (ساعات)', slaBreached: 'تجاوزات مستوى الخدمة', responseBreached: 'تجاوزات الاستجابة', resolutionBreached: 'تجاوزات الحل', maintenanceCost: 'إجمالي تكاليف الصيانة', downtimeTotal: 'إجمالي ساعات التوقف', preventiveRate: 'أوامر الصيانة الوقائية', correctiveRate: 'أوامر الصيانة التصحيحية', contractCoverage: 'الأجهزة المرتبطة بعقد', slaBoard: 'استثناءات مستوى الخدمة', contractBoard: 'متابعة العقود والضمانات', maintenanceReport: 'أداء الصيانة', noExceptions: 'لا توجد استثناءات في السجلات الحالية', contractUnknown: 'اختر عقد خدمة مسجلاً', contractReferenced: 'هذا العقد مرتبط بأمر عمل', dateOrderInvalid: 'لا يجوز أن يسبق تاريخ الانتهاء تاريخ البداية', responseDateInvalid: 'لا يجوز أن تسبق الاستجابة الأولى تاريخ استحقاق أمر العمل', resolutionDateInvalid: 'لا يجوز أن يسبق موعد الحل موعد الاستجابة', invalidCost: 'يجب أن تكون التكلفة وساعات التوقف أرقاماً غير سالبة', costCurrency: 'مبالغ التكلفة (بالعملة المدخلة)', analyticsCaution: 'المؤشرات استرشادية من سجلات الذاكرة الحالية فقط ولا يطبق الخادم سياسة اتفاقية مستوى الخدمة.' 
  }
};
const seed: Record<Domain, RecordItem[]> = {
  operations: [
    { id: 'WO-001', title: 'Ventilator corrective maintenance', category: 'Corrective', location: 'ICU', owner: 'Biomedical team', priority: 'High', status: 'open', due: '2026-12-01', notes: 'Inspect alarm and airflow', assetId: 'EQ-001' },
    { id: 'PM-002', title: 'Monthly infusion pump inspection', category: 'Preventive', location: 'Ward A', owner: 'Biomedical team', priority: 'Medium', status: 'in_progress', due: '2026-12-05', notes: '', assetId: 'EQ-002' }
  ],
  biomedical: [
    { id: 'BIO-001', title: 'Patient monitor', category: 'Medical device', location: 'ICU', owner: 'Biomedical team', priority: 'High', status: 'open', due: '2026-12-10', notes: 'Calibration due', assetId: 'EQ-001', manufacturer: 'Generic', serialNumber: 'SN-001', riskLevel: 'High', nextService: '2026-12-10' },
    { id: 'BIO-002', title: 'Infusion pump', category: 'Calibration', location: 'Ward A', owner: 'Biomedical team', priority: 'Medium', status: 'complete', due: '2026-12-12', notes: '', assetId: 'EQ-002', nextService: '2026-12-12' }
  ],
  facilities: [
    { id: 'FAC-001', title: 'Air handling unit', category: 'HVAC', location: 'Operating theatres', owner: 'Facilities team', priority: 'High', status: 'in_progress', due: '2026-12-02', notes: 'Filter inspection' },
    { id: 'FAC-002', title: 'Emergency generator', category: 'Electrical', location: 'Utility building', owner: 'Facilities team', priority: 'High', status: 'open', due: '2026-12-03', notes: 'Load test' }
  ],
  resources: [
    { id: 'RES-001', title: 'Ventilator filter stock', category: 'Spare parts', location: 'Central store', owner: 'Procurement', priority: 'Medium', status: 'open', due: '2026-12-08', notes: 'Reorder review', quantity: '12', reorderPoint: '5' },
    { id: 'CON-001', title: 'Imaging equipment service agreement', category: 'Contract', location: 'Radiology', owner: 'Contracts', priority: 'High', status: 'in_progress', due: '2026-12-15', notes: 'SLA review' }
  ],
  analytics: [], settings: [
    { id: 'CFG-001', title: 'Critical care', category: 'Department', location: 'Hospital', owner: 'Administrator', priority: 'Medium', status: 'complete', due: '', notes: '' },
    { id: 'CFG-002', title: 'Medical gases', category: 'Asset classification', location: 'Hospital', owner: 'Administrator', priority: 'Medium', status: 'complete', due: '', notes: '' }
  ]
};
const blank = (): RecordItem => ({ id: '', title: '', category: '', location: '', owner: '', priority: 'Medium', status: 'open', due: '', notes: '' });
const csvCell = (value: string) => '"' + value.replace(/"/g, '""') + '"';

export default function HealthcareWorkspace() {
  const { i18n } = useTranslation();
  const language = i18n.language.toLowerCase().startsWith('ar') ? 'ar' : 'en';
  const s = strings[language];
  const [domain, setDomain] = useState<Domain>('operations');
  const [records, setRecords] = useState<Record<Domain, RecordItem[]>>(seed);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [editor, setEditor] = useState<RecordItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [selectedAsset, setSelectedAsset] = useState('');
  const biomedicalAssets = records.biomedical.filter((item) => item.category === 'Medical device' || Boolean(item.assetId));
  const equipmentIds = new Set(biomedicalAssets.map((item) => item.assetId).filter(Boolean));
  const selectedEquipment = biomedicalAssets.find((item) => item.assetId === selectedAsset);
  const linkedOrders = records.operations.filter((item) => item.assetId && item.assetId === selectedAsset);
  const dueEquipment = biomedicalAssets.filter((item) => item.nextService && item.nextService <= new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
  const current = domain === 'analytics' ? domains.filter((d) => d !== 'analytics').reduce<RecordItem[]>((acc, d) => acc.concat(records[d]), []) : records[domain];
  const filtered = useMemo(() => current.filter((item) =>
    (status === 'all' || item.status === status) &&
    [item.id, item.title, item.category, item.location, item.owner].join(' ').toLowerCase().includes(query.toLowerCase())
  ), [current, query, status]);
  const completed = current.filter((item) => item.status === 'complete').length;
  const overdue = current.filter((item) => item.status !== 'complete' && item.due && item.due < new Date().toISOString().slice(0, 10)).length;
  const parts = records.resources.filter((item) => item.category === 'Spare parts');
  const consumedQuantity = (partId: string, excludedOrderId?: string): number => records.operations
    .filter((order) => order.id !== excludedOrderId && order.status === 'complete' && order.partId === partId)
    .reduce((sum, order) => sum + Number(order.partQty || 0), 0);
  const availableQuantity = (part: RecordItem, excludedOrderId?: string): number => Number(part.quantity || 0) - consumedQuantity(part.id, excludedOrderId);
  const upcomingPM = records.operations.filter((item) => item.category === 'Preventive' && item.status !== 'complete' && item.due && item.due <= new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
  const upcomingCalibration = records.biomedical.filter((item) => (item.category === 'Calibration' || item.category === 'Electrical safety') && item.nextService && item.nextService <= new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
  const save = () => {
    if (!editor || !editor.title.trim() || !editor.location.trim()) { setError(s.validation); return; }
    if (domain === 'biomedical' && editor.category === 'Medical device' && !editor.assetId?.trim()) { setError(s.assetMissing); return; }
    if (domain === 'operations' && editor.assetId && !equipmentIds.has(editor.assetId)) { setError(s.assetUnknown); return; }
    if (domain === 'biomedical' && editingId && records.biomedical.some((item) => item.id === editingId && item.assetId !== editor.assetId) && records.operations.some((order) => order.assetId === records.biomedical.find((item) => item.id === editingId)?.assetId)) { setError(s.referenceWarning); return; }
    if (domain === 'biomedical' && editor.assetId && records.biomedical.some((item) => item.id !== editingId && item.assetId === editor.assetId)) { setError(s.assetUnknown); return; }
    if (domain === 'operations' && editor.contractId && !records.resources.some((item) => item.id === editor.contractId && item.category === 'Contract')) { setError(s.contractUnknown); return; }
    if (domain === 'resources' && editor.contractStart && editor.contractEnd && editor.contractEnd < editor.contractStart) { setError(s.dateOrderInvalid); return; }
    if (domain === 'operations' && editor.respondedAt && editor.due && editor.respondedAt < editor.due) { setError(s.responseDateInvalid); return; }
    if (domain === 'operations' && editor.responseDue && editor.resolutionDue && editor.resolutionDue < editor.responseDue) { setError(s.resolutionDateInvalid); return; }
    if (['downtimeHours', 'laborCost', 'partsCost', 'slaHours'].some((key) => { const value = editor[key as keyof RecordItem]; return value !== undefined && value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0); })) { setError(s.invalidCost); return; }
    if (domain === 'operations' && editor.partId) {
      const part = parts.find((item) => item.id === editor.partId);
      if (!part) { setError(s.invalidPart); return; }
      const qty = Number(editor.partQty);
      if (!Number.isSafeInteger(qty) || qty <= 0) { setError(s.requiredPartQty); return; }
      if (editor.status === 'complete' && qty > availableQuantity(part, editingId || undefined)) { setError(s.insufficientStock); return; }
    }
    if (domain === 'operations' && !editor.partId && editor.partQty && Number(editor.partQty) > 0) { setError(s.invalidPart); return; }
    if (domain === 'resources' && editor.category === 'Spare parts') {
      const consumed = editingId ? consumedQuantity(editingId) : 0;
      if (Number(editor.quantity || 0) < consumed) { setError(s.insufficientStock); return; }
    }
    if (domain === 'operations' && editor.status === 'complete' && editor.completedAt && editor.due && editor.completedAt < editor.due) { setError(s.closeAfterStart); return; }
    if (editor.lastService && editor.nextService && editor.nextService < editor.lastService) { setError(s.invalidDates); return; }
    if (['quantity', 'reorderPoint'].some((key) => { const value = editor[key as keyof RecordItem]; return value !== undefined && value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0); })) { setError(s.invalidNumbers); return; }
    if (domain === 'operations' && editor.status === 'complete' && !editor.completedAt) { setError(s.cannotComplete); return; }
    const item = { ...editor, id: editingId || `${domain.toUpperCase().slice(0, 3)}-${Date.now()}` };
    setRecords((previous) => ({ ...previous, [domain]: editingId ? previous[domain].map((row) => row.id === editingId ? item : row) : [...previous[domain], item] }));
    setEditor(null); setEditingId(null); setError('');
  };
  const exportCsv = () => {
    const keys: (keyof RecordItem)[] = ['id', 'title', 'category', 'location', 'owner', 'priority', 'status', 'due', 'notes', 'assetId', 'workType', 'completedAt', 'partId', 'partQty', 'calibrationResult', 'responseDue', 'respondedAt', 'resolutionDue', 'downtimeHours', 'laborCost', 'partsCost', 'contractId', 'contractStart', 'contractEnd', 'warrantyEnd', 'supplierContact', 'slaHours'];
    const csv = [keys.join(','), ...filtered.map((item) => keys.map((key) => csvCell(item[key] || '')).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = `smartcmms-${domain}.csv`; anchor.click(); URL.revokeObjectURL(url);
  };
  const today = new Date().toISOString().slice(0, 10);
  const within30 = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  const lowStock = records.resources.filter((r) => r.category === 'Spare parts' && r.quantity !== undefined && r.reorderPoint !== undefined && availableQuantity(r) <= Number(r.reorderPoint)).length;
  const expiring = records.resources.filter((r) => r.contractEnd && r.contractEnd >= today && r.contractEnd <= within30).length;
  const serviceContracts = records.resources.filter((item) => item.category === 'Contract');
  const responseBreaches = records.operations.filter((item) => item.responseDue && (item.respondedAt ? item.respondedAt > item.responseDue : item.status !== 'complete' && item.responseDue < today));
  const resolutionBreaches = records.operations.filter((item) => item.resolutionDue && (item.completedAt ? item.completedAt > item.resolutionDue : item.status !== 'complete' && item.resolutionDue < today));
  const breachedOrders = records.operations.filter((item) => responseBreaches.includes(item) || resolutionBreaches.includes(item));
  const totalCost = records.operations.reduce((sum, item) => sum + Number(item.laborCost || 0) + Number(item.partsCost || 0), 0);
  const totalDowntime = records.operations.reduce((sum, item) => sum + Number(item.downtimeHours || 0), 0);
  const contractsAndWarranties = records.resources.filter((item) => item.category === 'Contract' || item.category === 'Warranty');
  const shortcuts = [
    { name: s.workorders, path: '/app/work-orders' }, { name: s.assets, path: '/app/assets' },
    { name: s.locations, path: '/app/locations' }, { name: s.requests, path: '/app/requests' }
  ];
  return (
    <Container maxWidth="xl" sx={{ py: 3 }} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <Stack spacing={2}>
        <Typography variant="h3">{s.title}</Typography>
        <Alert severity="info">{s.notice}</Alert>
        <Card><Tabs value={domain} onChange={(_, value: Domain) => { setDomain(value); setQuery(''); setStatus('all'); }} variant="scrollable" scrollButtons="auto">
          {domains.map((name) => <Tab key={name} value={name} label={s[name]} />)}
        </Tabs></Card>
        <Typography color="text.secondary">{s[(domain + 'Hint') as keyof typeof s]}</Typography>
        <Grid container spacing={2}>
          {[
            { label: s.total, value: current.length },
            { label: s.outstanding, value: current.length - completed },
            { label: s.completed, value: completed },
            { label: s.overdue, value: overdue },
            { label: s.compliance, value: `${current.length ? Math.round(completed * 100 / current.length) : 0}%` },
            ...(domain === 'resources' || domain === 'analytics' ? [{ label: s.lowStock, value: lowStock }, { label: s.expiring, value: expiring }] : [])
          ].map(({ label, value }) => <Grid item xs={6} md key={label}><Card><CardContent><Typography color="text.secondary">{label}</Typography><Typography variant="h4">{value}</Typography></CardContent></Card></Grid>)}
        </Grid>
        {(domain === 'analytics' || domain === 'operations' || domain === 'biomedical' || domain === 'resources') && <Grid container spacing={2}>
          {[
            { label: s.preventive, value: upcomingPM.length },
            { label: s.calibrationDue, value: upcomingCalibration.length },
            { label: s.contractsDue, value: expiring },
            { label: s.consumed, value: records.operations.filter((item) => item.status === 'complete').reduce((total, item) => total + Number(item.partQty || 0), 0) }
          ].map(({ label, value }) => <Grid item xs={6} md={3} key={label}><Card><CardContent><Typography color="text.secondary">{label}</Typography><Typography variant="h5">{value}</Typography></CardContent></Card></Grid>)}
        </Grid>}
        {(domain === 'analytics' || domain === 'operations' || domain === 'resources') && <Card><CardContent><Stack spacing={2}>
          <Typography variant="h6">{s.maintenanceReport}</Typography>
          <Alert severity="info">{s.analyticsCaution}</Alert>
          <Grid container spacing={2}>{[
            { label: s.responseBreached, value: responseBreaches.length },
            { label: s.resolutionBreached, value: resolutionBreaches.length },
            { label: s.maintenanceCost, value: totalCost.toFixed(2) },
            { label: s.downtimeTotal, value: totalDowntime.toFixed(1) },
            { label: s.preventiveRate, value: records.operations.filter((item) => item.category === 'Preventive').length },
            { label: s.correctiveRate, value: records.operations.filter((item) => item.category === 'Corrective').length },
            { label: s.contractCoverage, value: new Set(records.operations.filter((item) => item.contractId && item.assetId).map((item) => item.assetId)).size }
          ].map(({ label, value }) => <Grid item xs={6} md={3} key={label}><Typography color="text.secondary">{label}</Typography><Typography variant="h6">{value}</Typography></Grid>)}</Grid>
          <Typography variant="subtitle1">{s.slaBoard} ({breachedOrders.length})</Typography>
          {breachedOrders.length === 0 ? <Typography>{s.noExceptions}</Typography> : breachedOrders.map((item) => <Typography key={item.id} variant="body2">{item.id} — {item.title} — {responseBreaches.includes(item) ? s.responseBreached : ''} {resolutionBreaches.includes(item) ? s.resolutionBreached : ''}</Typography>)}
        </Stack></CardContent></Card>}
        {(domain === 'resources' || domain === 'analytics') && <Card><CardContent><Stack spacing={1}>
          <Typography variant="h6">{s.contractBoard}</Typography>
          {contractsAndWarranties.length === 0 ? <Typography>{s.empty}</Typography> : contractsAndWarranties.map((item) => <Typography key={item.id} variant="body2">{item.id} — {item.title} — {item.owner} — {s.contractEnd}: {item.contractEnd || s.notApplicable} — {s.warrantyEnd}: {item.warrantyEnd || s.notApplicable}</Typography>)}
        </Stack></CardContent></Card>}
        {(domain === 'resources' || domain === 'analytics') && <Card><CardContent><Typography variant="h6">{s.inventoryLedger}</Typography>
          {parts.length === 0 ? <Typography>{s.empty}</Typography> : parts.map((part) => <Stack key={part.id} direction="row" justifyContent="space-between" sx={{ py: 1, borderBottom: '1px solid', borderColor: 'divider' }}><Typography>{part.id} — {part.title}</Typography><Typography>{s.available}: {availableQuantity(part)} / {part.quantity || 0}</Typography></Stack>)}
        </CardContent></Card>}
        <Card><CardContent><Stack spacing={2}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField size="small" label={s.search} value={query} onChange={(event) => setQuery(event.target.value)} fullWidth />
            <TextField size="small" select label={s.status} value={status} onChange={(event) => setStatus(event.target.value)} sx={{ minWidth: 170 }}>
              <MenuItem value="all">{s.all}</MenuItem>{(['open', 'in_progress', 'complete'] as State[]).map((value) => <MenuItem value={value} key={value}>{s[value]}</MenuItem>)}
            </TextField>
            <Button variant="outlined" onClick={exportCsv}>{s.export}</Button>
            <Button variant="outlined" onClick={() => window.print()}>{s.print}</Button>
            {domain !== 'analytics' && <Button variant="contained" onClick={() => { setEditor(blank()); setEditingId(null); setError(''); }}>{s.add}</Button>}
          </Stack>
          <Box sx={{ overflowX: 'auto' }}>
            <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', '& th, & td': { p: 1.5, borderBottom: '1px solid', borderColor: 'divider', textAlign: 'start' } }}>
              <thead><tr><th>{s.id}</th><th>{s.titleField}</th><th>{s.category}</th><th>{s.location}</th><th>{s.owner}</th><th>{s.priority}</th><th>{s.status}</th><th>{s.due}</th><th>{s.actions}</th></tr></thead>
              <tbody>{filtered.map((item) => <tr key={item.id}>
                <td>{item.id}</td><td>{item.title}{extraFields[domain].some((key) => item[key]) && <Box sx={{ mt: 0.5 }}><Typography variant="caption" color="text.secondary">{extraFields[domain].filter((key) => item[key]).map((key) => `${s[key as keyof typeof s]}: ${item[key]}`).join(' | ')}</Typography></Box>}</td><td>{item.category}</td><td>{item.location}</td><td>{item.owner}</td><td>{item.priority}</td>
                <td><Chip size="small" label={s[item.status]} color={item.status === 'complete' ? 'success' : item.status === 'in_progress' ? 'warning' : 'default'} /></td>
                <td>{item.due}</td><td>{domain !== 'analytics' && <Stack direction="row" spacing={1}>
                  <Button size="small" onClick={() => { setEditor({ ...item }); setEditingId(item.id); setError(''); }}>{s.edit}</Button>
                  <Button size="small" color="error" onClick={() => { if (domain === 'biomedical' && item.assetId && records.operations.some((order) => order.assetId === item.assetId)) { window.alert(s.referenceWarning); return; } if (domain === 'resources' && item.category === 'Contract' && records.operations.some((order) => order.contractId === item.id)) { window.alert(s.contractReferenced); return; } if (domain === 'resources' && item.category === 'Spare parts' && records.operations.some((order) => order.partId === item.id)) { window.alert(s.referenceWarning); return; } if (window.confirm(s.confirmDelete)) setRecords((previous) => ({ ...previous, [domain]: previous[domain].filter((row) => row.id !== item.id) })); }}>{s.remove}</Button>
                </Stack>}</td>
              </tr>)}</tbody>
            </Box>
            {filtered.length === 0 && <Typography sx={{ p: 2 }}>{s.empty}</Typography>}
          </Box>
        </Stack></CardContent></Card>
        {(domain === 'biomedical' || domain === 'operations' || domain === 'analytics') && <Card><CardContent><Stack spacing={2}>
          <Typography variant="h6">{s.serviceHistory}</Typography>
          <TextField select size="small" label={s.selectAsset} value={selectedAsset} onChange={(event) => setSelectedAsset(event.target.value)} fullWidth>
            <MenuItem value="">{s.selectAsset}</MenuItem>
            {biomedicalAssets.filter((item) => item.assetId).map((item) => <MenuItem key={item.id} value={item.assetId}>{item.assetId} — {item.title} ({item.location})</MenuItem>)}
          </TextField>
          {selectedEquipment && <Stack spacing={1}>
            <Typography>{selectedEquipment.title} — {selectedEquipment.location}</Typography>
            <Typography color="text.secondary">{s.linkedOrders}: {linkedOrders.length} | {s.activeOrders}: {linkedOrders.filter((item) => item.status !== 'complete').length}</Typography>
            {linkedOrders.length === 0 ? <Typography>{s.noHistory}</Typography> : linkedOrders.map((item) => <Box key={item.id} sx={{ p: 1, borderBottom: '1px solid', borderColor: 'divider' }}><Typography>{item.id} — {item.title} — {s[item.status]}</Typography><Typography variant="caption">{item.due} {item.completedAt ? ` / ${item.completedAt}` : ''}{item.partId ? ` / ${s.partUsage}: ${item.partId} × ${item.partQty || 0}` : ''}</Typography></Box>)}
            <Button variant="outlined" onClick={() => { setDomain('operations'); setEditor({ ...blank(), assetId: selectedAsset, title: `${selectedEquipment.title} maintenance`, location: selectedEquipment.location, owner: selectedEquipment.owner, category: 'Corrective', workType: 'Corrective' }); setEditingId(null); setError(''); }}>{s.createWorkOrder}</Button>
          </Stack>}
          <Typography variant="subtitle1">{s.schedule} ({dueEquipment.length})</Typography>
          {dueEquipment.map((item) => <Typography key={item.id} variant="body2">{item.assetId} — {item.title} — {item.nextService}</Typography>)}
        </Stack></CardContent></Card>}
        <Alert severity="warning">{s.stateNotice}</Alert>
        <Typography variant="h6">{s.shortcuts}</Typography>
        <Stack direction="row" flexWrap="wrap" gap={1}>{shortcuts.map(({ name, path }) => <Button key={path} variant="outlined" component={RouterLink} to={path}>{name}</Button>)}</Stack>
      </Stack>
      <Dialog open={editor !== null} onClose={() => setEditor(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? s.editRecord : s.newRecord}</DialogTitle>
        {editor && <DialogContent><Stack spacing={2} sx={{ mt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          {([
            ['title', s.titleField], ['location', s.location], ['owner', s.owner], ['notes', s.notes]
          ] as [keyof RecordItem, string][]).map(([key, label]) => <TextField key={key} label={label} fullWidth value={editor[key]} onChange={(event) => setEditor({ ...editor, [key]: event.target.value })} />)}
          <TextField select label={s.category} value={editor.category} onChange={(event) => setEditor({ ...editor, category: event.target.value })}>
            <MenuItem value="">{s.selectCategory}</MenuItem>
            {categoryOptions[domain].map((value) => <MenuItem key={value} value={value}>{value}</MenuItem>)}
          </TextField>
          {domain === 'operations' && <TextField select label={s.linkedAsset} value={editor.assetId || ''} onChange={(event) => setEditor({ ...editor, assetId: event.target.value })} fullWidth>
            <MenuItem value="">{s.selectAsset}</MenuItem>
            {biomedicalAssets.filter((item) => item.assetId).map((item) => <MenuItem key={item.id} value={item.assetId}>{item.assetId} — {item.title}</MenuItem>)}
          </TextField>}
          {domain === 'operations' && <TextField select label={s.contractId} value={editor.contractId || ''} onChange={(event) => setEditor({ ...editor, contractId: event.target.value })} fullWidth>
            <MenuItem value="">{s.notApplicable}</MenuItem>
            {serviceContracts.map((contract) => <MenuItem key={contract.id} value={contract.id}>{contract.id} — {contract.title}</MenuItem>)}
          </TextField>}
          {domain === 'operations' && <TextField select label={s.partId} value={editor.partId || ''} onChange={(event) => setEditor({ ...editor, partId: event.target.value, partQty: event.target.value ? editor.partQty : '' })} fullWidth>
            <MenuItem value="">{s.notApplicable}</MenuItem>
            {parts.map((part) => <MenuItem key={part.id} value={part.id}>{part.id} — {part.title} ({s.available}: {availableQuantity(part, editingId || undefined)})</MenuItem>)}
          </TextField>}
          {extraFields[domain].filter((key) => !(domain === 'operations' && (key === 'assetId' || key === 'partId' || key === 'contractId'))).map((key) => <TextField key={key} label={s[key as keyof typeof s]} fullWidth type={dateFields.has(key) ? 'date' : numericFields.has(key) ? 'number' : 'text'} InputLabelProps={dateFields.has(key) ? { shrink: true } : undefined} value={editor[key] || ''} onChange={(event) => setEditor({ ...editor, [key]: event.target.value })} />)}
          <TextField select label={s.priority} value={editor.priority} onChange={(event) => setEditor({ ...editor, priority: event.target.value })}>
            {['High', 'Medium', 'Low'].map((value) => <MenuItem value={value} key={value}>{value === 'High' ? s.priorityHigh : value === 'Medium' ? s.priorityMedium : s.priorityLow}</MenuItem>)}
          </TextField>
          <TextField select label={s.status} value={editor.status} onChange={(event) => setEditor({ ...editor, status: event.target.value as State })}>
            {(['open', 'in_progress', 'complete'] as State[]).map((value) => <MenuItem value={value} key={value}>{s[value]}</MenuItem>)}
          </TextField>
          <TextField label={s.due} type="date" InputLabelProps={{ shrink: true }} value={editor.due} onChange={(event) => setEditor({ ...editor, due: event.target.value })} />
        </Stack></DialogContent>}
        <DialogActions><Button onClick={() => setEditor(null)}>{s.cancel}</Button><Button variant="contained" onClick={save}>{s.save}</Button></DialogActions>
      </Dialog>
    </Container>
  );
}
