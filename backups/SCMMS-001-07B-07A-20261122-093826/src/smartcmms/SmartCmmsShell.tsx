import React, { useEffect } from 'react';
import {
  AppBar, Box, Button, Chip, CssBaseline, Divider,
  List, ListItemButton, ListItemText, Toolbar, Typography
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import HealthcareWorkspace from '../content/own/HealthcareWorkspace';
import AssetsPage from './modules/assets/AssetsPage';

const drawerWidth = 258;

const translations = {
  en: {
    platform: 'Unified Maintenance Management',
    dashboard: 'Dashboard',
    core: 'Core CMMS',
    assets: 'Asset Management',
    workOrders: 'Work Orders',
    preventive: 'Preventive Maintenance',
    inventory: 'Inventory & Spare Parts',
    healthcare: 'Healthcare',
    biomedical: 'Biomedical Engineering',
    facilities: 'Healthcare Facilities',
    analytics: 'Analytics & Reports',
    settings: 'Settings & Administration',
    demo: 'Standalone Demo',
    notice: 'This module is planned. Demo data is stored in memory only.'
  },
  ar: {
    platform: 'المنصة الموحدة لإدارة الصيانة',
    dashboard: 'لوحة التحكم',
    core: 'إدارة الصيانة الرئيسية',
    assets: 'إدارة الأصول',
    workOrders: 'أوامر العمل',
    preventive: 'الصيانة الوقائية',
    inventory: 'المخزون وقطع الغيار',
    healthcare: 'القطاع الصحي',
    biomedical: 'الهندسة الطبية',
    facilities: 'المرافق الصحية',
    analytics: 'التحليلات والتقارير',
    settings: 'الإعدادات والإدارة',
    demo: 'الوضع التجريبي',
    notice: 'هذه الوحدة مخططة للتنفيذ. البيانات التجريبية محفوظة مؤقتاً في الذاكرة فقط.'
  }
};

type ModuleKey = keyof typeof translations.en;

const navigation: { key: ModuleKey; path: string }[] = [
  { key: 'dashboard', path: '/app/dashboard' },
  { key: 'core', path: '/app/core' },
  { key: 'assets', path: '/app/assets' },
  { key: 'workOrders', path: '/app/work-orders' },
  { key: 'preventive', path: '/app/preventive-maintenance' },
  { key: 'inventory', path: '/app/inventory' },
  { key: 'healthcare', path: '/app/healthcare' },
  { key: 'biomedical', path: '/app/biomedical' },
  { key: 'facilities', path: '/app/facilities' },
  { key: 'analytics', path: '/app/analytics' },
  { key: 'settings', path: '/app/settings' }
];

export default function SmartCmmsShell() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const language = i18n.language.toLowerCase().startsWith('ar')
    ? 'ar'
    : 'en';
  const rtl = language === 'ar';
  const labels = translations[language];

  const current = navigation.find(
    (item) => item.path === location.pathname
  ) || navigation[6];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  }, [language, rtl]);

  const changeLanguage = () => {
    const next = rtl ? 'en' : 'ar';
    void i18n.changeLanguage(next);
  };

  return (
    <Box
      dir={rtl ? 'rtl' : 'ltr'}
      sx={{ minHeight: '100vh', bgcolor: '#f2f5fa' }}
    >
      <CssBaseline />

      <AppBar
        position="fixed"
        sx={{
          bgcolor: '#0b2743',
          zIndex: 1300
        }}
      >
        <Toolbar sx={{ minHeight: 64 }}>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 800 }}>
            SmartCmms
          </Typography>

          <Chip
            label={labels.demo}
            variant="outlined"
            sx={{ color: '#4dd8d2', borderColor: '#4dd8d2', mx: 1 }}
          />

          <Button onClick={changeLanguage} sx={{ color: '#ffffff' }}>
            {rtl ? 'English' : 'العربية'}
          </Button>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{
          position: 'fixed',
          top: 64,
          bottom: 0,
          width: drawerWidth,
          left: rtl ? 'auto' : 0,
          right: rtl ? 0 : 'auto',
          overflowY: 'auto',
          bgcolor: '#071b30',
          color: '#ffffff',
          zIndex: 1200
        }}
      >
        <Box sx={{ px: 3, py: 2 }}>
          <Typography variant="h5" fontWeight={800}>
            SmartCmms
          </Typography>
          <Typography variant="caption" sx={{ color: '#4dd8d2' }}>
            {labels.platform}
          </Typography>
        </Box>

        <Divider sx={{ borderColor: '#28445d' }} />

        <List>
          {navigation.map((item) => (
            <ListItemButton
              key={item.key}
              component={Link}
              to={item.path}
              selected={current.path === item.path}
              sx={{
                mx: 1,
                my: 0.25,
                borderRadius: 1,
                textAlign: rtl ? 'right' : 'left',
                '&.Mui-selected': {
                  bgcolor: '#104d62',
                  color: '#48e0d7'
                },
                '&.Mui-selected:hover': {
                  bgcolor: '#155a70'
                }
              }}
            >
              <ListItemText primary={labels[item.key]} />
            </ListItemButton>
          ))}
        </List>
      </Box>

      <Box
        component="main"
        sx={{
          minHeight: '100vh',
          pt: '88px',
          pb: 3,
          px: 3,
          ml: rtl ? 0 : `${drawerWidth}px`,
          mr: rtl ? `${drawerWidth}px` : 0
        }}
      >
        {current.key === 'healthcare' ? (
          <HealthcareWorkspace />
        ) : current.key === 'assets' ? (
          <AssetsPage />
        ) : (
          <Box sx={{ bgcolor: '#ffffff', borderRadius: 2, p: 4 }}>
            <Typography variant="h5" gutterBottom>
              {labels[current.key]}
            </Typography>
            <Typography color="text.secondary">
              {labels.notice}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
