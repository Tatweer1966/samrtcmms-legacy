import React, { useState } from 'react';
import {
  AppBar, Box, Button, CssBaseline, Divider, Drawer,
  List, ListItemButton, ListItemText, Toolbar,
  Typography, IconButton, Chip
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import HealthcareWorkspace from '../content/own/HealthcareWorkspace';

const drawerWidth = 258;

const labels = {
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
    notice: 'Demo mode: local in-memory data only.'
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
    notice: 'وضع تجريبي: البيانات محفوظة مؤقتاً في الذاكرة فقط.'
  }
};

export default function SmartCmmsShell() {
  const { i18n } = useTranslation();
  const language = i18n.language.toLowerCase().startsWith('ar')
    ? 'ar'
    : 'en';

  const s = labels[language];
  const rtl = language === 'ar';
  const [active, setActive] = useState('healthcare');

  const changeLanguage = () => {
    const next = rtl ? 'en' : 'ar';
    void i18n.changeLanguage(next);
    localStorage.setItem('lang', next);
  };

  const items = [
    { id: 'dashboard', label: s.dashboard },
    { id: 'core', label: s.core },
    { id: 'assets', label: s.assets },
    { id: 'workOrders', label: s.workOrders },
    { id: 'preventive', label: s.preventive },
    { id: 'inventory', label: s.inventory },
    { id: 'healthcare', label: s.healthcare },
    { id: 'biomedical', label: s.biomedical },
    { id: 'facilities', label: s.facilities },
    { id: 'analytics', label: s.analytics },
    { id: 'settings', label: s.settings }
  ];

  const drawer = (
    <Box sx={{
      height: '100%',
      bgcolor: '#071b30',
      color: '#ffffff'
    }}>
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" fontWeight={800}>
          SmartCmms
        </Typography>
        <Typography variant="caption" sx={{ color: '#4dd8d2' }}>
          {s.platform}
        </Typography>
      </Box>

      <Divider sx={{ borderColor: '#28445d' }} />

      <List>
        {items.map((item) => (
          <ListItemButton
            key={item.id}
            selected={active === item.id}
            onClick={() => setActive(item.id)}
            sx={{
              mx: 1,
              borderRadius: 1,
              '&.Mui-selected': {
                bgcolor: '#104d62',
                color: '#48e0d7'
              }
            }}
          >
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box
      dir={rtl ? 'rtl' : 'ltr'}
      sx={{ display: 'flex', minHeight: '100vh' }}
    >
      <CssBaseline />

      <AppBar
        position="fixed"
        sx={{
          bgcolor: '#0b2743',
          zIndex: (theme) => theme.zIndex.drawer + 1
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            SmartCmms
          </Typography>

          <Chip
            label={s.demo}
            sx={{
              color: '#4dd8d2',
              borderColor: '#4dd8d2'
            }}
            variant="outlined"
          />

          <Button
            onClick={changeLanguage}
            sx={{ color: '#ffffff' }}
          >
            {rtl ? 'English' : 'العربية'}
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        anchor={rtl ? 'right' : 'left'}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            border: 0
          }
        }}
      >
        <Toolbar />
        {drawer}
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          bgcolor: '#f2f5fa',
          p: 3
        }}
      >
        <Toolbar />

        {active === 'healthcare' ? (
          <HealthcareWorkspace />
        ) : (
          <Box sx={{
            bgcolor: '#ffffff',
            borderRadius: 2,
            p: 4
          }}>
            <Typography variant="h5" gutterBottom>
              {items.find((item) => item.id === active)?.label}
            </Typography>
            <Typography color="text.secondary">
              {s.notice}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
