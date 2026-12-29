export const VISIT_TRANSITIONS: Record<string, string[]> = {
  requested: ['scheduled', 'cancelled'],
  scheduled: ['completed', 'cancelled', 'no_show'],
  completed: [],
  cancelled: [],
  no_show: [],
};

export const APPLICATION_TRANSITIONS: Record<string, string[]> = {
  draft: ['submitted', 'withdrawn'],
  submitted: ['under_review', 'approved', 'rejected', 'withdrawn', 'expired'],
  under_review: ['approved', 'rejected', 'withdrawn', 'expired'],
  approved: ['withdrawn', 'expired'],
  rejected: [],
  withdrawn: [],
  expired: [],
};

export const LEASE_TRANSITIONS: Record<string, string[]> = {
  draft: ['pending_approval', 'pending_contract'],
  pending_approval: ['pending_contract', 'terminated'],
  pending_contract: ['ready_for_activation', 'terminated'],
  ready_for_activation: ['active', 'terminated'],
  active: ['expired', 'terminated'],
  expired: [],
  terminated: [],
};

export const MAINTENANCE_TRANSITIONS: Record<string, string[]> = {
  submitted: ['assigned', 'in_progress'],
  assigned: ['in_progress', 'resolved'],
  in_progress: ['awaiting_confirmation', 'resolved'],
  awaiting_confirmation: ['resolved', 'closed', 'reopened'],
  resolved: ['closed', 'reopened'],
  closed: ['reopened'],
  reopened: ['assigned', 'in_progress'],
};

export function assertValidTransition(
  table: Record<string, string[]>,
  from: string,
  to: string,
  entityName: string
): void {
  const allowed = table[from] ?? [];
  if (!allowed.includes(to)) {
    throw new Error(`Invalid ${entityName} state transition from '${from}' to '${to}'.`);
  }
}
