import type {
  WorkOrder,
  WorkOrderInput
} from './workOrder.types';

export interface WorkOrderValidationResult {
  valid: boolean;
  errors: string[];
}

function parseOptionalDate(value?: string): number | undefined {
  if (!value) return undefined;

  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : NaN;
}

export function validateWorkOrderInput(
  input: WorkOrderInput
): WorkOrderValidationResult {
  const errors: string[] = [];

  if (!input.title || !input.title.trim()) {
    errors.push('Work order title is required');
  } else if (input.title.trim().length > 200) {
    errors.push('Work order title must not exceed 200 characters');
  }

  if (!input.description || input.description.trim().length < 10) {
    errors.push('Work order description must contain at least 10 characters');
  }

  const start = parseOptionalDate(input.plannedStartAt);
  const end = parseOptionalDate(input.plannedEndAt);

  if (start !== undefined && !Number.isFinite(start)) {
    errors.push('Planned start date is invalid');
  }

  if (end !== undefined && !Number.isFinite(end)) {
    errors.push('Planned end date is invalid');
  }

  if (
    start !== undefined &&
    end !== undefined &&
    Number.isFinite(start) &&
    Number.isFinite(end) &&
    end < start
  ) {
    errors.push('Planned end date must not precede start date');
  }

  if (input.assetId !== undefined && !input.assetId.trim()) {
    errors.push('Asset identifier must not be blank');
  }

  if (input.locationId !== undefined && !input.locationId.trim()) {
    errors.push('Location identifier must not be blank');
  }

  if (input.facilityId !== undefined && !input.facilityId.trim()) {
    errors.push('Facility identifier must not be blank');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function calculateWorkOrderCost(
  workOrder: WorkOrder
): number {
  const laborCost = workOrder.labor.reduce(
    (sum, entry) =>
      sum + (entry.minutes / 60) * entry.hourlyRate,
    0
  );

  const materialCost = workOrder.materials.reduce(
    (sum, entry) =>
      sum + entry.quantity * entry.unitCost,
    0
  );

  return laborCost + materialCost;
}