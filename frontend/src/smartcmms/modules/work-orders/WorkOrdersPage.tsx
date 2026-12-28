import React, { useMemo, useState } from 'react';
import {
  Box, Button, Chip, Divider, MenuItem, Paper,
  Stack, TextField, Typography
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAssetRegistry } from '../assets/domain/AssetRegistryProvider';
import type {
  WorkOrder,
  WorkOrderPriority,
  WorkOrderStatus
} from './domain/workOrder.types';

const now = '2026-11-22T08:00:00Z';

const orders: WorkOrder[] = [
  {
    id: 'WO-001',
    number: 'WO-001',
    title: 'MRI cooling system inspection',
    description: 'Investigate cooling temperature alarm.',
    type: 'corrective',
    priority: 'critical',
    status: 'open',
    assetId: 'MRI-001',
    requestedAt: now,
    tasks: [],
    labor: [],
    materials: [],
    attachments: [],
    comments: [],
    events: [],
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'WO-002',
    number: 'WO-002',
    title: 'Ventilator functional inspection',
    description: 'Perform inspection and functional tests.',
    type: 'preventive',
    priority: 'high',
    status: 'assigned',
    assetId: 'VENT-002',
    assignedTechnicianId: 'TECH-001',
    requestedAt: now,
    tasks: [],
    labor: [],
    materials: [],
    attachments: [],
    comments: [],
    events: [],
    createdAt: now,
    updatedAt: now
  },
  {
    id: 'WO-003',
    number: 'WO-003',
    title: 'Air handling unit filter replacement',
    description: 'Replace filters and verify airflow.',
    type: 'corrective',
    priority: 'medium',
    status: 'in_progress',
    assetId: 'AHU-003',
    requestedAt: now,
    tasks: [],
    labor: [],
    materials: [],
    attachments: [],
    comments: [],
    events: [],
    createdAt: now,
    updatedAt: now
  }
];

const statuses: WorkOrderStatus[] = [
  'draft', 'open', 'assigned', 'in_progress',
  'on_hold', 'completed', 'closed', 'cancelled'
];

const priorities: WorkOrderPriority[] = [
  'low', 'medium', 'high', 'critical'
];

const arStatus: Record<WorkOrderStatus, string> = {
  draft: '\u0645\u0633\u0648\u062f\u0629',
  open: '\u0645\u0641\u062a\u0648\u062d',
  assigned: '\u0645\u0633\u0646\u062f',
  in_progress: '\u0642\u064a\u062f \u0627\u0644\u062a\u0646\u0641\u064a\u0630',
  on_hold: '\u0645\u0639\u0644\u0642',
  completed: '\u0645\u0643\u062a\u0645\u0644',
  closed: '\u0645\u063a\u0644\u0642',
  cancelled: '\u0645\u0644\u063a\u0649'
};

