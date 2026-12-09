/**
 * Modular 60fps SVG & HTML5 Canvas experiment engines.
 * Strictly minimalist thin-stroke (1.5px) geometric line art.
 * Each engine exposes { setStep(stepIndex), destroy() } and cleanly supports
 * forward and backward step transitions.
 */
(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const COLORS = {
    ink: '#151514',
    muted: '#6E6D68',
    hairline: '#E6E4DF',
    surface: '#FFFFFF',
    placeholder: '#F0EFEA',
    cobalt: '#1D4ED8',
    cobaltSoft: 'rgba(29, 78, 216, 0.12)',
    terracotta: '#C2410C',
    terracottaSoft: 'rgba(194, 65, 12, 0.12)'
  };

  function el(tag, attrs = {}, text = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (text !== null) node.textContent = text;
    return node;
  }

  function easeEditorial(t) {
    return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  }

  function setupHiDPICanvas(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  /* ========================================================================
     Slide 2: What is a Paradox? (Three-node hairline chain)
     ======================================================================== */
  function createParadoxDefEngine(container) {
    const svg = el('svg', { viewBox: '0 0 920 190', role: 'img', 'aria-label': 'Premise to Logic to Impossible Conclusion' });

    const defs = el('defs');
    const marker = el('marker', {
      id: 'arrow-ink',
      viewBox: '0 0 10 10',
      refX: '8',
      refY: '5',
      markerWidth: '6',
      markerHeight: '6',
      orient: 'auto-start-reverse'
    });
    marker.appendChild(el('path', { d: 'M 1 1 L 9 5 L 1 9', fill: 'none', stroke: COLORS.ink, 'stroke-width': '1.5' }));
    defs.appendChild(marker);

    const markerTerra = el('marker', {
      id: 'arrow-terra',
      viewBox: '0 0 10 10',
      refX: '8',
      refY: '5',
      markerWidth: '6',
      markerHeight: '6',
      orient: 'auto-start-reverse'
    });
    markerTerra.appendChild(el('path', { d: 'M 1 1 L 9 5 L 1 9', fill: 'none', stroke: COLORS.terracotta, 'stroke-width': '1.5' }));
    defs.appendChild(markerTerra);
    svg.appendChild(defs);

    function makeNode(x, label, sub, strokeColor, fillColor) {
      const g = el('g', { style: 'transition: opacity 420ms cubic-bezier(0.22,1,0.36,1), transform 420ms cubic-bezier(0.22,1,0.36,1);' });
      g.appendChild(el('rect', {
        x, y: 42, width: 220, height: 96, rx: 10,
        fill: fillColor, stroke: strokeColor, 'stroke-width': '1.5'
      }));
      g.appendChild(el('text', {
        x: x + 110, y: 84, 'text-anchor': 'middle',
        fill: COLORS.muted, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11', 'letter-spacing': '1.5'
      }, sub));
      g.appendChild(el('text', {
        x: x + 110, y: 112, 'text-anchor': 'middle',
        fill: strokeColor === COLORS.terracotta ? COLORS.terracotta : COLORS.ink,
        'font-family': 'Instrument Serif, Georgia, serif', 'font-size': '26'
      }, label));
      return g;
    }

    const node1 = makeNode(20, 'Valid Premise', '01 · START', COLORS.ink, COLORS.surface);
    const node2 = makeNode(350, 'Sound Logic', '02 · DEDUCTION', COLORS.cobalt, COLORS.surface);
    const node3 = makeNode(680, 'Impossible Result', '03 · CONTRADICTION', COLORS.terracotta, COLORS.terracottaSoft);

    const arrow1 = el('line', {
      x1: 248, y1: 90, x2: 342, y2: 90,
      stroke: COLORS.ink, 'stroke-width': '1.5', 'marker-end': 'url(#arrow-ink)',
      'stroke-dasharray': '100', 'stroke-dashoffset': '100',
      style: 'transition: stroke-dashoffset 450ms cubic-bezier(0.22,1,0.36,1), opacity 300ms ease;'
    });
    const arrow2 = el('line', {
      x1: 578, y1: 90, x2: 672, y2: 90,
      stroke: COLORS.terracotta, 'stroke-width': '1.5', 'marker-end': 'url(#arrow-terra)',
      'stroke-dasharray': '100', 'stroke-dashoffset': '100',
      style: 'transition: stroke-dashoffset 450ms cubic-bezier(0.22,1,0.36,1), opacity 300ms ease;'
    });

    svg.append(node1, arrow1, node2, arrow2, node3);
    container.appendChild(svg);

    return {
      setStep(step) {
        node1.style.opacity = step >= 0 ? '1' : '0';
        node1.style.transform = step >= 0 ? 'translateY(0)' : 'translateY(8px)';

        arrow1.style.opacity = step >= 1 ? '1' : '0';
        arrow1.setAttribute('stroke-dashoffset', step >= 1 ? '0' : '100');
        node2.style.opacity = step >= 1 ? '1' : '0';
        node2.style.transform = step >= 1 ? 'translateY(0)' : 'translateY(8px)';

        arrow2.style.opacity = step >= 2 ? '1' : '0';
        arrow2.setAttribute('stroke-dashoffset', step >= 2 ? '0' : '100');
        node3.style.opacity = step >= 2 ? '1' : '0';
        node3.style.transform = step >= 2 ? 'translateY(0)' : 'translateY(8px)';
      },
      destroy() {}
    };
  }

  /* ========================================================================
     Slide 4: Zeno's Dichotomy Paradox (Horizontal Axis SVG)
     ======================================================================== */
  function createZenoAxisEngine(container) {
    const svg = el('svg', { viewBox: '0 0 640 220', role: 'img', 'aria-label': 'Zeno dichotomy axis from 0 to 1' });
    const startX = 64;
    const endX = 576;
    const axisY = 112;
    const span = endX - startX;

    // Axis line
    const axisLine = el('line', {
      x1: startX, y1: axisY, x2: endX, y2: axisY,
      stroke: COLORS.ink, 'stroke-width': '1.5',
      'stroke-dasharray': String(span), 'stroke-dashoffset': String(span),
      style: 'transition: stroke-dashoffset 520ms cubic-bezier(0.22,1,0.36,1);'
    });

    // Endpoint ticks & labels
    const leftTick = el('line', { x1: startX, y1: axisY - 12, x2: startX, y2: axisY + 12, stroke: COLORS.ink, 'stroke-width': '1.5' });
    const rightTick = el('line', { x1: endX, y1: axisY - 12, x2: endX, y2: axisY + 12, stroke: COLORS.ink, 'stroke-width': '1.5' });

    const leftLabel = el('text', {
      x: startX, y: axisY + 34, 'text-anchor': 'middle',
      fill: COLORS.ink, 'font-family': 'JetBrains Mono, monospace', 'font-size': '12'
    }, 'House (0)');
    const rightLabel = el('text', {
      x: endX, y: axisY + 34, 'text-anchor': 'middle',
      fill: COLORS.ink, 'font-family': 'JetBrains Mono, monospace', 'font-size': '12'
    }, 'Park (1 Mile)');

    // Subdivision ticks (1/2, 3/4, 7/8, 15/16, 31/32)
    const fractions = [
      { frac: 0.5, label: '1/2 hr', dx: 0 },
      { frac: 0.75, label: '+1/4', dx: 0 },
      { frac: 0.875, label: '+1/8', dx: 0 },
      { frac: 0.9375, label: '+1/16', dx: 0 },
      { frac: 0.96875, label: '', dx: 0 }
    ];

    const subGroup = el('g');
    const tickEls = fractions.map((item, idx) => {
      const tx = startX + span * item.frac;
      const g = el('g', { style: 'opacity: 0; transition: opacity 260ms ease;' });
      g.appendChild(el('line', {
        x1: tx, y1: axisY - (idx === 0 ? 14 : 9), x2: tx, y2: axisY + (idx === 0 ? 14 : 9),
        stroke: COLORS.cobalt, 'stroke-width': '1.5'
      }));
      if (item.label) {
        g.appendChild(el('text', {
          x: tx, y: idx % 2 === 0 ? axisY - 22 : axisY + 30,
          'text-anchor': 'middle',
          fill: COLORS.cobalt, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11'
        }, item.label));
      }
      subGroup.appendChild(g);
      return g;
    });

    // Traveler dot
    const dot = el('circle', {
      cx: startX, cy: axisY, r: '6.5',
      fill: COLORS.ink, stroke: COLORS.surface, 'stroke-width': '2'
    });

    // Step 4 Question banner
    const eqGroup = el('g', { style: 'opacity: 0; transition: opacity 420ms cubic-bezier(0.22,1,0.36,1);' });
    eqGroup.appendChild(el('rect', {
      x: 110, y: 162, width: 420, height: 42, rx: 8,
      fill: COLORS.terracottaSoft, stroke: 'rgba(194, 65, 12, 0.35)', 'stroke-width': '1'
    }));
    eqGroup.appendChild(el('text', {
      x: 320, y: 188, 'text-anchor': 'middle',
      fill: COLORS.terracotta, 'font-family': 'JetBrains Mono, monospace', 'font-size': '14', 'font-weight': '500'
    }, '1/2 + 1/4 + 1/8 + … = ∞ ?'));

    svg.append(axisLine, leftTick, rightTick, leftLabel, rightLabel, subGroup, dot, eqGroup);
    container.appendChild(svg);

    let rafId = null;
    let currentX = startX;
    let seqTimers = [];

    function clearTimers() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      seqTimers.forEach(clearTimeout);
      seqTimers = [];
    }

    function animateDotTo(targetX, duration = 480) {
      if (rafId) cancelAnimationFrame(rafId);
      const fromX = currentX;
      const startTime = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - startTime) / duration);
        currentX = fromX + (targetX - fromX) * easeEditorial(t);
        dot.setAttribute('cx', currentX.toFixed(2));
        if (t < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          rafId = null;
        }
      }
      rafId = requestAnimationFrame(frame);
    }

    return {
      setStep(step) {
        clearTimers();
        axisLine.setAttribute('stroke-dashoffset', '0');

        if (step === 0) {
          tickEls.forEach((g) => (g.style.opacity = '0'));
          eqGroup.style.opacity = '0';
          animateDotTo(startX, 320);
        } else if (step === 1) {
          tickEls.forEach((g, idx) => (g.style.opacity = idx === 0 ? '1' : '0'));
          eqGroup.style.opacity = '0';
          animateDotTo(startX + span * 0.5, 500);
        } else if (step === 2) {
          eqGroup.style.opacity = '0';
          tickEls[0].style.opacity = '1';
          for (let i = 1; i < tickEls.length; i++) {
            tickEls[i].style.opacity = '0';
          }
          const hops = [0.75, 0.875, 0.9375, 0.96875];
          hops.forEach((f, idx) => {
            const tId = setTimeout(() => {
              tickEls[idx + 1].style.opacity = '1';
              animateDotTo(startX + span * f, 300 - idx * 35);
            }, idx * 340);
            seqTimers.push(tId);
          });
        } else if (step >= 3) {
          tickEls.forEach((g) => (g.style.opacity = '1'));
          animateDotTo(startX + span * 0.96875, 220);
          eqGroup.style.opacity = '1';
        }
      },
      destroy: clearTimers
    };
  }

  /* ========================================================================
     Slide 5: Zeno's Resolution: The 1x1 Unit Square SVG
     ======================================================================== */
  function createUnitSquareEngine(container) {
    const svg = el('svg', { viewBox: '0 0 320 320', role: 'img', 'aria-label': '1 by 1 unit square geometric convergence' });
    const size = 280;
    const ox = 20;
    const oy = 20;

    // Outer 1x1 border
    const outer = el('rect', {
      x: ox, y: oy, width: size, height: size,
      fill: COLORS.surface, stroke: COLORS.ink, 'stroke-width': '1.5'
    });
    svg.appendChild(outer);

    // Slice definitions (alternating vertical / horizontal inside remaining corner)
    const slice1 = el('rect', {
      x: ox, y: oy, width: size / 2, height: size,
      fill: COLORS.cobaltSoft, stroke: COLORS.cobalt, 'stroke-width': '1.25',
      style: 'opacity: 0; transition: opacity 420ms cubic-bezier(0.22,1,0.36,1);'
    });
    const label1 = el('text', {
      x: ox + size * 0.25, y: oy + size * 0.52, 'text-anchor': 'middle',
      fill: COLORS.cobalt, 'font-family': 'JetBrains Mono, monospace', 'font-size': '18', 'font-weight': '500',
      style: 'opacity: 0; transition: opacity 420ms ease;'
    }, '1/2');

    const slice2 = el('rect', {
      x: ox + size / 2, y: oy, width: size / 2, height: size / 2,
      fill: COLORS.terracottaSoft, stroke: COLORS.terracotta, 'stroke-width': '1.25',
      style: 'opacity: 0; transition: opacity 420ms cubic-bezier(0.22,1,0.36,1);'
    });
    const label2 = el('text', {
      x: ox + size * 0.75, y: oy + size * 0.27, 'text-anchor': 'middle',
      fill: COLORS.terracotta, 'font-family': 'JetBrains Mono, monospace', 'font-size': '16', 'font-weight': '500',
      style: 'opacity: 0; transition: opacity 420ms ease;'
    }, '1/4');

    // Cascade slices: 1/8, 1/16, 1/32, 1/64, 1/128
    const cascadeSpecs = [
      { x: ox + size / 2, y: oy + size / 2, w: size / 4, h: size / 2, label: '1/8', fs: 13, fill: COLORS.cobaltSoft, stroke: COLORS.cobalt },
      { x: ox + size * 0.75, y: oy + size / 2, w: size / 4, h: size / 4, label: '1/16', fs: 11, fill: COLORS.terracottaSoft, stroke: COLORS.terracotta },
      { x: ox + size * 0.75, y: oy + size * 0.75, w: size / 8, h: size / 4, label: '1/32', fs: 9, fill: COLORS.cobaltSoft, stroke: COLORS.cobalt },
      { x: ox + size * 0.875, y: oy + size * 0.75, w: size / 8, h: size / 8, label: '', fs: 8, fill: COLORS.terracottaSoft, stroke: COLORS.terracotta },
      { x: ox + size * 0.875, y: oy + size * 0.875, w: size / 16, h: size / 8, label: '', fs: 8, fill: COLORS.cobaltSoft, stroke: COLORS.cobalt },
      { x: ox + size * 0.9375, y: oy + size * 0.875, w: size / 16, h: size / 16, label: '', fs: 8, fill: COLORS.terracottaSoft, stroke: COLORS.terracotta },
      { x: ox + size * 0.9375, y: oy + size * 0.9375, w: size / 16, h: size / 16, label: '', fs: 8, fill: COLORS.cobaltSoft, stroke: COLORS.cobalt }
    ];

    const cascadeEls = cascadeSpecs.map((s) => {
      const g = el('g', { style: 'opacity: 0; transition: opacity 280ms cubic-bezier(0.22,1,0.36,1);' });
      g.appendChild(el('rect', {
        x: s.x, y: s.y, width: s.w, height: s.h,
        fill: s.fill, stroke: s.stroke, 'stroke-width': '1'
      }));
      if (s.label) {
        g.appendChild(el('text', {
          x: s.x + s.w / 2, y: s.y + s.h / 2 + 4, 'text-anchor': 'middle',
          fill: s.stroke, 'font-family': 'JetBrains Mono, monospace', 'font-size': String(s.fs)
        }, s.label));
      }
      svg.appendChild(g);
      return g;
    });

    svg.append(slice1, label1, slice2, label2);
    // Keep outer border crisp on top
    svg.appendChild(el('rect', {
      x: ox, y: oy, width: size, height: size,
      fill: 'none', stroke: COLORS.ink, 'stroke-width': '1.5'
    }));

    container.appendChild(svg);

    let cascadeTimers = [];
    function clearTimers() {
      cascadeTimers.forEach(clearTimeout);
      cascadeTimers = [];
    }

    return {
      setStep(step) {
        clearTimers();
        const showHalf = step >= 1;
        const showQuarter = step >= 2;

        slice1.style.opacity = showHalf ? '1' : '0';
        label1.style.opacity = showHalf ? '1' : '0';
        slice2.style.opacity = showQuarter ? '1' : '0';
        label2.style.opacity = showQuarter ? '1' : '0';

        if (step < 3) {
          cascadeEls.forEach((g) => (g.style.opacity = '0'));
        } else if (step === 3) {
          cascadeEls.forEach((g, idx) => {
            g.style.opacity = '0';
            cascadeTimers.push(
              setTimeout(() => {
                g.style.opacity = '1';
              }, idx * 140)
            );
          });
        } else {
          cascadeEls.forEach((g) => (g.style.opacity = '1'));
        }
      },
      destroy: clearTimers
    };
  }

  /* ========================================================================
     Slide 6: The Potato Paradox (Proportional Bar SVG)
     ======================================================================== */
  function createPotatoBarEngine(container) {
    const svg = el('svg', { viewBox: '0 0 640 235', role: 'img', 'aria-label': 'Potato paradox proportional mass bar' });
    const barX = 40;
    const barY = 78;
    const fullW = 560;
    const barH = 54;
    const solidW = 12; // kept constant physical width across dry-out

    // Ghost reference outline of initial 100 kg
    svg.appendChild(el('rect', {
      x: barX, y: barY, width: fullW, height: barH, rx: 4,
      fill: 'none', stroke: COLORS.hairline, 'stroke-width': '1', 'stroke-dasharray': '4 4'
    }));

    const waterRect = el('rect', {
      x: barX, y: barY, width: fullW - solidW, height: barH, rx: 3,
      fill: COLORS.cobaltSoft, stroke: COLORS.cobalt, 'stroke-width': '1.5'
    });

    const solidRect = el('rect', {
      x: barX + fullW - solidW, y: barY, width: solidW, height: barH, rx: 2,
      fill: COLORS.terracottaSoft, stroke: COLORS.terracotta, 'stroke-width': '1.5'
    });

    const waterLabel = el('text', {
      x: barX + (fullW - solidW) / 2, y: barY + 32, 'text-anchor': 'middle',
      fill: COLORS.cobalt, 'font-family': 'JetBrains Mono, monospace', 'font-size': '13', 'font-weight': '500'
    }, '99% Water (99 kg)');

    const solidLeader = el('line', {
      x1: barX + fullW - solidW / 2, y1: barY - 2,
      x2: barX + fullW - solidW / 2, y2: barY - 24,
      stroke: COLORS.terracotta, 'stroke-width': '1.25'
    });

    const solidLabel = el('text', {
      x: barX + fullW, y: barY - 30, 'text-anchor': 'end',
      fill: COLORS.terracotta, 'font-family': 'JetBrains Mono, monospace', 'font-size': '12', 'font-weight': '500'
    }, '1% Solid (1 kg)');

    const totalLabel = el('text', {
      x: barX, y: barY - 30, 'text-anchor': 'start',
      fill: COLORS.ink, 'font-family': 'JetBrains Mono, monospace', 'font-size': '12'
    }, 'TOTAL MASS: 100 kg');

    // Evaporation wisps (minimal upward hairline waves)
    const evapGroup = el('g', { style: 'opacity: 0; transition: opacity 380ms ease;' });
    [130, 210, 290, 370].forEach((x) => {
      evapGroup.appendChild(el('path', {
        d: `M ${x} ${barY - 8} Q ${x - 6} ${barY - 22} ${x} ${barY - 36}`,
        fill: 'none', stroke: COLORS.cobalt, 'stroke-width': '1.25', 'stroke-dasharray': '3 3'
      }));
      evapGroup.appendChild(el('path', {
        d: `M ${x - 4} ${barY - 32} L ${x} ${barY - 39} L ${x + 4} ${barY - 32}`,
        fill: 'none', stroke: COLORS.cobalt, 'stroke-width': '1.25'
      }));
    });

    // Audience prompt (Step 2)
    const promptText = el('text', {
      x: 320, y: 176, 'text-anchor': 'middle',
      fill: COLORS.terracotta, 'font-family': 'Instrument Serif, Georgia, serif', 'font-size': '25', 'font-style': 'italic',
      style: 'opacity: 0; transition: opacity 360ms ease;'
    }, 'They dry from 99% to 98% water. New weight?');

    // Reveal box (Step 4)
    const revealGroup = el('g', { style: 'opacity: 0; transition: opacity 420ms cubic-bezier(0.22,1,0.36,1);' });
    revealGroup.appendChild(el('text', {
      x: 320, y: 184, 'text-anchor': 'middle',
      fill: COLORS.ink, 'font-family': 'Instrument Serif, Georgia, serif', 'font-size': '44'
    }, '50 kg'));
    revealGroup.appendChild(el('text', {
      x: 320, y: 214, 'text-anchor': 'middle',
      fill: COLORS.cobalt, 'font-family': 'JetBrains Mono, monospace', 'font-size': '13'
    }, '1 kg ÷ 0.02 = 50 kg  (49 kg water + 1 kg solid)'));

    svg.append(waterRect, solidRect, waterLabel, solidLeader, solidLabel, totalLabel, evapGroup, promptText, revealGroup);
    container.appendChild(svg);

    // 49 kg water width relative to 99 kg water width: 50% of total bar minus solid
    const dryTotalW = fullW * 0.5;
    const dryWaterW = dryTotalW - solidW;
    const fullWaterW = fullW - solidW;

    let currentWaterW = fullWaterW;
    let rafId = null;

    function animateBar(targetWaterW, isDry) {
      if (rafId) cancelAnimationFrame(rafId);
      const fromW = currentWaterW;
      const startTime = performance.now();
      const duration = 620;

      function frame(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = easeEditorial(t);
        currentWaterW = fromW + (targetWaterW - fromW) * eased;

        waterRect.setAttribute('width', currentWaterW.toFixed(1));
        solidRect.setAttribute('x', (barX + currentWaterW).toFixed(1));
        waterLabel.setAttribute('x', (barX + currentWaterW / 2).toFixed(1));

        const solidCenter = barX + currentWaterW + solidW / 2;
        solidLeader.setAttribute('x1', solidCenter.toFixed(1));
        solidLeader.setAttribute('x2', solidCenter.toFixed(1));
        solidLabel.setAttribute('x', (barX + currentWaterW + solidW).toFixed(1));
        solidLabel.setAttribute('text-anchor', isDry ? 'start' : 'end');

        if (t < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          rafId = null;
        }
      }
      rafId = requestAnimationFrame(frame);
    }

    return {
      setStep(step) {
        if (step <= 1) {
          animateBar(fullWaterW, false);
          waterLabel.textContent = '99% Water (99 kg)';
          solidLabel.textContent = '1% Solid (1 kg)';
          totalLabel.textContent = 'TOTAL MASS: 100 kg';
          evapGroup.style.opacity = '0';
          promptText.style.opacity = step === 1 ? '1' : '0';
          revealGroup.style.opacity = '0';
        } else if (step === 2) {
          animateBar(dryWaterW, true);
          waterLabel.textContent = '98% Water (49 kg)';
          solidLabel.textContent = '2% Solid (1 kg)';
          totalLabel.textContent = 'WATER EVAPORATED · SOLID UNCHANGED';
          evapGroup.style.opacity = '1';
          promptText.style.opacity = '0';
          revealGroup.style.opacity = '0';
        } else {
          animateBar(dryWaterW, true);
          waterLabel.textContent = '98% Water (49 kg)';
          solidLabel.textContent = '2% Solid (1 kg)';
          totalLabel.textContent = 'NEW TOTAL: 50 kg';
          evapGroup.style.opacity = '0.35';
          promptText.style.opacity = '0';
          revealGroup.style.opacity = '1';
        }
      },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  /* ========================================================================
     Slide 7: Einstein's Tea Leaf Paradox (HTML5 Canvas: Top-Down + Side View)
     ======================================================================== */
  function createTeaLeafEngine(container) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-label', 'Top-down and side cross-section fluid vortex simulation');
    container.appendChild(canvas);

    const W = 620;
    const H = 260;
    const ctx = setupHiDPICanvas(canvas, W, H);

    // 25 tea leaf particles in polar coordinates
    const particles = Array.from({ length: 25 }, (_, i) => ({
      angle: (i / 25) * Math.PI * 2 + (i % 3) * 0.2,
      baseR: 38 + ((i * 17) % 44),
      r: 38 + ((i * 17) % 44),
      speed: 0.022 + (i % 5) * 0.0025
    }));

    let currentStep = 0;
    let phase = 0;
    let rafId = null;

    function drawArrow(x1, y1, x2, y2, color, dashed = false) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.5;
      if (dashed) ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.setLineDash([]);
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const head = 6;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(ang - Math.PI / 6), y2 - head * Math.sin(ang - Math.PI / 6));
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(ang + Math.PI / 6), y2 - head * Math.sin(ang + Math.PI / 6));
      ctx.stroke();
      ctx.restore();
    }

    function render() {
      ctx.clearRect(0, 0, W, H);
      phase += 0.03;

      // LEFT: Top-Down Circular Plane
      const cx = 155;
      const cy = 128;
      const cupR = 92;

      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, cupR, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle center crosshairs
      ctx.strokeStyle = COLORS.hairline;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy);
      ctx.lineTo(cx + 8, cy);
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx, cy + 8);
      ctx.stroke();

      // Label above top-down
      ctx.fillStyle = COLORS.muted;
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TOP-DOWN VIEW', cx, 22);

      // Step 0: Expected outward centrifugal arrows
      if (currentStep === 0) {
        [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((a) => {
          const r1 = 56;
          const r2 = 84;
          drawArrow(
            cx + Math.cos(a) * r1,
            cy + Math.sin(a) * r1,
            cx + Math.cos(a) * r2,
            cy + Math.sin(a) * r2,
            COLORS.terracotta,
            true
          );
        });
        ctx.fillStyle = COLORS.terracotta;
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillText('Expected: Rim', cx, 244);
      }

      // Update & draw 25 dots
      particles.forEach((p, idx) => {
        const targetR = currentStep >= 3 ? 4 + (idx % 5) * 3.2 : p.baseR;
        p.r += (targetR - p.r) * 0.045;
        p.angle += currentStep >= 3 ? p.speed * 1.45 : p.speed;

        const px = cx + Math.cos(p.angle) * p.r;
        const py = cy + Math.sin(p.angle) * p.r;

        ctx.fillStyle = currentStep >= 3 ? COLORS.cobalt : COLORS.ink;
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();
      });

      if (currentStep >= 3) {
        ctx.fillStyle = COLORS.cobalt;
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillText('Reality: Center', cx, 244);
      }

      // RIGHT: Side Cross-Section (Step >= 1)
      if (currentStep >= 1) {
        const bx = 330;
        const by = 52;
        const bw = 240;
        const bh = 148;

        ctx.fillStyle = COLORS.muted;
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SIDE CROSS-SECTION', bx + bw / 2, 22);

        // Walls & water surface
        ctx.strokeStyle = COLORS.ink;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx, by + bh);
        ctx.lineTo(bx + bw, by + bh);
        ctx.lineTo(bx + bw, by);
        ctx.stroke();

        // Top fluid line
        ctx.strokeStyle = COLORS.cobalt;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(bx + 2, by + 16);
        ctx.lineTo(bx + bw - 2, by + 16);
        ctx.stroke();
        ctx.setLineDash([]);

        // Bottom friction highlight
        ctx.strokeStyle = COLORS.terracotta;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx + 2, by + bh);
        ctx.lineTo(bx + bw - 2, by + bh);
        ctx.stroke();

        ctx.fillStyle = COLORS.terracotta;
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillText('Bottom Friction Slows Flow', bx + bw / 2, by + bh + 24);

        // Step >= 2: Curved cobalt secondary currents
        if (currentStep >= 2) {
          const midX = bx + bw / 2;
          const topY = by + 32;
          const botY = by + bh - 14;

          ctx.save();
          ctx.strokeStyle = COLORS.cobalt;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([6, 5]);
          ctx.lineDashOffset = -phase * 14;

          // Left vortex loop (up center -> outward top left -> down left wall -> inward floor)
          ctx.beginPath();
          ctx.moveTo(midX - 10, botY);
          ctx.bezierCurveTo(midX - 10, topY, bx + 20, topY, bx + 20, (topY + botY) / 2);
          ctx.bezierCurveTo(bx + 20, botY, midX - 10, botY, midX - 10, botY);
          ctx.stroke();

          // Right vortex loop (up center -> outward top right -> down right wall -> inward floor)
          ctx.beginPath();
          ctx.moveTo(midX + 10, botY);
          ctx.bezierCurveTo(midX + 10, topY, bx + bw - 20, topY, bx + bw - 20, (topY + botY) / 2);
          ctx.bezierCurveTo(bx + bw - 20, botY, midX + 10, botY, midX + 10, botY);
          ctx.stroke();
          ctx.restore();

          // Crisp inward floor direction arrowheads
          drawArrow(bx + 54, botY, midX - 18, botY, COLORS.cobalt, false);
          drawArrow(bx + bw - 54, botY, midX + 18, botY, COLORS.cobalt, false);
          drawArrow(midX, botY - 12, midX, topY + 12, COLORS.cobalt, false);
        }
      }

      rafId = requestAnimationFrame(render);
    }

    rafId = requestAnimationFrame(render);

    return {
      setStep(step) {
        currentStep = step;
      },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  /* ========================================================================
     Slide 8: Peto's Paradox (Comparison Bars & TP53 Shield Ring SVG)
     ======================================================================== */
  function createPetoEngine(container) {
    const svg = el('svg', { viewBox: '0 0 640 250', role: 'img', 'aria-label': 'Peto paradox cell count, cancer risk, and TP53 shield diagram' });

    // Left panel: Cell count & Risk bars
    svg.appendChild(el('text', {
      x: 40, y: 26, fill: COLORS.muted, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11'
    }, 'CELL COUNT & CANCER RISK'));

    const baselineY = 200;

    // 1. Cell Count Bars
    svg.appendChild(el('line', { x1: 36, y1: baselineY, x2: 340, y2: baselineY, stroke: COLORS.ink, 'stroke-width': '1.25' }));

    // Human cells (tiny 1x bar)
    svg.appendChild(el('rect', { x: 56, y: baselineY - 14, width: 32, height: 14, fill: COLORS.placeholder, stroke: COLORS.ink, 'stroke-width': '1.25' }));
    svg.appendChild(el('text', { x: 72, y: baselineY + 18, 'text-anchor': 'middle', fill: COLORS.ink, 'font-family': 'JetBrains Mono, monospace', 'font-size': '10' }, 'Human'));
    svg.appendChild(el('text', { x: 72, y: baselineY + 32, 'text-anchor': 'middle', fill: COLORS.muted, 'font-family': 'JetBrains Mono, monospace', 'font-size': '10' }, '1× cells'));

    // Whale cells (~1000x tall bar)
    svg.appendChild(el('rect', { x: 118, y: baselineY - 140, width: 32, height: 140, fill: COLORS.cobaltSoft, stroke: COLORS.cobalt, 'stroke-width': '1.5' }));
    svg.appendChild(el('text', { x: 134, y: baselineY + 18, 'text-anchor': 'middle', fill: COLORS.cobalt, 'font-family': 'JetBrains Mono, monospace', 'font-size': '10' }, 'Whale'));
    svg.appendChild(el('text', { x: 134, y: baselineY + 32, 'text-anchor': 'middle', fill: COLORS.cobalt, 'font-family': 'JetBrains Mono, monospace', 'font-size': '10' }, '~1,000×'));

    // 2. Risk Bars (Human reference + Whale animated bar)
    svg.appendChild(el('rect', { x: 214, y: baselineY - 56, width: 32, height: 56, fill: COLORS.placeholder, stroke: COLORS.ink, 'stroke-width': '1.25' }));
    svg.appendChild(el('text', { x: 230, y: baselineY + 18, 'text-anchor': 'middle', fill: COLORS.ink, 'font-family': 'JetBrains Mono, monospace', 'font-size': '10' }, 'Human'));
    svg.appendChild(el('text', { x: 230, y: baselineY + 32, 'text-anchor': 'middle', fill: COLORS.muted, 'font-family': 'JetBrains Mono, monospace', 'font-size': '10' }, 'Risk'));

    const whaleRiskRect = el('rect', {
      x: 276, y: baselineY, width: 32, height: 0,
      fill: COLORS.terracottaSoft, stroke: COLORS.terracotta, 'stroke-width': '1.5',
      style: 'transition: y 520ms cubic-bezier(0.22,1,0.36,1), height 520ms cubic-bezier(0.22,1,0.36,1), fill 300ms ease, stroke 300ms ease;'
    });
    const whaleRiskLabel = el('text', {
      x: 292, y: baselineY + 18, 'text-anchor': 'middle', fill: COLORS.terracotta,
      'font-family': 'JetBrains Mono, monospace', 'font-size': '10',
      style: 'opacity: 0; transition: opacity 300ms ease;'
    }, 'Expected ↑');
    const whaleRiskSub = el('text', {
      x: 292, y: baselineY + 32, 'text-anchor': 'middle', fill: COLORS.muted,
      'font-family': 'JetBrains Mono, monospace', 'font-size': '10',
      style: 'opacity: 0; transition: opacity 300ms ease;'
    }, 'Whale Risk');

    svg.append(whaleRiskRect, whaleRiskLabel, whaleRiskSub);

    // Right panel: Geometric TP53 Shield Rings (Step 3)
    const shieldGroup = el('g', { style: 'opacity: 0; transition: opacity 460ms cubic-bezier(0.22,1,0.36,1);' });
    shieldGroup.appendChild(el('line', { x1: 374, y1: 24, x2: 374, y2: 226, stroke: COLORS.hairline, 'stroke-width': '1' }));
    shieldGroup.appendChild(el('text', {
      x: 506, y: 26, 'text-anchor': 'middle', fill: COLORS.cobalt, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11'
    }, 'TUMOR-SUPPRESSOR ARMOR'));

    // Human: 1x TP53
    shieldGroup.appendChild(el('circle', { cx: 440, cy: 118, r: 24, fill: 'none', stroke: COLORS.ink, 'stroke-width': '1.5' }));
    shieldGroup.appendChild(el('circle', { cx: 440, cy: 118, r: 4, fill: COLORS.ink }));
    shieldGroup.appendChild(el('text', { x: 440, y: 174, 'text-anchor': 'middle', fill: COLORS.ink, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11' }, 'Human: 1× TP53'));

    // Whale: 20x TP53 concentric shield arcs
    const wx = 556;
    const wy = 118;
    [18, 26, 34, 42].forEach((r, idx) => {
      shieldGroup.appendChild(el('circle', {
        cx: wx, cy: wy, r, fill: 'none', stroke: COLORS.cobalt,
        'stroke-width': idx === 3 ? '2' : '1.25',
        'stroke-dasharray': idx % 2 === 0 ? 'none' : '12 4'
      }));
    });
    shieldGroup.appendChild(el('circle', { cx: wx, cy: wy, r: 5, fill: COLORS.cobalt }));
    // Intercepted terracotta mutation dot outside outer ring
    shieldGroup.appendChild(el('circle', { cx: wx - 46, cy: wy - 20, r: 4.5, fill: COLORS.terracotta }));
    shieldGroup.appendChild(el('line', {
      x1: wx - 58, y1: wy - 25, x2: wx - 48, y2: wy - 21,
      stroke: COLORS.terracotta, 'stroke-width': '1.25', 'stroke-dasharray': '2 2'
    }));
    shieldGroup.appendChild(el('text', { x: wx, y: 174, 'text-anchor': 'middle', fill: COLORS.cobalt, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11', 'font-weight': '500' }, 'Whale: 20× TP53'));
    shieldGroup.appendChild(el('text', { x: wx, y: 192, 'text-anchor': 'middle', fill: COLORS.terracotta, 'font-family': 'JetBrains Mono, monospace', 'font-size': '10' }, 'Mutation Intercepted'));

    svg.appendChild(shieldGroup);
    container.appendChild(svg);

    return {
      setStep(step) {
        if (step === 0) {
          whaleRiskRect.setAttribute('y', String(baselineY));
          whaleRiskRect.setAttribute('height', '0');
          whaleRiskLabel.style.opacity = '0';
          whaleRiskSub.style.opacity = '0';
          shieldGroup.style.opacity = '0';
        } else if (step === 1) {
          whaleRiskRect.setAttribute('y', String(baselineY - 146));
          whaleRiskRect.setAttribute('height', '146');
          whaleRiskRect.setAttribute('fill', COLORS.terracottaSoft);
          whaleRiskRect.setAttribute('stroke', COLORS.terracotta);
          whaleRiskLabel.textContent = 'Expected ↑';
          whaleRiskLabel.setAttribute('fill', COLORS.terracotta);
          whaleRiskLabel.style.opacity = '1';
          whaleRiskSub.style.opacity = '1';
          shieldGroup.style.opacity = '0';
        } else {
          whaleRiskRect.setAttribute('y', String(baselineY - 26));
          whaleRiskRect.setAttribute('height', '26');
          whaleRiskRect.setAttribute('fill', COLORS.cobaltSoft);
          whaleRiskRect.setAttribute('stroke', COLORS.cobalt);
          whaleRiskLabel.textContent = 'Actual ↓';
          whaleRiskLabel.setAttribute('fill', COLORS.cobalt);
          whaleRiskLabel.style.opacity = '1';
          whaleRiskSub.style.opacity = '1';
          shieldGroup.style.opacity = step >= 3 ? '1' : '0';
        }
      },
      destroy() {}
    };
  }

  /* ========================================================================
     Slide 9: Ladder in a Barn Paradox (Architectural Schematic SVG)
     ======================================================================== */
  function createBarnRelativityEngine(container) {
    const svg = el('svg', { viewBox: '0 0 640 270', role: 'img', 'aria-label': 'Special relativity ladder in a barn schematic' });

    // Row 1: Rest Frame (Step 0)
    const row1 = el('g');
    row1.appendChild(el('text', { x: 24, y: 28, fill: COLORS.muted, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11' }, 'AT REST (v = 0)'));
    // 20 ft ladder
    row1.appendChild(el('line', { x1: 24, y1: 54, x2: 224, y2: 54, stroke: COLORS.cobalt, 'stroke-width': '2.5' }));
    row1.appendChild(el('text', { x: 124, y: 44, 'text-anchor': 'middle', fill: COLORS.cobalt, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11' }, 'Ladder: 20 ft'));
    // 10 ft barn
    row1.appendChild(el('rect', { x: 310, y: 38, width: 100, height: 32, fill: 'none', stroke: COLORS.ink, 'stroke-width': '1.5' }));
    row1.appendChild(el('text', { x: 360, y: 58, 'text-anchor': 'middle', fill: COLORS.ink, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11' }, 'Barn: 10 ft'));
    row1.appendChild(el('text', { x: 440, y: 58, fill: COLORS.terracotta, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11' }, 'Does not fit'));
    svg.appendChild(row1);

    // Row 2: Barn's Frame (Step >= 1)
    const row2 = el('g', { style: 'opacity: 0; transition: opacity 380ms ease;' });
    row2.appendChild(el('line', { x1: 24, y1: 86, x2: 616, y2: 86, stroke: COLORS.hairline, 'stroke-width': '1' }));
    row2.appendChild(el('text', { x: 24, y: 108, fill: COLORS.cobalt, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11', 'font-weight': '500' }, "BARN'S FRAME · 0.87c"));
    // Barn 10 ft (100px) at x=270..370
    row2.appendChild(el('line', { x1: 270, y1: 120, x2: 370, y2: 120, stroke: COLORS.ink, 'stroke-width': '1.5' }));
    row2.appendChild(el('line', { x1: 270, y1: 158, x2: 370, y2: 158, stroke: COLORS.ink, 'stroke-width': '1.5' }));
    const barnDoorL = el('line', { x1: 270, y1: 120, x2: 270, y2: 158, stroke: COLORS.cobalt, 'stroke-width': '2', style: 'opacity: 0; transition: opacity 220ms ease;' });
    const barnDoorR = el('line', { x1: 370, y1: 120, x2: 370, y2: 158, stroke: COLORS.cobalt, 'stroke-width': '2', style: 'opacity: 0; transition: opacity 220ms ease;' });
    // Contracted 10ft ladder (92px inside barn)
    const barnLadder = el('line', {
      x1: 274, y1: 139, x2: 366, y2: 139,
      stroke: COLORS.cobalt, 'stroke-width': '2.5',
      style: 'transition: transform 600ms cubic-bezier(0.22,1,0.36,1);'
    });
    const barnStamp = el('text', { x: 400, y: 143, fill: COLORS.cobalt, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11' }, 'Both doors shut at t = 0.00s · FITS');
    row2.append(barnDoorL, barnDoorR, barnLadder, barnStamp);
    svg.appendChild(row2);

    // Row 3: Ladder's Frame (Step >= 2)
    const row3 = el('g', { style: 'opacity: 0; transition: opacity 380ms ease;' });
    row3.appendChild(el('line', { x1: 24, y1: 174, x2: 616, y2: 174, stroke: COLORS.hairline, 'stroke-width': '1' }));
    row3.appendChild(el('text', { x: 24, y: 196, fill: COLORS.terracotta, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11', 'font-weight': '500' }, "LADDER'S FRAME · 0.87c"));
    // Full 20ft ladder (200px) fixed at x=220..420
    row3.appendChild(el('line', { x1: 220, y1: 226, x2: 420, y2: 226, stroke: COLORS.cobalt, 'stroke-width': '2.5' }));
    // Contracted 5ft barn (50px)
    const ladBarnGroup = el('g', { style: 'transition: transform 650ms cubic-bezier(0.22,1,0.36,1);' });
    ladBarnGroup.appendChild(el('line', { x1: 220, y1: 207, x2: 270, y2: 207, stroke: COLORS.ink, 'stroke-width': '1.5' }));
    ladBarnGroup.appendChild(el('line', { x1: 220, y1: 245, x2: 270, y2: 245, stroke: COLORS.ink, 'stroke-width': '1.5' }));
    const ladDoorBack = el('line', { x1: 220, y1: 207, x2: 220, y2: 245, stroke: COLORS.terracotta, 'stroke-width': '2', style: 'opacity: 0;' });
    const ladDoorFront = el('line', { x1: 270, y1: 207, x2: 270, y2: 245, stroke: COLORS.terracotta, 'stroke-width': '2', style: 'opacity: 0;' });
    ladBarnGroup.append(ladDoorBack, ladDoorFront);

    const ladStamp = el('text', { x: 444, y: 230, fill: COLORS.terracotta, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11' }, 'Doors shut sequentially (t=-1s, +1s)');
    row3.append(ladBarnGroup, ladStamp);
    svg.appendChild(row3);

    // Resolution badge (Step 3)
    const resBadge = el('text', {
      x: 320, y: 264, 'text-anchor': 'middle', fill: COLORS.cobalt,
      'font-family': 'Instrument Serif, Georgia, serif', 'font-size': '20', 'font-style': 'italic',
      style: 'opacity: 0; transition: opacity 380ms ease;'
    }, 'Simultaneity itself is relative.');
    svg.appendChild(resBadge);

    container.appendChild(svg);

    let timers = [];
    function clearTimers() {
      timers.forEach(clearTimeout);
      timers = [];
    }

    return {
      setStep(step) {
        clearTimers();
        row2.style.opacity = step >= 1 ? '1' : '0';
        row3.style.opacity = step >= 2 ? '1' : '0';
        resBadge.style.opacity = step >= 3 ? '1' : '0';

        if (step === 0) {
          barnDoorL.style.opacity = '0';
          barnDoorR.style.opacity = '0';
          barnLadder.style.transform = 'translateX(-110px)';
        } else if (step === 1) {
          barnLadder.style.transform = 'translateX(-110px)';
          barnDoorL.style.opacity = '0';
          barnDoorR.style.opacity = '0';
          timers.push(setTimeout(() => {
            barnLadder.style.transform = 'translateX(0px)';
          }, 40));
          timers.push(setTimeout(() => {
            barnDoorL.style.opacity = '1';
            barnDoorR.style.opacity = '1';
          }, 560));
        } else {
          barnLadder.style.transform = 'translateX(0px)';
          barnDoorL.style.opacity = '1';
          barnDoorR.style.opacity = '1';
        }

        if (step === 2) {
          // Barn sweeps from right to left across stationary 20ft ladder
          ladBarnGroup.style.transform = 'translateX(150px)';
          ladDoorFront.style.opacity = '1';
          ladDoorBack.style.opacity = '0';
          timers.push(setTimeout(() => {
            ladDoorFront.style.opacity = '0';
            ladBarnGroup.style.transform = 'translateX(0px)';
          }, 260));
          timers.push(setTimeout(() => {
            ladDoorBack.style.opacity = '1';
          }, 760));
        } else if (step >= 3) {
          ladBarnGroup.style.transform = 'translateX(0px)';
          ladDoorBack.style.opacity = '1';
          ladDoorFront.style.opacity = '0';
        }
      },
      destroy: clearTimers
    };
  }

  /* ========================================================================
     Slide 10: Spooky Action at a Distance (HTML5 Canvas Wave Diagram)
     ======================================================================== */
  function createQuantumCanvasEngine(container) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-label', 'Quantum entanglement wave and measurement diagram');
    container.appendChild(canvas);

    const W = 620;
    const H = 240;
    const ctx = setupHiDPICanvas(canvas, W, H);

    let currentStep = 0;
    let separation = 0;
    let lightRadius = 0;
    let pulseProgress = 0;
    let t = 0;
    let rafId = null;

    function drawParticle(x, y, label, stateStr, color, measured) {
      // Concentric wave rings
      for (let i = 0; i < 3; i++) {
        const waveR = 18 + i * 11 + (measured ? 0 : Math.sin(t * 2 + i) * 2);
        ctx.strokeStyle = color;
        ctx.globalAlpha = measured ? 0.28 - i * 0.07 : 0.35 - i * 0.09;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(x, y, waveR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Core circle
      ctx.fillStyle = COLORS.surface;
      ctx.strokeStyle = color;
      ctx.lineWidth = measured ? 2 : 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Spin state symbol
      ctx.fillStyle = color;
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stateStr, x, y);

      // Particle label
      ctx.fillStyle = COLORS.muted;
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(label, x, y + 48);
    }

    function render() {
      ctx.clearRect(0, 0, W, H);
      t += 0.04;

      const targetSep = currentStep === 0 ? 55 : 210;
      separation += (targetSep - separation) * 0.07;

      const ax = W / 2 - separation;
      const bx = W / 2 + separation;
      const cy = 108;

      // Distance dashed ruler (Step >= 1)
      if (currentStep >= 1) {
        ctx.save();
        ctx.strokeStyle = COLORS.hairline;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(ax + 24, cy);
        ctx.lineTo(bx - 24, cy);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = COLORS.muted;
        ctx.font = '400 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('LIGHT-YEARS APART', W / 2, cy - 16);
      }

      // Step >= 2: Speed of light circle expanding slowly from A, plus instant bridge
      if (currentStep >= 2) {
        lightRadius = Math.min(185, lightRadius + 0.55);
        pulseProgress = Math.min(1, pulseProgress + 0.08);

        // Expanding dashed light cone from A
        ctx.save();
        ctx.strokeStyle = COLORS.muted;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(ax, cy, lightRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = COLORS.muted;
        ctx.font = '400 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('c (light)', ax + lightRadius + 6, cy - 30);

        // Instant hairline correlation pulse
        ctx.strokeStyle = COLORS.cobalt;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ax + 18, cy);
        ctx.lineTo(ax + 18 + (bx - ax - 36) * pulseProgress, cy);
        ctx.stroke();

        // Measurement reticle on A
        ctx.strokeStyle = COLORS.cobalt;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(ax - 24, cy - 24, 48, 48);
      }

      // Flicker state before measurement
      const flickerA = Math.sin(t * 2.5) > 0 ? '↑' : '↓';
      const flickerB = flickerA === '↑' ? '↓' : '↑';

      if (currentStep < 2) {
        drawParticle(ax, cy, 'Particle A', flickerA, COLORS.ink, false);
        drawParticle(bx, cy, 'Particle B', flickerB, COLORS.ink, false);
      } else {
        drawParticle(ax, cy, 'Particle A (Measured)', '↑', COLORS.cobalt, true);
        drawParticle(bx, cy, 'Particle B (Instant)', '↓', COLORS.terracotta, true);
      }

      // Step 3 badge
      if (currentStep >= 3) {
        ctx.fillStyle = COLORS.cobaltSoft;
        ctx.strokeStyle = 'rgba(29, 78, 216, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(120, 188, 380, 34, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = COLORS.cobalt;
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Non-local correlation · Zero FTL messaging', W / 2, 205);
      }

      rafId = requestAnimationFrame(render);
    }

    rafId = requestAnimationFrame(render);

    return {
      setStep(step) {
        if (step >= 2 && currentStep < 2) {
          lightRadius = 22;
          pulseProgress = 0;
        } else if (step < 2) {
          lightRadius = 0;
          pulseProgress = 0;
        }
        currentStep = step;
      },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
      }
    };
  }

  /* ========================================================================
     Slide 11: The Bootstrap Paradox (Circular Causal Loop SVG)
     ======================================================================== */
  function createBootstrapLoopEngine(container) {
    const svg = el('svg', { viewBox: '0 0 640 260', role: 'img', 'aria-label': 'Closed causal time loop diagram' });
    const cx = 320;
    const cy = 132;
    const r = 92;

    // Base hairline circle
    const ring = el('circle', {
      cx, cy, r,
      fill: 'none', stroke: COLORS.ink, 'stroke-width': '1.5',
      'stroke-dasharray': String(2 * Math.PI * r),
      'stroke-dashoffset': '0'
    });
    svg.appendChild(ring);

    // 3 symmetric nodes around circle: Top (-90°), Bottom-Right (30°), Bottom-Left (150°)
    const nodes = [
      { deg: -90, title: 'You (2026)', sub: 'Buy Sheet Music', lx: cx, ly: cy - r - 22 },
      { deg: 30, title: 'Time Travel', sub: 'Year 1800', lx: cx + r * Math.cos(Math.PI / 6) + 20, ly: cy + r * Math.sin(Math.PI / 6) + 6, anchor: 'start' },
      { deg: 150, title: 'Beethoven', sub: 'Publishes 5th', lx: cx + r * Math.cos((5 * Math.PI) / 6) - 20, ly: cy + r * Math.sin((5 * Math.PI) / 6) + 6, anchor: 'end' }
    ];

    nodes.forEach((n) => {
      const rad = (n.deg * Math.PI) / 180;
      const nx = cx + r * Math.cos(rad);
      const ny = cy + r * Math.sin(rad);
      svg.appendChild(el('circle', { cx: nx, cy: ny, r: 6, fill: COLORS.surface, stroke: COLORS.ink, 'stroke-width': '1.5' }));
      svg.appendChild(el('text', {
        x: n.lx, y: n.ly, 'text-anchor': n.anchor || 'middle',
        fill: COLORS.ink, 'font-family': 'JetBrains Mono, monospace', 'font-size': '12', 'font-weight': '500'
      }, n.title));
      svg.appendChild(el('text', {
        x: n.lx, y: n.ly + 14, 'text-anchor': n.anchor || 'middle',
        fill: COLORS.muted, 'font-family': 'Inter, sans-serif', 'font-size': '11'
      }, n.sub));
    });

    // Traveling cobalt causal dot
    const dot = el('circle', { cx, cy: cy - r, r: 6, fill: COLORS.cobalt, style: 'opacity: 0;' });
    svg.appendChild(dot);

    // Center question (Step 3)
    const centerQ = el('g', { style: 'opacity: 0; transition: opacity 420ms cubic-bezier(0.22,1,0.36,1);' });
    centerQ.appendChild(el('text', {
      x: cx, y: cy - 4, 'text-anchor': 'middle',
      fill: COLORS.terracotta, 'font-family': 'Instrument Serif, Georgia, serif', 'font-size': '21', 'font-style': 'italic'
    }, 'Who wrote it?'));
    centerQ.appendChild(el('text', {
      x: cx, y: cy + 16, 'text-anchor': 'middle',
      fill: COLORS.terracotta, 'font-family': 'JetBrains Mono, monospace', 'font-size': '11', 'font-weight': '500'
    }, 'NO ORIGIN'));
    svg.appendChild(centerQ);

    container.appendChild(svg);

    let rafId = null;
    let angleDeg = -90;
    let mode = 'idle'; // 'idle' | 'to-beethoven' | 'orbit'

    function stopRaf() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }

    function updateDotPos() {
      const rad = (angleDeg * Math.PI) / 180;
      dot.setAttribute('cx', (cx + r * Math.cos(rad)).toFixed(2));
      dot.setAttribute('cy', (cy + r * Math.sin(rad)).toFixed(2));
    }

    function tick() {
      if (mode === 'to-beethoven') {
        if (angleDeg < 150) {
          angleDeg = Math.min(150, angleDeg + 3.4);
          updateDotPos();
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      } else if (mode === 'orbit') {
        angleDeg = (angleDeg + 1.8) % 360;
        updateDotPos();
        rafId = requestAnimationFrame(tick);
      }
    }

    return {
      setStep(step) {
        stopRaf();
        if (step === 0) {
          mode = 'idle';
          dot.style.opacity = '0';
          angleDeg = -90;
          updateDotPos();
          centerQ.style.opacity = '0';
        } else if (step === 1) {
          mode = 'to-beethoven';
          dot.style.opacity = '1';
          angleDeg = -90;
          updateDotPos();
          centerQ.style.opacity = '0';
          rafId = requestAnimationFrame(tick);
        } else {
          mode = 'orbit';
          dot.style.opacity = '1';
          centerQ.style.opacity = step >= 3 ? '1' : '0';
          rafId = requestAnimationFrame(tick);
        }
      },
      destroy: stopRaf
    };
  }

  /* ========================================================================
     Public Registry
     ======================================================================== */
  window.SlideAnimations = {
    create(slideId, container) {
      switch (slideId) {
        case 'slide-02':
          return createParadoxDefEngine(container);
        case 'slide-04':
          return createZenoAxisEngine(container);
        case 'slide-05':
          return createUnitSquareEngine(container);
        case 'slide-06':
          return createPotatoBarEngine(container);
        case 'slide-07':
          return createTeaLeafEngine(container);
        case 'slide-08':
          return createPetoEngine(container);
        case 'slide-09':
          return createBarnRelativityEngine(container);
        case 'slide-10':
          return createQuantumCanvasEngine(container);
        case 'slide-11':
          return createBootstrapLoopEngine(container);
        default:
          return null;
      }
    }
  };
})();
