import { PALETTE, drawRoundedRect } from '../engine/UI.js';

/**
 * Professional Renaissance-styled HUD displaying level, puzzle progress,
 * target/actual sums, remaining time, plaster drying %, tide direction,
 * and available hints.
 */
export class GameHUD {
  formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  render(ctx, width, height, data) {
    const {
      levelId,
      levelTitle,
      puzzleIndex,
      totalPuzzles,
      targetSum,
      actualSum,
      remainingTime,
      dryingPercent,
      tideRising,
      hintsLeft,
      isSolved,
    } = data;

    ctx.save();

    // Top HUD bar
    ctx.fillStyle = 'rgba(255, 248, 236, 0.92)';
    drawRoundedRect(ctx, 185, 18, width - 500, 74, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Level & Puzzle Progress
    ctx.fillStyle = PALETTE.terracottaDark;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Lv.${levelId}: ${levelTitle}`, 205, 42);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = '14px Georgia, serif';
    ctx.fillText(`Puzzle ${puzzleIndex + 1} / ${totalPuzzles}`, 205, 68);

    // Remaining Time
    const timeUrgent = remainingTime <= 20;
    ctx.fillStyle = timeUrgent ? PALETTE.terracottaDark : PALETTE.ink;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`⏱ ${this.formatTime(remainingTime)}`, width * 0.52, 42);

    // Plaster Drying %
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = '14px Georgia, serif';
    ctx.fillText(`Plaster Drying: ${Math.min(100, Math.round(dryingPercent))}%`, width * 0.52, 68);

    // Tide Direction & Hints
    ctx.fillStyle = PALETTE.lapis;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(tideRising ? '🌊 Tide: Rising ↗' : '🌊 Tide: Ebbing ↘', width - 335, 42);

    ctx.fillStyle = hintsLeft > 0 ? PALETTE.olive : PALETTE.inkMuted;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`💡 Hints: ${hintsLeft}`, width - 335, 68);

    // Target & Actual Sum Banner
    const bannerW = 540;
    const bannerH = 54;
    const bannerX = width / 2 - bannerW / 2;
    const bannerY = 104;

    ctx.fillStyle = isSolved ? '#dce8cf' : '#fff8ec';
    drawRoundedRect(ctx, bannerX, bannerY, bannerW, bannerH, 12);
    ctx.fill();
    ctx.strokeStyle = isSolved ? PALETTE.olive : PALETTE.terracotta;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = isSolved ? PALETTE.olive : PALETTE.terracottaDark;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      isSolved
        ? `✓ Balanced! Target ${targetSum} Matched`
        : `Target Sum: ${targetSum}   |   Actual Sum: ${actualSum}`,
      width / 2,
      bannerY + bannerH / 2 + 1
    );

    ctx.restore();
  }
}
