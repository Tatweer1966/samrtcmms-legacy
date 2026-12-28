export type WorkOrderType =
  | 'corrective'
  | 'preventive'
  | 'inspection'
  | 'emergency';

export type WorkOrderPriority =
  | 'low'
  | 'medium'
  | 'high'
  | 'critical';

export type WorkOrderStatus =
  | 'draft'
  | 'open'
  | 'assigned'
  | 'in_progress'
  | 'on_hold'
  | 'completed'
  | 'closed'
  | 'cancelled';

export interface WorkOrderTask {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string;
}

export interface WorkOrderLaborEntry {
  id: string;
  technicianId: string;
  minutes: number;
  hourlyRate: number;
  recordedAt: string;
}

export interface WorkOrderMaterialEntry {
  id: string;
  itemId: string;
  quantity: number;
  unitCost: number;
}

export interface WorkOrderAttachment {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  reference: string;
}

export interface WorkOrderComment {
  id: string;
  authorId: string;
  message: string;
  createdAt: string;
}

export interface WorkOrderEvent {
  id: string;
  actorId: string;
  action: string;
  previousStatus?: WorkOrderStatus;
  nextStatus?: WorkOrderStatus;
  occurredAt: string;
}

export interface WorkOrder {
  id: string;
  number: string;

  title: string;
  description: string;

  type: WorkOrderType;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;

  assetId?: string;
  locationId?: string;
  facilityId?: string;

  assignedTechnicianId?: string;
  assignedTeamId?: string;
  supervisorId?: string;

  requestedAt: string;
  plannedStartAt?: string;
  plannedEndAt?: string;
  actualStartAt?: string;
  completedAt?: string;
  closedAt?: string;

  equipmentCriticality?: 'low' | 'medium' | 'high';
  downtimeMinutes?: number;
  serviceImpact?: string;
  safetyChecksCompleted?: boolean;
  returnToServiceApproved?: boolean;

  tasks: WorkOrderTask[];
  labor: WorkOrderLaborEntry[];
  materials: WorkOrderMaterialEntry[];
  attachments: WorkOrderAttachment[];
  comments: WorkOrderComment[];
  events: WorkOrderEvent[];

  createdAt: string;
  updatedAt: string;
}

export type WorkOrderInput = Pick<
  WorkOrder,
  'title' | 'description' | 'type' | 'priority'
> &
  Partial<
    Pick<
      WorkOrder,
      | 'assetId'
      | 'locationId'
      | 'facilityId'
      | 'assignedTechnicianId'
      | 'assignedTeamId'
      | 'plannedStartAt'
      | 'plannedEndAt'
    >
  >;