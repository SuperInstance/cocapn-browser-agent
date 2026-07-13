export interface FleetGraph {
  V: number;
  E: number;
  C: number;
}

export interface QuickCheckResult {
  is_rigid: boolean;
  emergence_detected: boolean;
  beta_one: number;
  threshold: number;
}

export function quickCheck(graph: FleetGraph): QuickCheckResult;
export function buildFleetGraph(
  agents: Array<{ id: string }>,
  edges: Array<{ from: string; to: string; trust?: number }>
): FleetGraph;
