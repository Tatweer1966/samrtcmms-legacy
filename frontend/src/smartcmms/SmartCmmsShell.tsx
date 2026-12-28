import React, { useEffect, useState } from 'react';
import {
  AppBar, Box, Button, Chip, Collapse, CssBaseline,
  Divider, List, ListItemButton, ListItemText,
  Toolbar, Typography
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import HealthcareWorkspace from '../content/own/HealthcareWorkspace';
import AssetsPage from './modules/assets/AssetsPage';
import WorkOrdersPage from './modules/work-orders/WorkOrdersPage';
import {
  smartCmmsNavigation,
  getSmartCmmsNavigationItem
} from './modules/moduleRegistry';

const drawerWidth = 258;

const shellLabels = {
  en: {
    platform: 'Unified Maintenance Management',
    demo: 'Standalone Demo',
    notice: 'This module is planned. Demo functionality is not yet available.',
    unknown: 'Module not found'
  },
  ar: {
    platform: '\u0627\u0644\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0648\u062d\u062f\u0629 \u0644\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0635\u064a\u0627\u0646\u0629',
    demo: '\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u062a\u062c\u0631\u064a\u0628\u064a',
    notice: '\u0647\u0630\u0647 \u0627\u0644\u0648\u062d\u062f\u0629 \u0645\u062e\u0637\u0637\u0629 \u0644\u0644\u062a\u0646\u0641\u064a\u0630 \u0648\u0644\u0645 \u064a\u062a\u0645 \u062a\u0641\u0639\u064a\u0644 \u0648\u0638\u0627\u0626\u0641\u0647\u0627 \u0628\u0639\u062f.',
    unknown: '\u0627\u0644\u0648\u062d\u062f\u0629 \u063a\u064a\u0631 \u0645\u0648\u062c\u0648\u062f\u0629'
  }
};

export default function SmartCmmsShell() {
  const { i18n } = useTranslation();
  const location = useLocation();

  const language = i18n.language.toLowerCase().startsWith('ar')
    ? 'ar'
    : 'en';

  const rtl = language === 'ar';
  const labels = shellLabels[language];

  const current = getSmartCmmsNavigationItem(location.pathname);

  const activeGroup = smartCmmsNavigation.find((group) =>
    group.items.some((item) => item.path === location.pathname)
  );

  const [expandedGroups, setExpandedGroups] = useState<string[]>(() =>
    activeGroup ? [activeGroup.id] : ['core', 'healthcare']
  );

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  }, [language, rtl]);

  useEffect(() => {
    if (!activeGroup) return;

    setExpandedGroups((previous) =>
      previous.includes(activeGroup.id)
        ? previous
        : [...previous, activeGroup.id]
    );
  }, [activeGroup?.id]);

  const changeLanguage = () => {
    const next = rtl ? 'en' : 'ar';
    void i18n.changeLanguage(next);
  };

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((previous) =>
      previous.includes(groupId)
        ? previous.filter((id) => id !== groupId)
        : [...previous, groupId]
    );
  };

  const pageTitle = current
    ? current.label[language]
    : labels.unknown;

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
            {rtl ? 'English' : '\u0627\u0644\u0639\u0631\u0628\u064a\u0629'}
          </Button>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        dir={rtl ? 'rtl' : 'ltr'}
        style={{
          position: 'fixed',
          left: 0,
          right: 'auto',
          top: 64,
          bottom: 0,
          width: drawerWidth
        }}
        sx={{
          position: 'fixed',
          top: 64,
          bottom: 0,
          width: drawerWidth,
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

        <List sx={{ px: 1 }}>
          {smartCmmsNavigation.map((group) => {
            const expanded = expandedGroups.includes(group.id);

            return (
              <React.Fragment key={group.id}>
                <ListItemButton
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={expanded}
                  sx={{
                    bgcolor: expanded ? '#104d62' : 'transparent',
                    borderRadius: 1,
                    my: 0.5,
                    '&:hover': { bgcolor: '#155a70' }
                  }}
                >
                  <ListItemText
                    primary={group.label[language]}
                    primaryTypographyProps={{
                      fontWeight: 700,
                      fontSize: 14,
                      style: { textAlign: rtl ? 'right' : 'left', direction: rtl ? 'rtl' : 'ltr' }
                    }}
                  />

                  <Typography sx={{ color: '#4dd8d2', mx: 1 }}>
                    {expanded ? '-' : '+'}
                  </Typography>
                </ListItemButton>

                <Collapse in={expanded} timeout="auto" unmountOnExit>
                  <List disablePadding>
                    {group.items.map((item) => (
                      <ListItemButton
                        key={item.id}
                        component={Link}
                        to={item.path}
                        selected={location.pathname === item.path}
                        sx={{
                          mx: 1,
                          my: 0.25,
                          pl: 2,
                          pr: 2,
                          borderRadius: 1,
                          '&.Mui-selected': {
                            bgcolor: '#155a70',
                            color: '#4dd8d2'
                          },
                          '&.Mui-selected:hover': {
                            bgcolor: '#155a70'
                          }
                        }}
                      >
                        <ListItemText
                          primary={item.label[language]}
                          primaryTypographyProps={{
                            fontSize: 13,
                            style: { textAlign: rtl ? 'right' : 'left', direction: rtl ? 'rtl' : 'ltr' }
                          }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Collapse>
              </React.Fragment>
            );
          })}
        </List>
      </Box>

      <Box
        component="main"
        style={{
          marginLeft: drawerWidth,
          marginRight: 0
        }}
        sx={{
          minHeight: '100vh',
          pt: '88px',
          pb: 3,
          px: 3,
          minWidth: 0
        }}
      >
        {current?.id === 'healthcare' ? (
          <HealthcareWorkspace />
        ) : current?.id === 'assets' ? (
          <AssetsPage />
        ) : current?.id === 'work-orders' ? (
          <WorkOrdersPage />
        ) : (
          <Box sx={{ bgcolor: '#ffffff', borderRadius: 2, p: 4 }}>
            <Typography variant="h5" gutterBottom>
              {pageTitle}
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