/* ==========================================================================
   DISCORD CHECKPOINT // FULL-SCREEN SPLIT INTERACTION & MEDAL CONTROLLER
   ========================================================================== */

(function () {
  const TOTAL_SLIDES = 6;

  let currentSlide = 0;
  let isTransitioning = false;
  let giftTapCount = 0;
  let medalUnlocked = false;
  let gateActive = true;

  const introGate = document.getElementById('cp-intro-gate');
  const introStartBtn = document.getElementById('cp-intro-start-btn');

  const slides = Array.from(document.querySelectorAll('.cp-slide'));
  const dots = Array.from(document.querySelectorAll('.cp-dot-btn'));
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');

  const discordLogoBtn = document.getElementById('discord-logo-btn');
  const soundBtn = document.getElementById('sound-toggle-btn');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const iconSoundOff = document.getElementById('icon-sound-off');

  const startCheckpointBtn = document.getElementById('start-checkpoint-btn');

  const semproCubeScene = document.getElementById('sempro-cube-scene');
  const milestonePixelStat = document.getElementById('milestone-pixel-stat');

  const routeProgressCard = document.getElementById('route-progress-card');
  const routeRail = document.getElementById('route-rail');
  const routeFill = document.getElementById('route-fill');
  const routeRunner = document.getElementById('route-runner');
  const routeGoalNode = document.getElementById('route-goal-node');
  const routePctLabel = document.getElementById('route-pct-label');
  const routeStageLabel = document.getElementById('route-stage-label');

  const prayer247Scene = document.getElementById('prayer-247-scene');
  const prayer247Rotor = document.getElementById('prayer-247-rotor');

  const heartPinBtn = document.getElementById('heart-pin-btn');
  const heartPinLabel = document.getElementById('heart-pin-label');
  const gotoGiftBtn = document.getElementById('goto-gift-btn');

  const giftStage = document.getElementById('gift-stage');
  const giftBoxBtn = document.getElementById('gift-box-btn');
  const giftSvgWrap = document.getElementById('gift-svg-wrap');
  const giftPromptText = document.getElementById('gift-prompt-text');
  const tapSquares = Array.from(document.querySelectorAll('[data-tap-sq]'));

  const medalStage = document.getElementById('medal-stage');
  const medalPedestal = document.getElementById('medal-pedestal');
  const medalBtn = document.getElementById('medal-interactive-btn');
  const medalSvg = document.getElementById('medal-svg');
  const medalGlare = document.getElementById('medal-glare');
  const replayBoxBtn = document.getElementById('replay-box-btn');

  const letterModal = document.getElementById('letter-modal');
  const openLetterTopBtn = document.getElementById('open-letter-top-btn');
  const openLetterFinalBtn = document.getElementById('open-letter-final-btn');
  const closeLetterBtn = document.getElementById('close-letter-btn');

  function burstAt(el, count = 16, palette) {
    if (!el || !window.checkpointCanvas) return;
    const rect = el.getBoundingClientRect();
    window.checkpointCanvas.burst(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      count,
      palette
    );
  }

  function updateHUD() {
    if (window.checkpointCanvas) {
      window.checkpointCanvas.setChapter(currentSlide, currentSlide === 5 && medalUnlocked);
    }

    dots.forEach((dot, idx) => {
      const active = idx === currentSlide;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-current', active ? 'step' : 'false');
    });

    prevBtn.disabled = currentSlide === 0;
    nextBtn.disabled = currentSlide === TOTAL_SLIDES - 1;
  }

  function goToSlide(targetIndex) {
    if (
      isTransitioning ||
      targetIndex === currentSlide ||
      targetIndex < 0 ||
      targetIndex >= TOTAL_SLIDES
    ) {
      return;
    }

    isTransitioning = true;
    const forward = targetIndex > currentSlide;
    const outgoing = slides[currentSlide];
    const incoming = slides[targetIndex];

    if (window.checkpointAudio) {
      window.checkpointAudio.playStep(forward);
    }

    // Phase 1: Outgoing zooms out with motion blur
    outgoing.classList.remove('is-active', 'is-entering-zoom');
    outgoing.classList.add('is-exiting-zoom');

    // Phase 2: Incoming zooms in from blur into sharp focus
    incoming.classList.remove('is-exiting-zoom', 'is-entering-zoom');
    void incoming.offsetWidth;
    incoming.classList.add('is-active', 'is-entering-zoom');

    currentSlide = targetIndex;
    if (targetIndex === 1) {
      animateMilestone80To100();
    }
    if (targetIndex === 2) {
      routeStartTime = performance.now();
    }
    updateHUD();

    setTimeout(() => {
      outgoing.classList.remove('is-exiting-zoom');
    }, 335);

    setTimeout(() => {
      incoming.classList.remove('is-entering-zoom');
      isTransitioning = false;
    }, 760);
  }

  // Top-Left Pixel Discord Mark Easter Egg
  discordLogoBtn.addEventListener('click', () => {
    if (window.checkpointAudio) window.checkpointAudio.playPop(1.15);
    burstAt(discordLogoBtn, 14, ['#5CE1E6', '#67F2FA', '#F3F8FA']);
  });

  // Corner & Keyboard Navigation
  prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
  startCheckpointBtn.addEventListener('click', () => goToSlide(1));
  gotoGiftBtn.addEventListener('click', () => goToSlide(5));

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      goToSlide(Number(dot.getAttribute('data-goto')));
    });
  });

  // Centered Status & Start ("MULAI") Gate -> Automatically Starts Checkpoint 2 Audio
  function launchCheckpointFromGate() {
    if (!gateActive) return;
    gateActive = false;

    if (window.checkpointAudio) {
      window.checkpointAudio.startFromGate();
      soundBtn.setAttribute('aria-pressed', 'true');
      iconSoundOn.style.display = 'block';
      iconSoundOff.style.display = 'none';
    }

    burstAt(introStartBtn, 26, ['#5CE1E6', '#67F2FA', '#FBBF24', '#F3F8FA']);
    introGate.classList.add('is-closing');

    // Intro Gate zooms out + blurs while Slide 0 zooms in + unblurs into focus
    const firstSlide = slides[0];
    if (firstSlide) {
      firstSlide.classList.remove('is-active', 'is-entering-zoom');
      void firstSlide.offsetWidth;
      firstSlide.classList.add('is-active', 'is-entering-zoom');
      setTimeout(() => {
        firstSlide.classList.remove('is-entering-zoom');
      }, 760);
    }

    setTimeout(() => {
      introGate.classList.add('is-hidden');
      introGate.classList.remove('is-closing');
    }, 350);
  }

  if (introStartBtn) {
    introStartBtn.addEventListener('click', launchCheckpointFromGate);
  }

  window.addEventListener('keydown', (e) => {
    if (gateActive) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        launchCheckpointFromGate();
      }
      return;
    }
    if (letterModal.classList.contains('is-open')) {
      if (e.key === 'Escape') closeLetterModal();
      return;
    }
    if (e.key === 'ArrowRight') goToSlide(currentSlide + 1);
    if (e.key === 'ArrowLeft') goToSlide(currentSlide - 1);
  });

  // Sound FX Toggle
  soundBtn.addEventListener('click', () => {
    if (!window.checkpointAudio) return;
    const muted = window.checkpointAudio.toggleMute();
    soundBtn.setAttribute('aria-pressed', String(!muted));
    iconSoundOn.style.display = muted ? 'none' : 'block';
    iconSoundOff.style.display = muted ? 'block' : 'none';
  });

  // Slide 1: Auto-Rotating 3D Isometric Cube (optional sparkle on click)
  semproCubeScene.addEventListener('click', () => {
    if (window.checkpointAudio) window.checkpointAudio.playPop(1.05);
    burstAt(semproCubeScene, 16, ['#5CE1E6', '#FBBF24', '#67F2FA']);
  });

  // Slide 1: 5 Offset-Shadow Interactive Chips ([★ 1] [✓ 2] [♥ 3] [⚡ 4] [🎓 5])
  document.querySelectorAll('[data-reaction-chip]').forEach((chip, idx) => {
    const numEl = chip.querySelector('.chip-num');
    let count = idx + 1;
    chip.addEventListener('click', () => {
      count += 1;
      chip.classList.add('is-active');
      chip.classList.remove('pop-bounce');
      void chip.offsetWidth;
      chip.classList.add('pop-bounce');
      if (numEl) numEl.textContent = String(count);
      if (window.checkpointAudio) window.checkpointAudio.playPop(0.92 + idx * 0.08);
      burstAt(chip, 12, ['#5CE1E6', '#FBBF24', '#F3F8FA']);
    });
  });

  // Slide 2: Progressive Animated Route Line (Sempro -> Sidang Akhir)
  let routeStartTime = performance.now();
  const ROUTE_CYCLE_MS = 4600;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function renderRouteProgress(now) {
    if (currentSlide === 2 && routeRail && routeFill && routeRunner) {
      let prog = 0.68;
      if (!prefersReduced) {
        const elapsed = (now - routeStartTime) % ROUTE_CYCLE_MS;
        if (elapsed < 3200) {
          // Smooth ease-in-out travel from Sempro (0.08) -> Sidang Akhir (1.0)
          const t = elapsed / 3200;
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          prog = 0.08 + eased * 0.92;
        } else if (elapsed < 4250) {
          // Hold at Sidang Akhir (100%)
          prog = 1;
        } else {
          // Quick clean fade-back to Sempro start
          const r = (elapsed - 4250) / 350;
          prog = 1 - r * 0.92;
        }
      }

      const railW = routeRail.clientWidth || 260;
      routeFill.style.transform = `scaleX(${prog.toFixed(3)})`;
      routeRunner.style.transform = `translateX(${(prog * railW).toFixed(1)}px)`;

      const pct = Math.round(prog * 100);
      if (routePctLabel) routePctLabel.textContent = `${pct}%`;

      const reached = prog >= 0.985;
      if (routeGoalNode) routeGoalNode.classList.toggle('is-reached', reached);
      if (routeStageLabel) {
        routeStageLabel.textContent = reached
          ? '★ SIDANG AKHIR ... YOU GOT THIS!'
          : '→ MENUJU SIDANG AKHIR...';
      }
    }
    requestAnimationFrame(renderRouteProgress);
  }
  requestAnimationFrame(renderRouteProgress);

  if (routeProgressCard) {
    routeProgressCard.addEventListener('click', () => {
      routeStartTime = performance.now();
      if (window.checkpointAudio) window.checkpointAudio.playBuff();
      burstAt(routeProgressCard, 20, ['#5CE1E6', '#FBBF24', '#67F2FA']);
    });
  }

  // Slide 3: Volumetric Extruded 3D Rotating "24/7" Sculpture
  if (prayer247Scene) {
    prayer247Scene.addEventListener('click', () => {
      if (window.checkpointAudio) window.checkpointAudio.playPop(1.08);
      burstAt(prayer247Scene, 18, ['#5CE1E6', '#FBBF24', '#67F2FA', '#F3F8FA']);
    });
  }

  // Slide 4: Fav Person Pinned Message
  let isSavedHeart = false;
  heartPinBtn.addEventListener('click', () => {
    isSavedHeart = !isSavedHeart;
    heartPinBtn.classList.toggle('is-solid', isSavedHeart);
    heartPinLabel.textContent = isSavedHeart ? 'TERSIMPAN ✓' : 'SIMPAN PESAN';
    if (window.checkpointAudio) {
      isSavedHeart ? window.checkpointAudio.playSelect() : window.checkpointAudio.playBack();
    }
    if (isSavedHeart) {
      burstAt(heartPinBtn, 20, ['#5CE1E6', '#FB7185', '#FBBF24']);
    }
  });

  // ==========================================================================
  // SLIDE 5: 1 GIFT BOX (3 TAPS) -> "YOU GOT A MEDAL!" SPLIT REVEAL
  // ==========================================================================
  function resetGiftBox() {
    giftTapCount = 0;
    medalUnlocked = false;
    giftSvgWrap.classList.remove('tap-bounce-1', 'tap-bounce-2', 'tap-burst-open');
    giftStage.classList.remove('is-hidden');
    medalStage.classList.remove('is-revealed');
    giftPromptText.textContent = 'TAP KOTAK 3X UNTUK MEMBUKA';
    tapSquares.forEach((sq) => sq.classList.remove('is-filled'));
    if (window.checkpointCanvas) {
      window.checkpointCanvas.setChapter(currentSlide, false);
    }
  }

  giftBoxBtn.addEventListener('click', () => {
    if (medalUnlocked) return;
    giftTapCount += 1;

    tapSquares.forEach((sq, idx) => {
      sq.classList.toggle('is-filled', idx < giftTapCount);
    });

    if (giftTapCount === 1) {
      giftSvgWrap.classList.remove('tap-bounce-1');
      void giftSvgWrap.offsetWidth;
      giftSvgWrap.classList.add('tap-bounce-1');
      giftPromptText.textContent = '2X TAP LAGI...';
      if (window.checkpointAudio) window.checkpointAudio.playBoxTap(1);
      burstAt(giftBoxBtn, 16, ['#5CE1E6', '#FBBF24']);
    } else if (giftTapCount === 2) {
      giftSvgWrap.classList.remove('tap-bounce-1', 'tap-bounce-2');
      void giftSvgWrap.offsetWidth;
      giftSvgWrap.classList.add('tap-bounce-2');
      giftPromptText.textContent = '1X TAP TERAKHIR!';
      if (window.checkpointAudio) window.checkpointAudio.playBoxTap(2);
      burstAt(giftBoxBtn, 22, ['#5CE1E6', '#FBBF24', '#67F2FA']);
    } else if (giftTapCount >= 3) {
      medalUnlocked = true;
      giftSvgWrap.classList.remove('tap-bounce-1', 'tap-bounce-2');
      giftSvgWrap.classList.add('tap-burst-open');
      giftPromptText.textContent = 'UNLOCKING MEDAL...';

      if (window.checkpointAudio) window.checkpointAudio.playMedalFanfare();
      burstAt(giftBoxBtn, 46, ['#FBBF24', '#FEF08A', '#5CE1E6', '#67F2FA', '#F3F8FA']);

      setTimeout(() => {
        giftStage.classList.add('is-hidden');
        medalStage.classList.add('is-revealed');
        if (window.checkpointCanvas) {
          window.checkpointCanvas.setChapter(currentSlide, true);
        }
      }, 380);
    }
  });

  replayBoxBtn.addEventListener('click', () => {
    if (window.checkpointAudio) window.checkpointAudio.playBack();
    resetGiftBox();
  });

  // 3D Medal Tilt + Clink Micro-Bounce
  medalPedestal.addEventListener('pointermove', (e) => {
    if (!medalUnlocked) return;
    const rect = medalPedestal.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    medalBtn.style.transform = `rotateX(${(-ny * 15).toFixed(2)}deg) rotateY(${(nx * 17).toFixed(2)}deg) scale(1.03)`;
    if (medalGlare) {
      medalGlare.setAttribute('cx', String((-12 + nx * 14).toFixed(1)));
      medalGlare.setAttribute('cy', String((-14 + ny * 12).toFixed(1)));
    }
  });

  medalPedestal.addEventListener('pointerleave', () => {
    medalBtn.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
    if (medalGlare) {
      medalGlare.setAttribute('cx', '-12');
      medalGlare.setAttribute('cy', '-14');
    }
  });

  medalBtn.addEventListener('click', () => {
    if (medalSvg) {
      medalSvg.classList.remove('clink-bounce');
      void medalSvg.offsetWidth;
      medalSvg.classList.add('clink-bounce');
    }
    if (window.checkpointAudio) window.checkpointAudio.playClink();
    burstAt(medalBtn, 24, ['#FEF08A', '#FBBF24', '#5CE1E6', '#FFFFFF']);
  });

  // Full Letter Overlay Modal
  function openLetterModal() {
    if (window.checkpointAudio) window.checkpointAudio.playPop(1.05);
    letterModal.classList.add('is-open');
    closeLetterBtn.focus();
  }

  function closeLetterModal() {
    if (window.checkpointAudio) window.checkpointAudio.playBack();
    letterModal.classList.remove('is-open');
  }

  openLetterTopBtn.addEventListener('click', openLetterModal);
  openLetterFinalBtn.addEventListener('click', openLetterModal);
  closeLetterBtn.addEventListener('click', closeLetterModal);
  letterModal.addEventListener('click', (e) => {
    if (e.target === letterModal) closeLetterModal();
  });

  // Exact Discord Checkpoint 9-row stepped pixel bitmap numeral renderer (complete 0-9)
  const PIXEL_GLYPHS = {
    '0': ['011110','110011','110011','110011','110011','110011','110011','110011','011110'],
    '1': ['0110','1110','0110','0110','0110','0110','0110','0110','0110'],
    '2': ['011110','110011','000011','000110','001100','011000','110000','110011','111111'],
    '3': ['011110','110011','000011','000011','001110','000011','000011','110011','011110'],
    '4': ['110000','110000','110110','110110','110110','111111','000110','000110','000110'],
    '5': ['111111','110000','110000','111110','000011','000011','000011','110011','011110'],
    '6': ['011110','110011','110000','110000','111110','110011','110011','110011','011110'],
    '7': ['111111','110011','000011','000110','001100','001100','001100','001100','001100'],
    '8': ['011110','110011','110011','110011','011110','110011','110011','110011','011110'],
    '9': ['011110','110011','110011','110011','011111','000011','000011','110011','011110'],
    '/': ['00001','00011','00010','00110','00100','01100','01000','11000','10000'],
    '%': ['1100001','1100011','0000110','0001100','0001000','0011000','0110011','1100011','1000011'],
    '#': ['0110110','0110110','1111111','0110110','0110110','0110110','1111111','0110110','0110110']
  };

  const PIXEL_STAT_STYLE =
    'style="height: clamp(3.3rem, 7.2vw, 5.1rem); width: auto; display: block; shape-rendering: crispEdges;"';

  let milestoneAnimFrame = null;
  function animateMilestone80To100() {
    if (!milestonePixelStat) return;
    if (milestoneAnimFrame) cancelAnimationFrame(milestoneAnimFrame);
    if (prefersReduced) {
      milestonePixelStat.innerHTML = buildPixelSvgMarkup('100%', PIXEL_STAT_STYLE);
      return;
    }

    let lastVal = -1;
    const delayMs = 150;
    const durationMs = 760;
    const startTs = performance.now();

    milestonePixelStat.innerHTML = buildPixelSvgMarkup('80%', PIXEL_STAT_STYLE);
    lastVal = 80;

    function step(now) {
      const elapsed = now - startTs - delayMs;
      if (elapsed < 0) {
        milestoneAnimFrame = requestAnimationFrame(step);
        return;
      }
      const t = Math.min(1, elapsed / durationMs);
      // Fast progressive ease-out curve from 80 -> 100
      const eased = 1 - Math.pow(1 - t, 2.4);
      const val = Math.min(100, Math.round(80 + eased * 20));
      if (val !== lastVal) {
        lastVal = val;
        milestonePixelStat.innerHTML = buildPixelSvgMarkup(`${val}%`, PIXEL_STAT_STYLE);
      }
      if (t < 1) {
        milestoneAnimFrame = requestAnimationFrame(step);
      }
    }

    milestoneAnimFrame = requestAnimationFrame(step);
  }

  function buildPixelSvgMarkup(text, styleAttr) {
    let xCursor = 0;
    const rects = [];
    for (const ch of text) {
      const grid = PIXEL_GLYPHS[ch];
      if (!grid) continue;
      const w = grid[0].length;
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < w; c++) {
          if (grid[r][c] === '1') {
            rects.push(`<rect x="${xCursor + c}" y="${r}" width="1.04" height="1.04" />`);
          }
        }
      }
      xCursor += w + 2;
    }
    const totalW = Math.max(1, xCursor - 2);
    return `<svg viewBox="0 0 ${totalW} 9" fill="currentColor" aria-hidden="true" ${styleAttr}>${rects.join('')}</svg>`;
  }

  function hydratePixelStats() {
    document.querySelectorAll('[data-pixel-stat]').forEach((el) => {
      const text = el.getAttribute('data-pixel-stat') || '';
      el.innerHTML = buildPixelSvgMarkup(
        text,
        'style="height: clamp(3.3rem, 7.2vw, 5.1rem); width: auto; display: block; shape-rendering: crispEdges;"'
      );
    });

    // Build 15-slice volumetric 3D extruded "24/7" sculpture
    if (prayer247Rotor) {
      const svg247 = buildPixelSvgMarkup('24/7', '');
      const slices = ['<div class="cp-247-orbit" aria-hidden="true"></div>'];
      for (let z = -14; z <= 14; z += 2) {
        let color = '#125E6E';
        let extraClass = '';
        if (z === 14) {
          color = '#67F2FA';
          extraClass = ' is-front';
        } else if (z === -14) {
          color = '#5CE1E6';
        } else if (z === 12 || z === -12) {
          color = '#FBBF24';
        } else if (Math.abs(z) >= 8) {
          color = '#1E8396';
        }
        slices.push(
          `<div class="cp-247-slice${extraClass}" style="transform: translateZ(${z}px); color: ${color};">${svg247}</div>`
        );
      }
      prayer247Rotor.innerHTML = slices.join('');
    }
  }

  hydratePixelStats();
  updateHUD();
})();
