import { Button, PALETTE, drawRoundedRect } from '../engine/UI.js';

export class MenuState {
  constructor(game) {
    this.game = game;
    this.buttons = [];
    this.elapsed = 0;
    this.showExitNotice = false;
    this.motes = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 197) % 1200) + 40,
      y: ((i * 131) % 660) + 30,
      r: 1.5 + (i % 3) * 0.9,
      speed: 10 + (i % 5) * 4,
      phase: i * 0.7,
    }));
  }

  enter() {
    this.showExitNotice = false;
    const cx = this.game.virtualWidth / 2;
    const btnW = 280;
    const btnH = 48;
    const startY = 272;
    const gap = 14;

    this.buttons = [
      new Button({
        x: cx - btnW / 2,
        y: startY,
        w: btnW,
        h: btnH,
        label: 'Play',
        variant: 'primary',
        onClick: () => {
          this.game.audio.playBeadClack(1.1);
          this.game.changeState('play', { levelId: this.game.progress.unlockedLevel });
        },
      }),
      new Button({
        x: cx - btnW / 2,
        y: startY + (btnH + gap) * 1,
        w: btnW,
        h: btnH,
        label: 'Level Selection',
        variant: 'secondary',
        onClick: () => {
          this.game.audio.playBeadClack(1.0);
          this.game.changeState('levelSelect');
        },
      }),
      new Button({
        x: cx - btnW / 2,
        y: startY + (btnH + gap) * 2,
        w: btnW,
        h: btnH,
        label: 'Instructions',
        variant: 'ghost',
        onClick: () => {
          this.game.audio.playBeadClack(0.95);
          this.game.changeState('instructions');
        },
      }),
      new Button({
        x: cx - btnW / 2,
        y: startY + (btnH + gap) * 3,
        w: btnW,
        h: btnH,
        label: 'Settings',
        variant: 'ghost',
        onClick: () => {
          this.game.audio.playBeadClack(0.95);
          this.game.changeState('settings');
        },
      }),
      new Button({
        x: cx - btnW / 2,
        y: startY + (btnH + gap) * 4,
        w: btnW,
        h: btnH,
        label: 'Exit',
        variant: 'ghost',
        onClick: () => {
          this.game.audio.playBeadClack(0.8);
          this.showExitNotice = true;
        },
      }),
    ];
  }

  exit() {}

  update(dt) {
    this.elapsed += dt;
    for (const m of this.motes) {
      m.y -= m.speed * dt;
      m.x += Math.sin(this.elapsed + m.phase) * 6 * dt;
      if (m.y < 20) {
        m.y = this.game.virtualHeight - 20;
      }
    }
  }

  handleInput(event) {
    if (this.showExitNotice) {
      if (event.type === 'pointerdown' || event.type === 'keydown') {
        this.showExitNotice = false;
      }
      return;
    }

    for (const btn of this.buttons) {
      if (btn.handleInput(event)) return;
    }
    if (event.type === 'keydown' && event.key === 'Enter') {
      this.game.changeState('play', { levelId: this.game.progress.unlockedLevel });
    }
  }

  drawAnimatedDome(ctx, w, h) {
    // Warm fresco sky/plaster base
    const sky = ctx.createRadialGradient(w / 2, 120, 40, w / 2, 340, 760);
    sky.addColorStop(0, '#fff4dc');
    sky.addColorStop(0.45, PALETTE.plaster);
    sky.addColorStop(1, '#d3bc96');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    const domeCx = w / 2;
    const domeCy = 115;

    // Animated oculus sunbeams
    ctx.translate(domeCx, domeCy);
    ctx.rotate(Math.sin(this.elapsed * 0.25) * 0.04);
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2 + this.elapsed * 0.03;
      const alpha = 0.04 + 0.025 * Math.sin(this.elapsed * 1.4 + i);
      ctx.fillStyle = `rgba(224, 179, 84, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 760, angle - 0.08, angle + 0.08);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Concentric dome rings & ribs
    ctx.save();
    ctx.strokeStyle = 'rgba(184, 83, 53, 0.22)';
    for (let r = 140; r <= 620; r += 120) {
      ctx.lineWidth = r === 140 ? 4 : 2;
      ctx.beginPath();
      ctx.arc(domeCx, domeCy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Dome ribs radiating from oculus
    ctx.strokeStyle = 'rgba(91, 58, 36, 0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(domeCx + Math.cos(a) * 56, domeCy + Math.sin(a) * 56);
      ctx.lineTo(domeCx + Math.cos(a) * 680, domeCy + Math.sin(a) * 680);
      ctx.stroke();
    }

    // Central Oculus
    ctx.fillStyle = '#fff9eb';
    ctx.beginPath();
    ctx.arc(domeCx, domeCy, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Classical side pilasters
    ctx.fillStyle = 'rgba(212, 190, 154, 0.7)';
    ctx.fillRect(46, 40, 44, h - 80);
    ctx.fillRect(w - 90, 40, 44, h - 80);
    ctx.strokeStyle = 'rgba(91, 58, 36, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 40, 44, h - 80);
    ctx.strokeRect(w - 90, 40, 44, h - 80);

    // Floating golden dust motes
    for (const m of this.motes) {
      const a = 0.25 + 0.2 * Math.sin(this.elapsed * 2 + m.phase);
      ctx.fillStyle = `rgba(224, 179, 84, ${a})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  render(ctx) {
    const { virtualWidth: w, virtualHeight: h } = this.game;
    this.drawAnimatedDome(ctx, w, h);

    // Title banner
    ctx.save();
    ctx.fillStyle = 'rgba(255, 248, 236, 0.88)';
    drawRoundedRect(ctx, w / 2 - 330, 118, 660, 126, 20);
    ctx.fill();
    ctx.strokeStyle = PALETTE.wood;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = PALETTE.terracottaDark;
    ctx.font = 'bold 58px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FRESCO ABACUS', w / 2, 168);

    ctx.fillStyle = PALETTE.lapis;
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText('Renaissance Arithmetic & Proportion', w / 2, 214);
    ctx.restore();

    for (const btn of this.buttons) {
      btn.render(ctx);
    }

    if (this.showExitNotice) {
      ctx.save();
      ctx.fillStyle = 'rgba(43, 33, 24, 0.6)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = PALETTE.plaster;
      drawRoundedRect(ctx, w / 2 - 240, h / 2 - 90, 480, 180, 18);
      ctx.fill();
      ctx.strokeStyle = PALETTE.wood;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.fillStyle = PALETTE.ink;
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Thank you for playing!', w / 2, h / 2 - 24);
      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = '18px Georgia, serif';
      ctx.fillText('You may close this browser tab anytime.', w / 2, h / 2 + 18);
      ctx.fillText('(Click anywhere to return)', w / 2, h / 2 + 52);
      ctx.restore();
    }
  }
}
