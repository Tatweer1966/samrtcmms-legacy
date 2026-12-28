import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import ThemeProvider from '../theme/ThemeProvider';
import SmartCmmsShell from './SmartCmmsShell';
import { AssetRegistryProvider } from './modules/assets/domain/AssetRegistryProvider';

export default function SmartCmmsApp() {
  return (
    <ThemeProvider>
      <AssetRegistryProvider>
      <Routes>
        <Route path="/app/:module" element={<SmartCmmsShell />} />
        <Route
          path="*"
          element={<Navigate to="/app/healthcare" replace />}
        />
      </Routes>
      </AssetRegistryProvider>
    </ThemeProvider>
  );
}
