import { PALETTE, drawRoundedRect } from '../engine/UI.js';

const ROW_LABELS = ['Ones', 'Tens', 'Hundreds', 'Thousands', 'Ten-Thousands', 'Hundred-Thousands'];

/**
 * Plaster-mosaic abacus with horizontal tracks, draggable numbered tiles,
 * sliding physics, movement boundaries, tile-to-tile collision detection,
 * and smooth repositioning animations.
 */
export class MosaicAbacus {
  constructor(rows = 3, bounds = { x: 240, y: 185, w: 800, h: 375 }, options = {}) {
    this.rows = rows;
    this.bounds = bounds;
    this.linkedTracks = Boolean(options.linkedTracks);
    this.restrictedPeg = Boolean(options.restrictedPeg);
    this.dryingZones = Boolean(options.dryingZones);
    this.tileW = 54;
    this.tileH = 44;
    this.tileGap = 4;
    this.draggedTile = null;
    this.dragOffsetX = 0;
    this.lastPointerX = 0;
    this.tracks = [];
    this.reset(rows);
  }

  reset(rows = this.rows) {
    this.rows = rows;
    this.draggedTile = null;
    const { x, y, w, h } = this.bounds;
    const padX = 110;
    const trackLeft = x + padX;
    const trackRight = x + w - 36;
    const rowSpacing = (h - 32) / rows;
    this.tileH = Math.min(44, Math.floor(rowSpacing * 0.74));

    this.tracks = Array.from({ length: rows }, (_, r) => {
      const power = Math.pow(10, rows - 1 - r);
      const cy = y + 20 + rowSpacing * (r + 0.5);
      const dividerX = trackLeft + (trackRight - trackLeft) * 0.55;

      // 5 numbered tiles per horizontal track (4x "1", 1x "5" -> or 9x "1"? Let's use 1x "5" + 4x "1" for classic abacus!)
      const tiles = [];
      const values = [1, 1, 1, 1, 5];
      for (let i = 0; i < values.length; i++) {
        const homeX = trackLeft + 10 + i * (this.tileW + this.tileGap);
        tiles.push({
          row: r,
          index: i,
          value: values[i],
          unitValue: values[i] * power,
          x: homeX,
          vx: 0,
          targetX: homeX,
          active: false,
        });
      }

      return {
        row: r,
        label: ROW_LABELS[rows - 1 - r] || `10^${rows - 1 - r}`,
        power,
        cy,
        left: trackLeft,
        right: trackRight,
        dividerX,
        tiles,
      };
    });
  }

  getTotalValue() {
    let total = 0;
    for (const track of this.tracks) {
      for (const tile of track.tiles) {
        if (tile.active) {
          total += tile.unitValue;
        }
      }
    }
    return total;
  }

  hitTest(px, py) {
    for (const track of this.tracks) {
      if (Math.abs(py - track.cy) <= this.tileH * 0.58) {
        for (const tile of track.tiles) {
          if (px >= tile.x && px <= tile.x + this.tileW) {
            return tile;
          }
        }
      }
    }
    return null;
  }

  onPointerDown(px, py) {
    const tile = this.hitTest(px, py);
    if (!tile) return false;
    this.draggedTile = tile;
    this.dragOffsetX = px - tile.x;
    this.lastPointerX = px;
    tile.vx = 0;
    return true;
  }

  onPointerMove(px) {
    if (!this.draggedTile) return false;
    const track = this.tracks[this.draggedTile.row];
    const desiredX = px - this.dragOffsetX;
    this.draggedTile.vx = (px - this.lastPointerX) * 18;
    this.lastPointerX = px;

    this.moveTileWithCollisions(track, this.draggedTile, desiredX);
    return true;
  }

  onPointerUp() {
    if (!this.draggedTile) return false;
    const tile = this.draggedTile;
    const track = this.tracks[tile.row];
    this.draggedTile = null;

    // Determine active state based on divider crossing
    const center = tile.x + this.tileW / 2;
    const wasActive = tile.active;
    tile.active = center >= track.dividerX;
    this.repositionTrack(track);

    // Interconnected tracks: crossing the divider nudges an adjacent track
    if (this.linkedTracks && tile.active !== wasActive) {
      const neighborRow = tile.row > 0 ? tile.row - 1 : tile.row + 1;
      const neighborTrack = this.tracks[neighborRow];
      if (neighborTrack && neighborTrack.tiles.length > 0) {
        const nudge = tile.active ? 22 : -22;
        neighborTrack.tiles[0].vx += nudge;
      }
    }
    return true;
  }

