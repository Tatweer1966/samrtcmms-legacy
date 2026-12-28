import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { CssBaseline, Box } from '@mui/material';

import ThemeProvider from '../theme/ThemeProvider';
import HealthcareWorkspace from '../content/own/HealthcareWorkspace';

export default function SmartCmmsApp() {
  return (
    <ThemeProvider>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh' }}>
        <Routes>
          <Route
            path="/app/healthcare"
            element={<HealthcareWorkspace />}
          />
          <Route
            path="*"
            element={<Navigate to="/app/healthcare" replace />}
          />
        </Routes>
      </Box>
    </ThemeProvider>
  );
}
