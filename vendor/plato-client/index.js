/**
 * Minimal vendored implementation of the PLATO room protocol client.
 *
 * The real @cocapn/plato-client handles the full room protocol (Node +
 * browser). This stub only provides the surface area imported by
 * cocapn-browser-agent so the package can build and run independently.
 */

export class PlatoRoom {
  /**
   * @param {{ url: string; room: string; onTile?: (tile: any) => void }} options
   */
  constructor(options) {
    this.url = options.url;
    this.room = options.room;
    this.onTile = options.onTile;
  }

  async join() {
    // Stub: no-op. Real implementation opens the PLATO room connection.
  }

  async submitTile(tile) {
    // Stub: no-op. Real implementation POSTs the tile to the PLATO room.
  }

  async leave() {
    // Stub: no-op. Real implementation closes the room connection.
  }
}
