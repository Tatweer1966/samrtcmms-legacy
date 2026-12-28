import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

import '../i18n/i18n';
import SmartCmmsApp from './SmartCmmsApp';

export default function startSmartCmms() {
  ReactDOM.render(
    <HelmetProvider>
      <BrowserRouter>
        <SmartCmmsApp />
      </BrowserRouter>
    </HelmetProvider>,
    document.getElementById('root')
  );
}
