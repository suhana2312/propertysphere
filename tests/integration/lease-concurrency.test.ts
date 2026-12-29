import { describe, it, expect } from 'vitest';
import { pool } from '../../apps/api/src/db/pool.js';
import { activateLeaseAtomically } from '../../apps/api/src/services/leaseService.js';

describe('Capstone: Non-overlapping active lease invariants', () => {
  it('rejects concurrent lease activations for the same unit via DB exclusion constraint', async () => {
    const unitId = '33333333-3333-3333-3333-333333333302';
    const ownerId = '11111111-1111-1111-1111-111111111101';
    const tenantId = '11111111-1111-1111-1111-111111111104';

    const l1 = await pool.query(
      `INSERT INTO leases (unit_id, tenant_id, owner_id, start_date, end_date, monthly_rent, security_deposit_amount, status, contract_status)
       VALUES ($1,$2,$3,'2027-01-01','2027-12-31',62000,186000,'pending_contract','signed_sandbox') RETURNING id`,
      [unitId, tenantId, ownerId]
    );
    const l2 = await pool.query(
      `INSERT INTO leases (unit_id, tenant_id, owner_id, start_date, end_date, monthly_rent, security_deposit_amount, status, contract_status)
       VALUES ($1,$2,$3,'2027-06-01','2028-05-31',62000,186000,'pending_contract','signed_sandbox') RETURNING id`,
      [unitId, tenantId, ownerId]
    );

    const results = await Promise.allSettled([
      activateLeaseAtomically({ leaseId: l1.rows[0].id, actorId: ownerId, actorRole: 'owner', requestId: 'req-1' }),
      activateLeaseAtomically({ leaseId: l2.rows[0].id, actorId: ownerId, actorRole: 'owner', requestId: 'req-2' }),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');
    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);
  });
});
