import { useState } from 'react';
import { Button, ButtonGroup } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { loadLanguage } from '../../i18n/i18n';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const [busy, setBusy] = useState(false);

  const current = i18n.resolvedLanguage === 'ar' ? 'ar' : 'en';

  const switchLanguage = async (language: 'ar' | 'en') => {
    if (busy || current === language) return;

    setBusy(true);

    try {
      await loadLanguage(language);
    } catch (error) {
      console.error('Unable to switch language', error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ButtonGroup
      size="small"
      variant="outlined"
      aria-label="Application language"
      sx={{ mx: 1, flexShrink: 0 }}
    >
      <Button
        disabled={busy}
        variant={current === 'ar' ? 'contained' : 'outlined'}
        aria-pressed={current === 'ar'}
        onClick={() => switchLanguage('ar')}
      >
        العربية
      </Button>
      <Button
        disabled={busy}
        variant={current === 'en' ? 'contained' : 'outlined'}
        aria-pressed={current === 'en'}
        onClick={() => switchLanguage('en')}
      >
        English
      </Button>
    </ButtonGroup>
  );
}