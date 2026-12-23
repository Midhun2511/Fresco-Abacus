import { PALETTE, drawRoundedRect } from '../engine/UI.js';

/**
 * Automatic column-sum calculation engine that evaluates each track's
 * active tiles against the target number and identifies balanced vs.
 * unbalanced columns.
 */
export class CalculationEngine {
  evaluate(abacus, target) {
    const columns = abacus.tracks.map((track, idx) => {
      const currentDigit = track.tiles.reduce(
        (sum, tile) => (tile.active ? sum + tile.value : sum),
        0
      );
      const targetDigit = Math.floor(target / track.power) % 10;

      let status = 'balanced';
      if (currentDigit > targetDigit) status = 'over';
      else if (currentDigit < targetDigit) status = 'under';

      return {
        row: idx,
        label: track.label,
        cy: track.cy,
        currentDigit,
        targetDigit,
        status,
      };
    });

    const currentTotal = abacus.getTotalValue();
    const isAllBalanced = currentTotal === target && columns.every((c) => c.status === 'balanced');

    return {
      columns,
      currentTotal,
      targetTotal: target,
      isAllBalanced,
    };
  }

  renderColumnBadges(ctx, abacus, evaluation) {
    const badgeX = abacus.bounds.x + abacus.bounds.w + 18;
    const badgeW = 92;
    const badgeH = 36;

    ctx.save();
    for (const col of evaluation.columns) {
      const by = col.cy - badgeH / 2;
      let bg = '#dce8cf';
      let border = PALETTE.olive;
      let textColor = PALETTE.olive;
      let symbol = '✓';

      if (col.status === 'over') {
        bg = '#f5d6ce';
        border = PALETTE.terracotta;
        textColor = PALETTE.terracottaDark;
        symbol = '▲';
      } else if (col.status === 'under') {
        bg = '#f7e9cb';
        border = PALETTE.ochre;
        textColor = '#8a5d14';
        symbol = '▼';
      }

      ctx.fillStyle = bg;
      drawRoundedRect(ctx, badgeX, by, badgeW, badgeH, 8);
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = textColor;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${symbol} ${col.currentDigit} / ${col.targetDigit}`, badgeX + badgeW / 2, col.cy + 1);
    }
    ctx.restore();
  }
}
