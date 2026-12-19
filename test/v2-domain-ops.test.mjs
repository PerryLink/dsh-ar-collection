import test from 'node:test';
import assert from 'node:assert/strict';
import { planArCollectionV2 } from '../lib/v2-domain-ops.js';

test('planArCollectionV2 applies grace period, dispute hold, and BigInt late fees', () => {
  const res = planArCollectionV2(
    [
      { accountId: 'A1', principalText: '10,000.00', overdueDays: 25 },
      { accountId: 'A2', principalText: '5,000.00', overdueDays: 95, disputed: true },
    ],
    [
      {
        snapshotId: 'col-2026',
        effectiveFrom: '2026-01-01',
        effectiveTo: '2026-12-31',
        graceDays: 5,
        dailyLateFeeBps: 5,
        escalationDays: [15, 45, 90],
      },
    ],
    '2026-06-01',
  );
  assert.equal(res.schemaVersion, 'DomainResult/v1');
  assert.equal(res.data[0]?.lateFeeFormatted, '100.00');
  assert.equal(res.data[0]?.stage, 'formal-demand');
  assert.equal(res.data[1]?.stage, 'hold-dispute');
  assert.equal(res.data[1]?.lateFeeFormatted, '0.00');
});
