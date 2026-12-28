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

type AssetStatus = 'active' | 'maintenance' | 'retired';

interface Asset {
  id: string;
  name: string;
  code: string;
  location: string;
  status: AssetStatus;
}

const initialAssets: Asset[] = [
  {
    id: '1',
    code: 'AST-001',
    name: 'Air Handling Unit',
    location: 'Main Building',
    status: 'active'
  },
  {
    id: '2',
    code: 'AST-002',
    name: 'Emergency Generator',
    location: 'Utility Building',
    status: 'maintenance'
  },
  {
    id: '3',
    code: 'AST-003',
    name: 'Water Pump',
    location: 'Mechanical Room',
    status: 'active'
  }
];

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

  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState<Asset | null>(null);
  const [error, setError] = useState('');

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

    const duplicate = assets.some(
      (asset) =>
        asset.code.toLowerCase() === code.toLowerCase() &&
        asset.id !== editing.id
    );

    if (duplicate) {
      setError(t.duplicate);
      return;
    }

    const nextAsset = {
      ...editing,
      code,
      name
    };

    if (editing.id) {
      setAssets((current) =>
        current.map((asset) =>
          asset.id === editing.id ? nextAsset : asset
        )
      );
    } else {
      setAssets((current) => [
        ...current,
        {
          ...nextAsset,
          id: `${Date.now()}-${Math.random()}`
        }
      ]);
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
                      onClick={() => {
                        setEditing({ ...asset });
                        setError('');
                      }}
                    >
                      {t.edit}
                    </Button>

                    <Button
                      size="small"
                      color="error"
                      onClick={() =>
                        setAssets((current) =>
                          current.filter((item) => item.id !== asset.id)
                        )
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
                label={t.location}
                value={editing.location}
                onChange={(event) =>
                  setEditing({
                    ...editing,
                    location: event.target.value
                  })
                }
              />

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
