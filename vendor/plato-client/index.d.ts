export interface TileSchema {
  type: string;
  timestamp: number;
  from_agent: string;
  room: string;
  data: Record<string, unknown>;
}

export interface CaptainDecisionTile extends TileSchema {
  type: 'captain_decision';
}

export interface PlatoRoomOptions {
  url: string;
  room: string;
  onTile?: (tile: TileSchema) => void;
}

export class PlatoRoom {
  constructor(options: PlatoRoomOptions);
  join(): Promise<void>;
  submitTile(tile: TileSchema): Promise<void>;
  leave(): Promise<void>;
}
