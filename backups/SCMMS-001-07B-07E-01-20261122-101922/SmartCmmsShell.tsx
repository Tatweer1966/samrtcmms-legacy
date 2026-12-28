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
    platform: 'Ø§Ù„Ù…Ù†ØµØ© Ø§Ù„Ù…ÙˆØ­Ø¯Ø© Ù„Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„ØµÙŠØ§Ù†Ø©',
    demo: 'Ø§Ù„ÙˆØ¶Ø¹ Ø§Ù„ØªØ¬Ø±ÙŠØ¨ÙŠ',
    notice: 'Ù‡Ø°Ù‡ Ø§Ù„ÙˆØ­Ø¯Ø© Ù…Ø®Ø·Ø·Ø© Ù„Ù„ØªÙ†ÙÙŠØ° ÙˆÙ„Ù… ÙŠØªÙ… ØªÙØ¹ÙŠÙ„ ÙˆØ¸Ø§Ø¦ÙÙ‡Ø§ Ø¨Ø¹Ø¯.',
    unknown: 'Ø§Ù„ÙˆØ­Ø¯Ø© ØºÙŠØ± Ù…ÙˆØ¬ÙˆØ¯Ø©'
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
            {rtl ? 'English' : 'Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©'}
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
          left: '0px !important',
          right: 'auto !important',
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
                      textAlign: rtl ? 'right' : 'left'
                    }}
                  />

                  <Typography sx={{ color: '#4dd8d2', mx: 1 }}>
                    {expanded ? 'âˆ’' : '+'}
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
                            textAlign: rtl ? 'right' : 'left'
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
          marginLeft: `${drawerWidth}px !important`,
          marginRight: '0px !important'
        }}
      >
        {current?.id === 'healthcare' ? (
          <HealthcareWorkspace />
        ) : current?.id === 'assets' ? (
          <AssetsPage />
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