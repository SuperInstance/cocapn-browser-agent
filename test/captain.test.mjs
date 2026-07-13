import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Captain, buildFleetGraph } from '../dist/index.js';

function graph(V, E, C = 1) {
  return { V, E, C };
}

describe('Captain.deliberate', () => {
  it('returns stable for a Laman-rigid graph with no emergence', async () => {
    const captain = new Captain({ platoUrl: 'http://localhost:8847', room: 'test' });
    await captain.init();

    // V=3, E=3 => 2*3-3=3 (rigid), beta=1, threshold=1 (no emergence)
    const decision = await captain.deliberate(graph(3, 3));

    assert.equal(decision.kind, 'stable');
    assert.match(decision.reason, /Laman-rigid/);
    assert.equal(decision.deliberation.fleet_state_snapshot.is_rigid, true);
    assert.equal(decision.deliberation.fleet_state_snapshot.emergence_detected, false);
  });

  it('decides to rebalance trust edges when the graph is not rigid', async () => {
    const captain = new Captain({ platoUrl: 'http://localhost:8847', room: 'test' });
    await captain.init();

    // V=3, E=2 => not rigid, no emergence
    const decision = await captain.deliberate(graph(3, 2));

    assert.equal(decision.kind, 'decided');
    assert.equal(decision.action, 'rebalance_trust_edges');
  });

  it('decides to investigate emergence when beta-one exceeds the threshold', async () => {
    const captain = new Captain({ platoUrl: 'http://localhost:8847', room: 'test' });
    await captain.init();

    // V=4, E=6 => beta=3, threshold=2 (emergence detected)
    const decision = await captain.deliberate(graph(4, 6));

    assert.equal(decision.kind, 'decided');
    assert.equal(decision.action, 'investigate_emergence');
  });

  it('constrains when emergence exceeds the configured ceiling', async () => {
    const captain = new Captain({
      platoUrl: 'http://localhost:8847',
      room: 'test',
      constraints: { emergence_max: 2 },
    });
    await captain.init();

    // V=4, E=6 => beta=3 > 2
    const decision = await captain.deliberate(graph(4, 6));

    assert.equal(decision.kind, 'constrained');
    assert.ok(decision.violations.some(v => v.constraint === 'emergence_ceiling'));
  });

  it('constrains when average trust from reports is below the configured minimum', async () => {
    const fakeAdapter = {
      name: 'fake',
      available: true,
      async init() { return true; },
      async complete() {
        return {
          text: JSON.stringify([
            { specialist_id: 'trust-specialist', finding: 'low trust', signal: 0.9, action: 'warn', trust: 0.5 },
          ]),
        };
      },
    };

    const captain = new Captain({
      platoUrl: 'http://localhost:8847',
      room: 'test',
      modelAdapter: fakeAdapter,
      constraints: { trust_min: 0.95 },
    });
    await captain.init();

    const decision = await captain.deliberate(graph(4, 6));

    assert.equal(decision.kind, 'constrained');
    assert.ok(decision.violations.some(v => v.constraint === 'trust_threshold'));
  });

  it('reports accurate E/V values in the reason string (no off-by-one)', async () => {
    const captain = new Captain({ platoUrl: 'http://localhost:8847', room: 'test' });
    await captain.init();

    // V=5, E=7 => 2*5-3=7 (rigid), beta=3, threshold=3 (no emergence)
    const decision = await captain.deliberate(graph(5, 7));

    assert.equal(decision.kind, 'stable');
    assert.match(decision.reason, /E=7=2\*5-3=7/);
  });

  it('handles an empty graph without dividing by zero', async () => {
    const captain = new Captain({ platoUrl: 'http://localhost:8847', room: 'test' });
    await captain.init();

    const decision = await captain.deliberate(graph(0, 0));

    // An empty graph is not rigid and counts as emergent by the current formula,
    // but it must not throw.
    assert.ok(['decided', 'constrained', 'stable'].includes(decision.kind));
  });

  it('reports a finite avg_degree (not NaN) for an empty graph', async () => {
    // The prior test only asserts deliberate() does not throw, but 0/0 in
    // JS evaluates to NaN without throwing -- NaN.toFixed(2) also does not
    // throw, so that test passes whether or not the topology specialist's
    // division-by-zero guard is actually present. This test checks the
    // guard's real effect: the reported avg_degree must be a finite number,
    // since a NaN silently breaks any downstream numeric comparison against
    // avg_degree (e.g. a threshold check would always evaluate false).
    const captain = new Captain({ platoUrl: 'http://localhost:8847', room: 'test' });
    await captain.init();

    const decision = await captain.deliberate(graph(0, 0));
    const topoReport = decision.deliberation.reports.find(
      (r) => r.data && 'avg_degree' in r.data
    );

    assert.ok(topoReport, 'expected a topology specialist report');
    assert.equal(topoReport.data.avg_degree, 0);
    assert.ok(!Number.isNaN(topoReport.data.avg_degree));
  });

  it('buildFleetGraph produces the expected V/E/C counts', () => {
    const g = buildFleetGraph(
      [{ id: 'alice' }, { id: 'bob' }, { id: 'carol' }],
      [
        { from: 'alice', to: 'bob', trust: 0.85 },
        { from: 'bob', to: 'carol', trust: 0.72 },
        { from: 'carol', to: 'alice', trust: 0.91 },
      ]
    );

    assert.equal(g.V, 3);
    assert.equal(g.E, 3);
    assert.equal(g.C, 1);
  });
});