  moveTileWithCollisions(track, tile, desiredX) {
    const minX = track.left + 6;
    const maxX = track.right - this.tileW - 6;
    tile.x = Math.max(minX, Math.min(maxX, desiredX));

    // Resolve collisions with neighboring tiles on the same horizontal track
    const tiles = track.tiles;
    const idx = tiles.indexOf(tile);

    // Push right neighbors
    for (let i = idx + 1; i < tiles.length; i++) {
      const prev = tiles[i - 1];
      const curr = tiles[i];
      const minAllowed = prev.x + this.tileW + this.tileGap;
      if (curr.x < minAllowed) {
        curr.x = Math.min(maxX - (tiles.length - 1 - i) * (this.tileW + this.tileGap), minAllowed);
      }
    }
    // Push left neighbors
    for (let i = idx - 1; i >= 0; i--) {
      const next = tiles[i + 1];
      const curr = tiles[i];
      const maxAllowed = next.x - this.tileW - this.tileGap;
      if (curr.x > maxAllowed) {
        curr.x = Math.max(minX + i * (this.tileW + this.tileGap), maxAllowed);
      }
    }
    // Re-clamp dragged tile if neighbors hit boundary
    if (idx > 0) {
      tile.x = Math.max(tile.x, tiles[idx - 1].x + this.tileW + this.tileGap);
    }
    if (idx < tiles.length - 1) {
      tile.x = Math.min(tile.x, tiles[idx + 1].x - this.tileW - this.tileGap);
    }
  }

  repositionTrack(track) {
    const inactive = track.tiles.filter((t) => !t.active);
    const active = track.tiles.filter((t) => t.active);

    inactive.forEach((t, i) => {
      t.targetX = track.left + 10 + i * (this.tileW + this.tileGap);
    });

    active.forEach((t, i) => {
      const fromRight = active.length - 1 - i;
      t.targetX = track.right - 10 - this.tileW - fromRight * (this.tileW + this.tileGap);
    });
  }

  update(dt, { tideForce = 0 } = {}) {
    const snapSpeed = Math.min(1, dt * 14);
    for (const track of this.tracks) {
      for (const tile of track.tiles) {
        if (tile === this.draggedTile) continue;

        if (tideForce !== 0) {
          tile.vx += tideForce * dt;
        }

        if (Math.abs(tile.vx) > 4) {
          this.moveTileWithCollisions(track, tile, tile.x + tile.vx * dt);
          const inDryingZone =
            this.dryingZones && tile.x + this.tileW / 2 > track.left + 140 && tile.x < track.dividerX;
          const decay = inDryingZone ? 0.015 : 0.08;
          tile.vx *= Math.pow(decay, dt);
          const center = tile.x + this.tileW / 2;
          tile.active = center >= track.dividerX;
          this.repositionTrack(track);
        } else {
          tile.vx = 0;
          tile.x += (tile.targetX - tile.x) * snapSpeed;
        }
      }
    }
  }

  render(ctx) {
    const { x, y, w, h } = this.bounds;
    ctx.save();

    // Outer wooden/plaster frame
    ctx.fillStyle = 'rgba(43, 33, 24, 0.25)';
    drawRoundedRect(ctx, x + 4, y + 8, w, h, 18);
    ctx.fill();

    ctx.fillStyle = '#e7d7bc';
    drawRoundedRect(ctx, x + 10, y + 10, w - 20, h - 20, 12);
    ctx.fill();

    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 14;
    drawRoundedRect(ctx, x + 7, y + 7, w - 14, h - 14, 16);
    ctx.stroke();

    // Horizontal tracks & tiles
    for (const track of this.tracks) {
      // Row label
      ctx.fillStyle = PALETTE.ink;
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(track.label, track.left - 14, track.cy);

      // Track groove
      ctx.fillStyle = '#cbb796';
      drawRoundedRect(ctx, track.left, track.cy - 6, track.right - track.left, 12, 6);
      ctx.fill();

      // Drying plaster zone
      if (this.dryingZones) {
        ctx.fillStyle = 'rgba(212, 154, 58, 0.25)';
        drawRoundedRect(ctx, track.left + 140, track.cy - 22, track.dividerX - (track.left + 140), 44, 6);
        ctx.fill();
      }

      // Reckoning divider
      ctx.strokeStyle = PALETTE.terracotta;
      ctx.lineWidth = 3;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(track.dividerX, track.cy - 26);
      ctx.lineTo(track.dividerX, track.cy + 26);
      ctx.stroke();
      ctx.setLineDash([]);

      // Restricted brass peg on middle track
      if (this.restrictedPeg && track.row === Math.floor(this.rows / 2)) {
        const pegX = track.left + 120;
        ctx.fillStyle = PALETTE.gold;
        ctx.beginPath();
        ctx.arc(pegX, track.cy - 22, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PALETTE.woodDark;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Numbered mosaic tiles
      for (const tile of track.tiles) {
        const ty = track.cy - this.tileH / 2;
        const isFive = tile.value === 5;
        ctx.fillStyle = tile.active
          ? isFive
            ? PALETTE.lapis
            : PALETTE.terracotta
          : isFive
            ? '#647d94'
            : '#c48f6e';

        drawRoundedRect(ctx, tile.x, ty, this.tileW, this.tileH, 8);
        ctx.fill();

        ctx.strokeStyle = PALETTE.woodDark;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#fff8ec';
        ctx.font = 'bold 18px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(tile.value), tile.x + this.tileW / 2, track.cy + 1);
      }
    }

    ctx.restore();
  }
}
