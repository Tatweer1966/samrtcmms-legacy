import './i18n/i18n';

if (process.env.REACT_APP_SMARTCMMS_STANDALONE === 'true') {
  import('./smartcmms/SmartCmmsEntry').then(({ default: start }) => {
    start();
  });
} else {
  import('./LegacyEntry');
}
