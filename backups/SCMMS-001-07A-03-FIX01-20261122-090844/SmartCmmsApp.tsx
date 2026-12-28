import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import ThemeProvider from '../theme/ThemeProvider';
import SmartCmmsShell from './SmartCmmsShell';

export default function SmartCmmsApp() {
  return (
    <ThemeProvider>
      <Routes>
        <Route
          path="/app/healthcare"
          element={<SmartCmmsShell />}
        />
        <Route
          path="*"
          element={<Navigate to="/app/healthcare" replace />}
        />
      </Routes>
    </ThemeProvider>
  );
}
