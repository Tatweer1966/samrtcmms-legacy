import React, { useMemo, useState } from 'react';
import {
  Box, Button, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, FormControl,
  InputLabel, MenuItem, Paper, Select,
  Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow,
  TextField, Typography
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAssetRegistry } from './domain/AssetRegistryProvider';
import type { AssetRecord } from './domain/asset.types';
import AssetDefinitionWorkspace, { type AssetDefinitionMode } from './AssetDefinitionWorkspace';

type AssetStatus = 'active' | 'maintenance' | 'retired';

interface Asset {
  id: string;
  name: string;
  code: string;
  location: string;
  status: AssetStatus;
}

const labels = {
  en: {
    title: 'Asset Management',
    description: 'Manage and track maintenance assets',
    add: 'Add Asset',
    search: 'Search assets',
    code: 'Asset Code',
    name: 'Asset Name',
    location: 'Location',
    status: 'Status',
    actions: 'Actions',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    all: 'All',
    active: 'Active',
    maintenance: 'Under Maintenance',
    retired: 'Retired',
    required: 'Asset code and name are required',
    duplicate: 'Asset code already exists',
    empty: 'No assets found',
    demo: 'Standalone demo - data is stored in memory only'
  },
  ar: {
    title: 'إدارة الأصول',
    description: 'إدارة ومتابعة الأصول الخاضعة للصيانة',
    add: 'إضافة أصل',
    search: 'البحث عن الأصول',
    code: 'كود الأصل',
    name: 'اسم الأصل',
    location: 'الموقع',
    status: 'الحالة',
    actions: 'الإجراءات',
    edit: 'تعديل',
    delete: 'حذف',
    save: 'حفظ',
    cancel: 'إلغاء',
    all: 'الكل',
    active: 'نشط',
    maintenance: 'تحت الصيانة',
    retired: 'مستبعد',
    required: 'كود الأصل واسمه مطلوبان',
    duplicate: 'كود الأصل مستخدم بالفعل',
    empty: 'لا توجد أصول مطابقة',
    demo: 'نسخة تجريبية مستقلة - البيانات محفوظة مؤقتاً في الذاكرة'
  }
};

const emptyAsset: Asset = {
  id: '',
  code: '',
  name: '',
  location: '',
  status: 'active'
};

