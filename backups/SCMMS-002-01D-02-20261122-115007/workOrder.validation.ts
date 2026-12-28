import type {
  WorkOrder,
  WorkOrderInput
} from './workOrder.types';

export interface WorkOrderValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateWorkOrderInput(
  input: WorkOrderInput
): WorkOrderValidationResult {
  const errors: string[] = [];

  if (!input.title || !input.title.trim()) {
    errors.push('Work order title is required');
  }

  if (!input.description || !input.description.trim()) {
    errors.push('Work order description is required');
  }

  if (
    input.plannedStartAt &&
    input.plannedEndAt &&
    Date.parse(input.plannedEndAt) <
      Date.parse(input.plannedStartAt)
  ) {
    errors.push(
      'Planned end date must not precede start date'
    );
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