const arPriority: Record<WorkOrderPriority, string> = {
  low: '\u0645\u0646\u062e\u0641\u0636\u0629',
  medium: '\u0645\u062a\u0648\u0633\u0637\u0629',
  high: '\u0639\u0627\u0644\u064a\u0629',
  critical: '\u062d\u0631\u062c\u0629'
};
export default function WorkOrdersPage() {
  const { i18n } = useTranslation();
  const { snapshot } = useAssetRegistry();
  const ar = i18n.language.toLowerCase().startsWith('ar');
  const statusLabel = (value: WorkOrderStatus) =>
    ar ? arStatus[value] : value.replace('_', ' ');
  const priorityLabel = (value: WorkOrderPriority) =>
    ar ? arPriority[value] : value;

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [selectedId, setSelectedId] = useState('WO-001');

  const text = ar
    ? {
        title: '\u0625\u062f\u0627\u0631\u0629 \u0623\u0648\u0627\u0645\u0631 \u0627\u0644\u0639\u0645\u0644',
        search: '\u0627\u0644\u0628\u062d\u062b',
        status: '\u0627\u0644\u062d\u0627\u0644\u0629',
        priority: '\u0627\u0644\u0623\u0648\u0644\u0648\u064a\u0629',
        orders: '\u0623\u0648\u0627\u0645\u0631 \u0627\u0644\u0639\u0645\u0644',
        details: '\u0627\u0644\u062a\u0641\u0627\u0635\u064a\u0644',
        asset: '\u0627\u0644\u0623\u0635\u0644',
        technician: '\u0627\u0644\u0641\u0646\u064a',
        all: '\u0627\u0644\u0643\u0644',
        empty: '\u0644\u0627 \u062a\u0648\u062c\u062f \u0646\u062a\u0627\u0626\u062c',
        demo: '\u0628\u064a\u0627\u0646\u0627\u062a \u062a\u062c\u0631\u064a\u0628\u064a\u0629'
      }
    : {
        title: 'Work Order Management',
        search: 'Search',
        status: 'Status',
        priority: 'Priority',
        orders: 'Work Orders',
        details: 'Work Order Details',
        asset: 'Asset',
        technician: 'Technician',
        all: 'All',
        empty: 'No matching work orders',
        demo: 'Demonstration data'
      };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return orders.filter((order) =>
      (
        order.number.toLowerCase().includes(q) ||
        order.title.toLowerCase().includes(q) ||
        (order.assetId || '').toLowerCase().includes(q)
      ) &&
      (status === 'all' || order.status === status) &&
      (priority === 'all' || order.priority === priority)
    );
  }, [query, status, priority]);

  const selected = filtered.find((order) => order.id === selectedId);

  const registeredAsset = selected?.assetId
    ? snapshot.assets.find(
        (asset) =>
          asset.id === selected.assetId ||
          asset.code.toLowerCase() === selected.assetId?.toLowerCase()
      )
    : undefined;

  const registeredLocation = registeredAsset
    ? snapshot.locations.find(
        (location) => location.id === registeredAsset.locationId
      )
    : undefined;

  const registeredFacility = registeredAsset
    ? snapshot.facilities.find(
        (facility) => facility.id === registeredAsset.facilityId
      )
    : undefined;

  const assetReferenceUnresolved =
    Boolean(selected?.assetId) && !registeredAsset;

  return (
    <Box
      dir={ar ? 'rtl' : 'ltr'}
      sx={{ width: '100%', minWidth: 0 }}
    >
      <Stack spacing={2}>
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 2, md: 3 },
            borderRadius: 2,
            bgcolor: 'background.paper'
          }}
        >
          <Stack spacing={2}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', md: 'center' }}
              spacing={2}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mb: 1 }}
                >
                  {ar
                    ? 'SmartCmms / \u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0635\u064a\u0627\u0646\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629 / \u0623\u0648\u0627\u0645\u0631 \u0627\u0644\u0639\u0645\u0644'
                    : 'SmartCmms / Core CMMS / Work Orders'}
                </Typography>

                <Typography variant="h4" fontWeight={700}>
                  {text.title}
                </Typography>

                <Typography
                  color="text.secondary"
                  sx={{ mt: 0.75 }}
                >
                  {ar
                    ? '\u0645\u062a\u0627\u0628\u0639\u0629 \u0648\u062a\u0646\u0641\u064a\u0630 \u0623\u0648\u0627\u0645\u0631 \u0627\u0644\u0635\u064a\u0627\u0646\u0629 \u0648\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0623\u0648\u0644\u0648\u064a\u0627\u062a \u0648\u0627\u0644\u062a\u0643\u0644\u064a\u0641\u0627\u062a'
                    : 'Monitor and execute maintenance work orders, priorities and assignments'}
                </Typography>
              </Box>

              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ flexShrink: 0 }}
              >
                <Chip
                  size="small"
                  variant="outlined"
                  label={text.demo}
                />

                <Button
                  variant="contained"
                  disabled
                  title={
                    ar
                      ? '\u0633\u064a\u062a\u0645 \u062a\u0641\u0639\u064a\u0644\u0647 \u0641\u064a \u0627\u0644\u0645\u0631\u062d\u0644\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629'
                      : 'Available in SCMMS-002-01D'
                  }
                >
                  {ar
                    ? '+ \u0623\u0645\u0631 \u0639\u0645\u0644 \u062c\u062f\u064a\u062f'
                    : '+ New Work Order'}
                </Button>
              </Stack>
            </Stack>

            <Divider />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2, minmax(0, 1fr))',
                  lg: 'repeat(4, minmax(0, 1fr))'
                },
                gap: 2
              }}
            >
              {[
                {
                  key: 'total',
                  label: ar
                    ? '\u0625\u062c\u0645\u0627\u0644\u064a \u0623\u0648\u0627\u0645\u0631 \u0627\u0644\u0639\u0645\u0644'
                    : 'Total Work Orders',
                  value: orders.length
                },
                {
                  key: 'open',
                  label: ar
                    ? '\u0627\u0644\u0623\u0648\u0627\u0645\u0631 \u0627\u0644\u0645\u0641\u062a\u0648\u062d\u0629'
                    : 'Open Work Orders',
                  value: orders.filter(
                    (order) => order.status === 'open'
                  ).length
                },
                {
                  key: 'progress',
                  label: ar
                    ? '\u0642\u064a\u062f \u0627\u0644\u062a\u0646\u0641\u064a\u0630'
                    : 'In Progress',
                  value: orders.filter(
                    (order) => order.status === 'in_progress'
                  ).length
                },
                {
                  key: 'critical',
                  label: ar
                    ? '\u0627\u0644\u0623\u0648\u0627\u0645\u0631 \u0627\u0644\u062d\u0631\u062c\u0629'
                    : 'Critical Priority',
                  value: orders.filter(
                    (order) => order.priority === 'critical'
                  ).length
                }
              ].map((metric) => (
                <Paper
                  key={metric.key}
                  variant="outlined"
                  sx={{
                    p: 2,
                    minWidth: 0,
                    borderRadius: 2,
                    bgcolor: 'background.default'
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {metric.label}
                  </Typography>

                  <Typography
                    variant="h4"
                    fontWeight={700}
                    sx={{ mt: 1 }}
                  >
                    {metric.value}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Stack>
        </Paper>

        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={2}
          alignItems="stretch"
          sx={{ direction: 'ltr' }}
        >

          <Paper
            variant="outlined"
            dir={ar ? 'rtl' : 'ltr'}
            sx={{ p: 2, flex: '0 1 40%', minWidth: 0 }}
          >
            <Typography fontWeight={700} gutterBottom>
              {text.orders}
            </Typography>

            <Stack spacing={1} sx={{ mb: 2 }}>
              <TextField
                size="small"
                label={text.search}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />

              <TextField
                select
                size="small"
                label={text.status}
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <MenuItem value="all">
                  {text.all} ({orders.length})
                </MenuItem>
                {statuses.map((value) => (
                  <MenuItem key={value} value={value}>
                    {statusLabel(value)} ({
                      orders.filter(
                        (order) => order.status === value
                      ).length
                    })
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                size="small"
                label={text.priority}
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
              >
                <MenuItem value="all">{text.all}</MenuItem>
                {priorities.map((value) => (
                  <MenuItem key={value} value={value}>
                    {value}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <Stack spacing={1}>
              {filtered.map((order) => (
                <Paper
                  key={order.id}
                  variant="outlined"
                  onClick={() => setSelectedId(order.id)}
                  sx={{
                    p: 1.5,
                    cursor: 'pointer',
                    bgcolor: selectedId === order.id ? 'action.selected' : 'background.paper',
                    borderColor:
                      selectedId === order.id
                        ? 'primary.main'
                        : 'divider'
                  }}
                >
                  <Typography fontWeight={700}>
                    {order.number}
                  </Typography>
                  <Typography variant="body2">
                    {order.title}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <Chip size="small" label={statusLabel(order.status)} />
                    <Chip
                      size="small"
                      label={priorityLabel(order.priority)}
                      color={
                        order.priority === 'critical'
                          ? 'error'
                          : order.priority === 'high'
                          ? 'warning'
                          : 'default'
                      }
                    />
                  </Stack>
                </Paper>
              ))}

              {filtered.length === 0 && (
                <Typography color="text.secondary">
                  {text.empty}
                </Typography>
              )}
            </Stack>
          </Paper>

          <Paper
            variant="outlined"
            dir={ar ? 'rtl' : 'ltr'}
            sx={{ p: 2, flex: '1 1 60%', minWidth: 0 }}
          >
            <Typography fontWeight={700}>
              {text.details}
            </Typography>
            <Divider sx={{ my: 2 }} />

            {selected ? (
              <Stack spacing={2}>
                <Typography variant="h5">
                  {selected.number}
                </Typography>
                <Typography>{selected.title}</Typography>
                <Chip label={statusLabel(selected.status)} />
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: 'background.default'
                  }}
                >
                  <Stack spacing={1.5}>
                    <Typography fontWeight={700}>
                      {ar
                        ? '\u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0623\u0635\u0644 \u0648\u0645\u0648\u0642\u0639\u0647'
                        : 'Equipment and Registered Location'}
                    </Typography>

                    <Typography variant="body2">
                      {text.asset}: {selected.assetId || '-'}
                    </Typography>

                    {assetReferenceUnresolved ? (
                      <Box>
                        <Chip
                          color="warning"
                          size="small"
                          label={
                            ar
                              ? '\u0645\u0631\u062c\u0639 \u0627\u0644\u0623\u0635\u0644 \u063a\u064a\u0631 \u0645\u0633\u062c\u0644'
                              : 'Asset reference unresolved'
                          }
                        />
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 1 }}
                        >
                          {ar
                            ? '\u0644\u0627 \u064a\u0648\u062c\u062f \u0623\u0635\u0644 \u0645\u0637\u0627\u0628\u0642 \u0641\u064a \u0633\u062c\u0644 \u0627\u0644\u0623\u0635\u0648\u0644. \u0644\u0645 \u064a\u062a\u0645 \u062a\u063a\u064a\u064a\u0631 \u0645\u0631\u062c\u0639 \u0623\u0645\u0631 \u0627\u0644\u0639\u0645\u0644.'
                            : 'No matching asset exists in the shared registry. The original Work Order reference has been preserved.'}
                        </Typography>
                      </Box>
                    ) : registeredAsset ? (
                      <Stack spacing={1}>
                        <Chip
                          size="small"
                          color="success"
                          label={
                            ar
                              ? '\u0623\u0635\u0644 \u0645\u0633\u062c\u0644'
                              : 'Registered asset'
                          }
                          sx={{ alignSelf: 'flex-start' }}
                        />

                        <Typography variant="body2">
                          {ar ? '\u0627\u0644\u0643\u0648\u062f' : 'Code'}:
                          {' '}{registeredAsset.code}
                        </Typography>

                        <Typography variant="body2">
                          {ar ? '\u0627\u0644\u0627\u0633\u0645' : 'Name'}:
                          {' '}{registeredAsset.name}
                        </Typography>

                        <Typography variant="body2">
                          {ar ? '\u0627\u0644\u0645\u0646\u0634\u0623\u0629' : 'Facility'}:
                          {' '}{registeredFacility?.name || '-'}
                        </Typography>

                        <Typography variant="body2">
                          {ar ? '\u0627\u0644\u0645\u0648\u0642\u0639' : 'Location'}:
                          {' '}{registeredLocation?.name || '-'}
                        </Typography>

                        <Typography variant="body2">
                          {ar ? '\u0627\u0644\u062d\u0627\u0644\u0629 \u0627\u0644\u0641\u0646\u064a\u0629' : 'Condition'}:
                          {' '}{registeredAsset.maintenance.condition.replace(/_/g, ' ')}
                        </Typography>

                        <Typography variant="body2">
                          {ar ? '\u0627\u0644\u0623\u0647\u0645\u064a\u0629' : 'Equipment Criticality'}:
                          {' '}{registeredAsset.maintenance.criticality}
                        </Typography>

                        {!registeredLocation && (
                          <Chip
                            size="small"
                            color="warning"
                            label={
                              ar
                                ? '\u0645\u0648\u0642\u0639 \u063a\u064a\u0631 \u0645\u0639\u0631\u0641'
                                : 'Location reference unresolved'
                            }
                            sx={{ alignSelf: 'flex-start' }}
                          />
                        )}
                      </Stack>
                    ) : (
                      <Typography color="text.secondary" variant="body2">
                        {ar
                          ? '\u0644\u0645 \u064a\u062a\u0645 \u062a\u062d\u062f\u064a\u062f \u0623\u0635\u0644'
                          : 'No asset specified'}
                      </Typography>
                    )}
                  </Stack>
                </Paper>
                <Typography>
                  {text.technician}:{' '}
                  {selected.assignedTechnicianId || '-'}
                </Typography>
                <Divider />
                <Typography>{selected.description}</Typography>
              </Stack>
            ) : (
              <Typography color="text.secondary">
                {text.empty}
              </Typography>
            )}
          </Paper>
        </Stack>
      </Stack>
    </Box>
  );
}