export default function AssetsPage() {
  const { i18n } = useTranslation();
  const language = i18n.language.toLowerCase().startsWith('ar')
    ? 'ar'
    : 'en';
  const t = labels[language];

  const {
    snapshot,
    createAsset,
    updateAsset,
    deleteAsset
  } = useAssetRegistry();

  const assets: Asset[] = snapshot.assets.map((record) => {
    const location = snapshot.locations.find(
      (item) => item.id === record.locationId
    );

    return {
      id: record.id,
      code: record.code,
      name: record.name,
      location: location?.name || '',
      status:
        record.lifecycleState === 'retired' ||
        record.lifecycleState === 'disposed'
          ? 'retired'
          : record.lifecycleState === 'out_of_service'
          ? 'maintenance'
          : 'active'
    };
  });
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState<Asset | null>(null);
  const [error, setError] = useState('');
  const [definitionAssetId, setDefinitionAssetId] = useState<string | null>(null);
  const [definitionOpen, setDefinitionOpen] = useState(false);
  const [definitionMode, setDefinitionMode] = useState<AssetDefinitionMode>('view');

  const openDefinition = (
    assetId: string | null,
    mode: AssetDefinitionMode = 'view'
  ) => {
    if (mode === 'edit' && !snapshot.assets.some((item) => item.id === assetId)) {
      return;
    }
    setDefinitionMode(mode);
    setDefinitionAssetId(mode === 'create' ? null : assetId);
    setDefinitionOpen(true);
  };

  const filteredAssets = useMemo(() => {
    const query = search.trim().toLowerCase();

    return assets.filter((asset) => {
      const matchesSearch =
        asset.name.toLowerCase().includes(query) ||
        asset.code.toLowerCase().includes(query) ||
        asset.location.toLowerCase().includes(query);

      return matchesSearch &&
        (filter === 'all' || asset.status === filter);
    });
  }, [assets, search, filter]);

  const saveAsset = () => {
    if (!editing) return;

    const code = editing.code.trim();
    const name = editing.name.trim();

    if (!code || !name) {
      setError(t.required);
      return;
    }

    const duplicate = snapshot.assets.some(
      (asset) =>
        asset.code.toLowerCase() === code.toLowerCase() &&
        asset.id !== editing.id
    );

    if (duplicate) {
      setError(t.duplicate);
      return;
    }

    const location = snapshot.locations.find(
      (item) => item.id === editing.location
    );

    if (!location || !location.active) {
      setError(
        language === 'ar'
          ? 'يجب اختيار موقع مسجل'
          : 'A registered location must be selected'
      );
      return;
    }

    const existing = snapshot.assets.find(
      (asset) => asset.id === editing.id
    );

    const timestamp = new Date().toISOString();

    const lifecycleState: AssetRecord['lifecycleState'] =
      editing.status === 'retired'
        ? 'retired'
        : editing.status === 'maintenance'
        ? 'out_of_service'
        : 'in_service';

    const record: AssetRecord = existing
      ? {
          ...existing,
          code,
          name,
          locationId: location.id,
          facilityId: location.facilityId,
          lifecycleState,
          updatedAt: timestamp
        }
      : {
          id: `asset-${Date.now()}-${Math.random()
            .toString(36).slice(2)}`,
          code,
          name,
          categoryId: 'UNCLASSIFIED',
          assetTypeId: 'UNCLASSIFIED',
          facilityId: location.facilityId,
          locationId: location.id,
          lifecycleState,
          maintenance: {
            strategy: 'corrective',
            criticality: 'medium',
            condition: 'unknown'
          },
          specifications: {},
          createdAt: timestamp,
          updatedAt: timestamp
        };

    if (existing) {
      updateAsset(record);
    } else {
      createAsset(record);
    }

    setEditing(null);
    setError('');
  };
  return (
    <Box sx={{ p: 3 }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4">{t.title}</Typography>
          <Typography color="text.secondary">
            {t.description}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Button
            variant="outlined"
            onClick={() => openDefinition(snapshot.assets[0]?.id || null, 'view')}
          >
            {language === 'ar'
              ? 'التعريف الكامل للأصل'
              : 'Full Asset Definition'}
          </Button>
          <Button
            variant="outlined"
            onClick={() => openDefinition(null, 'create')}
          >
            {language === 'ar'
              ? 'إنشاء أصل بالتعريف الكامل'
              : 'Create Asset - Full Definition'}
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setEditing({ ...emptyAsset });
              setError('');
            }}
          >
            {t.add}
          </Button>
        </Stack>
      </Stack>

      <Paper sx={{ p: 2 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          sx={{ mb: 2 }}
        >
          <TextField
            label={t.search}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            fullWidth
          />

          <FormControl sx={{ minWidth: 190 }}>
            <InputLabel>{t.status}</InputLabel>
            <Select
              value={filter}
              label={t.status}
              onChange={(event) => setFilter(event.target.value)}
            >
              <MenuItem value="all">{t.all}</MenuItem>
              <MenuItem value="active">{t.active}</MenuItem>
              <MenuItem value="maintenance">{t.maintenance}</MenuItem>
              <MenuItem value="retired">{t.retired}</MenuItem>
            </Select>
          </FormControl>
        </Stack>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t.code}</TableCell>
                <TableCell>{t.name}</TableCell>
                <TableCell>{t.location}</TableCell>
                <TableCell>{t.status}</TableCell>
                <TableCell>{t.actions}</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredAssets.map((asset) => (
                <TableRow key={asset.id}>
                  <TableCell>{asset.code}</TableCell>
                  <TableCell>{asset.name}</TableCell>
                  <TableCell>{asset.location}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={t[asset.status]}
                      color={
                        asset.status === 'active'
                          ? 'success'
                          : asset.status === 'maintenance'
                          ? 'warning'
                          : 'default'
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      onClick={() => openDefinition(asset.id, 'view')}
                    >
                      {language === 'ar' ? 'التفاصيل' : 'Details'}
                    </Button>
                    <Button
                      size="small"
                      onClick={() => openDefinition(asset.id, 'edit')}
                    >
                      {language === 'ar'
                        ? 'تعديل التعريف الكامل'
                        : 'Edit Full Definition'}
                    </Button>
                    <Button
                      size="small"
                      onClick={() => {
                        setEditing({
                          ...asset,
                          location:
                            snapshot.assets.find(
                              (record) => record.id === asset.id
                            )?.locationId || ''
                        });
                        setError('');
                      }}
                    >
                      {t.edit}
                    </Button>

                    <Button
                      size="small"
                      color="error"
                      onClick={() =>
                        deleteAsset(asset.id)
                      }
                    >
                      {t.delete}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}

              {filteredAssets.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    {t.empty}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: 'block', mt: 2 }}
      >
        {t.demo}
      </Typography>

      <AssetDefinitionWorkspace
        open={definitionOpen}
        mode={definitionMode}
        assetId={definitionAssetId}
        onClose={() => setDefinitionOpen(false)}
      />

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editing?.id ? t.edit : t.add}
        </DialogTitle>

        <DialogContent>
          {editing && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label={t.code}
                value={editing.code}
                onChange={(event) =>
                  setEditing({
                    ...editing,
                    code: event.target.value
                  })
                }
              />

              <TextField
                label={t.name}
                value={editing.name}
                onChange={(event) =>
                  setEditing({
                    ...editing,
                    name: event.target.value
                  })
                }
              />

              <TextField
                select
                label={t.location}
                value={editing.location}
                onChange={(event) =>
                  setEditing({
                    ...editing,
                    location: event.target.value
                  })
                }
              >
                <MenuItem value="" disabled>
                  {language === 'ar'
                    ? 'اختر الموقع'
                    : 'Select location'}
                </MenuItem>
                {snapshot.locations
                  .filter((location) => location.active)
                  .map((location) => (
                    <MenuItem
                      key={location.id}
                      value={location.id}
                    >
                      {location.name}
                    </MenuItem>
                  ))}
              </TextField>

              <FormControl>
                <InputLabel>{t.status}</InputLabel>
                <Select
                  value={editing.status}
                  label={t.status}
                  onChange={(event) =>
                    setEditing({
                      ...editing,
                      status: event.target.value as AssetStatus
                    })
                  }
                >
                  <MenuItem value="active">{t.active}</MenuItem>
                  <MenuItem value="maintenance">{t.maintenance}</MenuItem>
                  <MenuItem value="retired">{t.retired}</MenuItem>
                </Select>
              </FormControl>

              {error && (
                <Typography color="error">{error}</Typography>
              )}
            </Stack>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setEditing(null)}>
            {t.cancel}
          </Button>
          <Button variant="contained" onClick={saveAsset}>
            {t.save}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
