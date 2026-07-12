/**
 * Minimal vendored implementation of fleet-coordinate-js geometric checks.
 *
 * The full fleet-coordinate-js package (pure JS Laman rigidity, H¹, ZHC,
 * Pythagorean48) lives in the sibling repo. This stub only provides the
 * surface area actually imported by cocapn-browser-agent so the package can
 * build and run without the sibling checkout.
 */

/**
 * @param {{ V: number; E: number; C?: number }} graph
 * @returns {{ is_rigid: boolean; emergence_detected: boolean; beta_one: number; threshold: number }}
 */
export function quickCheck(graph) {
  const V = graph.V ?? 0;
  const E = graph.E ?? 0;
  const beta_one = E - V + 1;
  const threshold = V - 2;
  return {
    is_rigid: E === 2 * V - 3,
    emergence_detected: beta_one > threshold,
    beta_one,
    threshold,
  };
}

/**
 * @param {Array<{ id: string }>} agents
 * @param {Array<{ from: string; to: string; trust?: number }>} edges
 * @returns {{ V: number; E: number; C: number }}
 */
export function buildFleetGraph(agents, edges) {
  return {
    V: agents?.length ?? 0,
    E: edges?.length ?? 0,
    C: 1,
  };
}
