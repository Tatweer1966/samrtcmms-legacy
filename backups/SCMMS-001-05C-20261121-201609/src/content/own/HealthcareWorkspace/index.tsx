import { useMemo, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Chip, Container, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

type Status = 'open' | 'in_progress' | 'complete';
type Asset = { id: string; en: string; ar: string; area: 'biomedical' | 'facilities'; priority: string; status: Status };
const seed: Asset[] = [
  { id: 'BIO-001', en: 'Patient monitor', ar: 'جهاز مراقبة المرضى', area: 'biomedical', priority: 'High', status: 'open' },
  { id: 'BIO-002', en: 'Infusion pump', ar: 'مضخة محاليل', area: 'biomedical', priority: 'Medium', status: 'in_progress' },
  { id: 'BIO-003', en: 'Ventilator', ar: 'جهاز تنفس صناعي', area: 'biomedical', priority: 'High', status: 'complete' },
  { id: 'FAC-001', en: 'Air handling unit', ar: 'وحدة مناولة هواء', area: 'facilities', priority: 'Medium', status: 'open' },
  { id: 'FAC-002', en: 'Emergency generator', ar: 'مولد الطوارئ', area: 'facilities', priority: 'High', status: 'in_progress' }
];
const nextStatus = (status: Status): Status => status === 'open' ? 'in_progress' : status === 'in_progress' ? 'complete' : 'open';

export default function HealthcareWorkspace() {
  const { t, i18n } = useTranslation();
  const [assets, setAssets] = useState<Asset[]>(seed);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const arabic = i18n.language.toLowerCase().startsWith('ar');
  const statusLabel = (status: Status) => t('scmms_' + status);
  const visible = useMemo(() => assets.filter((asset) => {
    const text = (asset.id + ' ' + asset.en + ' ' + asset.ar).toLowerCase();
    return text.includes(search.toLowerCase()) && (filter === 'all' || asset.status === filter);
  }), [assets, search, filter]);
  const shortcuts = [
    { label: 'scmms_workorders', to: '/app/work-orders' },
    { label: 'scmms_assets', to: '/app/assets' },
    { label: 'scmms_locations', to: '/app/locations' },
    { label: 'scmms_requests', to: '/app/requests' }
  ];
  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Stack spacing={3}>
        <Typography variant="h3">{t('scmms_workspace_title')}</Typography>
        <Alert severity="info">{t('scmms_mock_notice')}</Alert>
        <Grid container spacing={2}>
          {(['biomedical', 'facilities'] as const).map((area) => (
            <Grid item xs={12} md={6} key={area}>
              <Card><CardContent>
                <Typography variant="h5">{t('scmms_' + area)}</Typography>
                <Typography variant="h3">{assets.filter((asset) => asset.area === area).length}</Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  {(['open', 'in_progress', 'complete'] as Status[]).map((status) => (
                    <Chip key={status} size="small" label={`${statusLabel(status)}: ${assets.filter((asset) => asset.area === area && asset.status === status).length}`} />
                  ))}
                </Stack>
              </CardContent></Card>
            </Grid>
          ))}
        </Grid>
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {shortcuts.map(({ label, to }) => <Button key={to} component={RouterLink} to={to} variant="outlined">{t(label)}</Button>)}
        </Stack>
        <Card><CardContent>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField fullWidth label={t('scmms_search')} value={search} onChange={(event) => setSearch(event.target.value)} />
              <TextField select fullWidth label={t('scmms_filter')} value={filter} onChange={(event) => setFilter(event.target.value)}>
                <MenuItem value="all">{t('scmms_all')}</MenuItem>
                {(['open', 'in_progress', 'complete'] as Status[]).map((status) => <MenuItem key={status} value={status}>{statusLabel(status)}</MenuItem>)}
              </TextField>
            </Stack>
            {visible.map((asset) => (
              <Box key={asset.id} sx={{ display: 'flex', gap: 2, alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider', py: 1, flexWrap: 'wrap' }}>
                <Box><Typography fontWeight="bold">{asset.id} — {arabic ? asset.ar : asset.en}</Typography>
                  <Typography variant="body2" color="text.secondary">{t('scmms_priority')}: {asset.priority}</Typography></Box>
                <Chip label={statusLabel(asset.status)} color={asset.status === 'complete' ? 'success' : asset.status === 'in_progress' ? 'warning' : 'default'} />
                <Button size="small" variant="contained" onClick={() => setAssets((current) => current.map((row) => row.id === asset.id ? { ...row, status: nextStatus(row.status) } : row))}>{t('scmms_next')}</Button>
              </Box>
            ))}
            {visible.length === 0 && <Typography color="text.secondary">{t('No results found')}</Typography>}
          </Stack>
        </CardContent></Card>
      </Stack>
    </Container>
  );
}
