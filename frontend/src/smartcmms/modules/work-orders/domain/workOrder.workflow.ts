import type {
  WorkOrder,
  WorkOrderStatus
} from './workOrder.types';

export const workOrderTransitions: Record<
  WorkOrderStatus,
  readonly WorkOrderStatus[]
> = {
  draft: ['open', 'cancelled'],
  open: ['assigned', 'cancelled'],
  assigned: ['in_progress', 'on_hold', 'cancelled'],
  in_progress: ['on_hold', 'completed'],
  on_hold: ['assigned', 'in_progress', 'cancelled'],
  completed: ['closed', 'in_progress'],
  closed: [],
  cancelled: []
};

export function canTransitionWorkOrder(
  current: WorkOrderStatus,
  next: WorkOrderStatus
): boolean {
  return workOrderTransitions[current].includes(next);
}

export interface WorkOrderTransitionResult {
  valid: boolean;
  errors: string[];
}

export function validateWorkOrderTransition(
  workOrder: WorkOrder,
  next: WorkOrderStatus
): WorkOrderTransitionResult {
  const errors: string[] = [];

  if (!canTransitionWorkOrder(workOrder.status, next)) {
    errors.push('Invalid work order status transition');
  }

  if (next === 'assigned') {
    if (
      !workOrder.assignedTechnicianId &&
      !workOrder.assignedTeamId
    ) {
      errors.push('A technician or team must be assigned');
    }
  }

  if (next === 'completed') {
    if (workOrder.tasks.some((task) => !task.completed)) {
      errors.push('All work order tasks must be completed');
    }
  }

  if (next === 'closed') {
    if (
      workOrder.equipmentCriticality === 'high' &&
      !workOrder.returnToServiceApproved
    ) {
      errors.push(
        'Return-to-service approval is required'
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}