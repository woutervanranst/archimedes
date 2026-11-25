/* =========================================================
   Archimedes' Botenlab — Animated Pazu Balance Scale &
   Displaced-Water Liter Meter (HiDPI Canvas)
   ========================================================= */
(function (global) {
  'use strict';

  const I18n = global.ArchimedesI18n;
  const INK = '#4A3528';

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  class ArchimedesBalance {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 420;
      this.height = 248;

      // Smooth animation state
      this.beamAngle = 0;      // radians (negative = left heavy / sunk)
      this.beamVel = 0;
      this.shownDisplacedL = 2;
      this.pulsePhase = 0;

      this.resize();
      if (typeof ResizeObserver !== 'undefined') {
        this._ro = new ResizeObserver(() => this.resize());
        this._ro.observe(canvas.parentElement || canvas);
      }
      global.addEventListener('resize', () => this.resize());
    }

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(225, Math.floor(rect.height || 245));
      const dpr = Math.min(global.devicePixelRatio || 1, 2);

      this.width = w;
      this.height = h;
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    kickBounce(amount = -0.18) {
      this.beamVel += amount;
    }

    step(dt, evalData) {
      const clampedDt = Math.min(dt, 0.05);
      this.pulsePhase += clampedDt * 3.4;

      // Target beam angle: level when floating, heavy-left when sunk
      const targetAngle = evalData.isSunk
        ? -Math.min(0.28, 0.14 + (evalData.overloadKg / (evalData.maxBuoyancyKg + 4)) * 0.25)
        : 0;

      const force = (targetAngle - this.beamAngle) * 58;
      this.beamVel = (this.beamVel + force * clampedDt) * Math.exp(-6.2 * clampedDt);
      this.beamAngle += this.beamVel * clampedDt;

      // Smooth displayed liters
      this.shownDisplacedL += (evalData.displacedL - this.shownDisplacedL) * Math.min(1, clampedDt * 9);
    }

    render(evalData) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const d = I18n.dict();
      const fmt = I18n.formatNum;

      ctx.clearRect(0, 0, w, h);

      // Soft warm card interior background
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#FFFDF7');
      bg.addColorStop(1, '#FFF4E2');
      roundRect(ctx, 2, 2, w - 4, h - 4, 20);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // ================= TOP SECTION: BALANCE SEESAW =================
      const cx = w / 2;
      const pivotY = 66;
      const baseY = 140;
      const armLen = Math.min(126, w * 0.31);

      // Draw stand & wooden triangle base
      ctx.save();
      ctx.fillStyle = '#E8B87D';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      // Vertical post
      roundRect(ctx, cx - 7, pivotY, 14, baseY - pivotY, 6);
      ctx.fill();
      ctx.stroke();

      // Base pedestal
      roundRect(ctx, cx - 44, baseY - 10, 88, 18, 9);
      ctx.fillStyle = '#F5C98E';
      ctx.fill();
      ctx.stroke();

      // Balance beam (rotates around pivot)
      ctx.save();
      ctx.translate(cx, pivotY);
      ctx.rotate(this.beamAngle);

      // Beam bar
      roundRect(ctx, -armLen - 10, -7, (armLen + 10) * 2, 14, 7);
      ctx.fillStyle = '#FFD93D';
      ctx.fill();
      ctx.stroke();

      // Gloss highlight on beam
      roundRect(ctx, -armLen, -4, armLen * 2, 4, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fill();

      // End knobs
      [-armLen, armLen].forEach((ex) => {
        ctx.beginPath();
        ctx.arc(ex, 0, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#FF9F43';
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();

      // Compute hanging pan anchor coordinates
      const cos = Math.cos(this.beamAngle);
      const sin = Math.sin(this.beamAngle);
      const leftX = cx - armLen * cos;
      const leftY = pivotY - armLen * sin;
      const rightX = cx + armLen * cos;
      const rightY = pivotY + armLen * sin;

      const panDrop = 40;
      const panW = Math.min(92, w * 0.25);

      // Helper to draw a cute hanging pan
      const drawPan = (anchorX, anchorY, colorTop, colorBot, mainText, subText, iconText) => {
        const py = anchorY + panDrop;
        // Strings
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(anchorX, anchorY + 5);
        ctx.lineTo(anchorX - panW * 0.38, py);
        ctx.moveTo(anchorX, anchorY + 5);
        ctx.lineTo(anchorX + panW * 0.38, py);
        ctx.stroke();

        // Weight badge sitting ON the pan
        const boxW = panW * 0.88;
        const boxH = 34;
        const grad = ctx.createLinearGradient(0, py - boxH, 0, py);
        grad.addColorStop(0, colorTop);
        grad.addColorStop(1, colorBot);
        roundRect(ctx, anchorX - boxW / 2, py - boxH + 1, boxW, boxH, 11);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = INK;
        ctx.stroke();

        // Gloss on badge
        roundRect(ctx, anchorX - boxW / 2 + 6, py - boxH + 4, boxW - 12, 8, 4);
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.fill();

        // Main kg text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 14px Fredoka, Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = 'rgba(74,53,40,0.55)';
        ctx.lineWidth = 3;
        ctx.strokeText(`${iconText} ${mainText}`, anchorX, py - boxH / 2 + 1);
        ctx.fillText(`${iconText} ${mainText}`, anchorX, py - boxH / 2 + 1);

        // Curved bowl/pan plate
        ctx.beginPath();
        ctx.moveTo(anchorX - panW / 2, py);
        ctx.quadraticCurveTo(anchorX, py + 15, anchorX + panW / 2, py);
        ctx.closePath();
        ctx.fillStyle = '#FFF5E1';
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = INK;
        ctx.stroke();

        // Label below pan
        ctx.fillStyle = INK;
        ctx.font = '700 11.5px Fredoka, Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(subText, anchorX, py + 11);
      };

      drawPan(
        leftX,
        leftY,
        '#FF8585',
        '#FF5A5F',
        `${fmt(evalData.totalWeightKg)} kg`,
        d.balanceDownLabel,
        '⬇'
      );

      drawPan(
        rightX,
        rightY,
        evalData.liquid.topColor,
        evalData.liquid.midColor,
        `${fmt(evalData.buoyancyKg)} kg`,
        d.balanceUpLabel,
        '⬆'
      );

      // Center pivot medallion (shows = or >!)
      ctx.beginPath();
      ctx.arc(cx, pivotY, 17, 0, Math.PI * 2);
      ctx.fillStyle = evalData.isSunk ? '#FF6B6B' : evalData.isExactLimit ? '#FFD93D' : '#4CD3A9';
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.fillStyle = evalData.isExactLimit ? INK : '#FFFFFF';
      ctx.font = '700 18px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(evalData.isSunk ? '>' : '=', cx, pivotY + 1);

      // Status pill centered at very top
      const statusText = evalData.isSunk
        ? d.balanceStateSunk
        : evalData.isExactLimit
          ? d.balanceStateEdge
          : d.balanceStateFloat;
      const pillBg = evalData.isSunk ? '#FFE5E5' : evalData.isExactLimit ? '#FFF6CC' : '#E3FBF3';
      const pillBorder = evalData.isSunk ? '#E04848' : evalData.isExactLimit ? '#E67E22' : '#2BB68A';

      ctx.font = '700 12.5px Fredoka, Nunito, sans-serif';
      const tw = ctx.measureText(statusText).width;
      const pw = Math.min(w - 28, tw + 26);
      roundRect(ctx, cx - pw / 2, 11, pw, 26, 13);
      ctx.fillStyle = pillBg;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = pillBorder;
      ctx.stroke();

      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(statusText, cx, 24.5);

      ctx.restore();

      // ================= BOTTOM SECTION: 1-LITER WATER BLOCKS METER =================
      const meterY = 166;
      const padX = 16;
      const barW = w - padX * 2;
      const barH = 34;

      // Meter header
      ctx.fillStyle = INK;
      ctx.font = '700 12px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(d.meterTitle, padX, meterY - 5);

      ctx.fillStyle = evalData.isSunk ? '#E04848' : '#1864AB';
      ctx.textAlign = 'right';
      ctx.fillText(d.meterMaxTag(evalData.maxVolumeL), w - padX, meterY - 5);

      // Meter outer trough
      roundRect(ctx, padX, meterY, barW, barH, 11);
      ctx.fillStyle = '#F6EDE0';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = INK;
      ctx.stroke();

      // Draw individual 1-liter blocks inside the trough
      const maxL = evalData.maxVolumeL;
      const innerPad = 4;
      const gap = maxL > 14 ? 2.5 : 4;
      const cellW = (barW - innerPad * 2 - gap * (maxL - 1)) / maxL;
      const cellH = barH - innerPad * 2;

      const fillL = Math.max(0, Math.min(maxL, this.shownDisplacedL));

      for (let i = 0; i < maxL; i++) {
        const bx = padX + innerPad + i * (cellW + gap);
        const by = meterY + innerPad;
        const frac = Math.max(0, Math.min(1, fillL - i));

        // Empty cell slot
        roundRect(ctx, bx, by, cellW, cellH, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = 'rgba(74,53,40,0.22)';
        ctx.stroke();

        if (frac > 0.01) {
          ctx.save();
          roundRect(ctx, bx, by, cellW, cellH, 5);
          ctx.clip();

          const fillHeight = cellH * frac;
          const cellGrad = ctx.createLinearGradient(0, by + cellH - fillHeight, 0, by + cellH);
          if (evalData.isSunk) {
            const pulse = 0.5 + 0.5 * Math.sin(this.pulsePhase);
            cellGrad.addColorStop(0, pulse > 0.5 ? '#FF8787' : '#FF6B6B');
            cellGrad.addColorStop(1, '#E04848');
          } else {
            cellGrad.addColorStop(0, evalData.liquid.topColor);
            cellGrad.addColorStop(1, evalData.liquid.midColor);
          }

          ctx.fillStyle = cellGrad;
          ctx.fillRect(bx, by + cellH - fillHeight, cellW, fillHeight);

          // Gloss top highlight
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.fillRect(bx + 1.5, by + cellH - fillHeight + 1.5, cellW - 3, 3.5);
          ctx.restore();

          roundRect(ctx, bx, by, cellW, cellH, 5);
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = INK;
          ctx.stroke();
        }
      }

      // Summary line beneath meter
      ctx.fillStyle = '#6A5143';
      ctx.font = '700 11.2px Nunito, Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const summary = d.meterSub(
        evalData.displacedL,
        evalData.maxVolumeL,
        evalData.densityKgPerL,
        evalData.buoyancyKg
      );
      ctx.fillText(summary, cx, meterY + barH + 8, w - 20);
    }
  }

  global.ArchimedesBalance = ArchimedesBalance;
})(window);
