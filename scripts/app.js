/* ==========================================================================
   DISCORD CHECKPOINT // FULL-SCREEN SPLIT INTERACTION & MEDAL CONTROLLER
   ========================================================================== */

(function () {
  const TOTAL_SLIDES = 6;

  let currentSlide = 0;
  let isTransitioning = false;
  let giftTapCount = 0;
  let medalUnlocked = false;
  let cubeSpinStep = 0;

  const slides = Array.from(document.querySelectorAll('.cp-slide'));
  const dots = Array.from(document.querySelectorAll('.cp-dot-btn'));
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');

  const discordLogoBtn = document.getElementById('discord-logo-btn');
  const soundBtn = document.getElementById('sound-toggle-btn');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const iconSoundOff = document.getElementById('icon-sound-off');

  const startCheckpointBtn = document.getElementById('start-checkpoint-btn');
  const seliaProfileCard = document.getElementById('selia-profile-card');
  const seliaStatusChip = document.getElementById('selia-status-chip');

  const semproCubeScene = document.getElementById('sempro-cube-scene');
  const semproCube = document.getElementById('sempro-cube');

  const restRechargeCard = document.getElementById('rest-recharge-card');
  const restCardStatus = document.getElementById('rest-card-status');
  const restCardThumb = document.getElementById('rest-card-thumb');

  const heartPinBtn = document.getElementById('heart-pin-btn');
  const heartPinLabel = document.getElementById('heart-pin-label');
  const gotoGiftBtn = document.getElementById('goto-gift-btn');
  const favPersonCard = document.getElementById('fav-person-card');
  const favCardChip = document.getElementById('fav-card-chip');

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

    outgoing.classList.remove('is-active');
    outgoing.classList.add('is-exiting');

    currentSlide = targetIndex;
    updateHUD();

    setTimeout(() => {
      outgoing.classList.remove('is-exiting');
      incoming.classList.add('is-active');
      isTransitioning = false;
    }, 135);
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

  window.addEventListener('keydown', (e) => {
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

  // Slide 0: Interactive Selia Square Profile Card
  const seliaStatuses = [
    'STATUS: SEMPRO CLEARED',
    'PROUD LEVEL: 1000%',
    'KEEP SHINING, SELIA!',
    'NEXT: SIDANG AKHIR'
  ];
  let statusIdx = 0;
  seliaProfileCard.addEventListener('click', () => {
    statusIdx = (statusIdx + 1) % seliaStatuses.length;
    seliaStatusChip.textContent = seliaStatuses[statusIdx];
    if (window.checkpointAudio) window.checkpointAudio.playPop(1 + statusIdx * 0.06);
    burstAt(seliaProfileCard, 16, ['#5CE1E6', '#67F2FA', '#FBBF24']);
  });

  // Slide 1: Interactive 3D Isometric Wireframe Cube (Screenshot 1 Style)
  function spinSemproCube() {
    cubeSpinStep += 1;
    const ry = -34 + cubeSpinStep * 90;
    const rx = cubeSpinStep % 2 === 1 ? -18 : -24;
    semproCube.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(4deg)`;
    if (window.checkpointAudio) window.checkpointAudio.playPop(1.05);
    burstAt(semproCubeScene, 16, ['#5CE1E6', '#FBBF24', '#67F2FA']);
  }

  semproCubeScene.addEventListener('click', spinSemproCube);
  semproCubeScene.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      spinSemproCube();
    }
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

  // Slide 2: #1 / #2 / #3 Quest Cards + Rest Recharge Interaction
  let recharged = false;
  document.querySelectorAll('[data-quest-card]').forEach((card, idx) => {
    card.addEventListener('click', () => {
      if (card === restRechargeCard) {
        recharged = !recharged;
        card.classList.toggle('is-activated', recharged);
        restCardStatus.textContent = recharged
          ? '⚡ STAMINA 100% RESTORED!'
          : '⚡ KLIK BUAT RECHARGE';
        restCardThumb.textContent = recharged ? 'FULL' : 'REST';
        if (window.checkpointAudio) {
          recharged ? window.checkpointAudio.playBuff() : window.checkpointAudio.playPop(0.9);
        }
        if (recharged) burstAt(card, 18, ['#5CE1E6', '#67F2FA', '#FBBF24']);
      } else {
        card.classList.toggle('is-activated');
        if (window.checkpointAudio) window.checkpointAudio.playPop(0.95 + idx * 0.08);
        burstAt(card, 12, ['#5CE1E6', '#67F2FA']);
      }
    });
  });

  // Slide 3: #1 / #2 / #3 Equip-able Blessing Buff Cards
  document.querySelectorAll('[data-buff-card]').forEach((card) => {
    card.addEventListener('click', () => {
      const equipped = card.classList.toggle('is-activated');
      const stateEl = card.querySelector('.buff-state-text');
      if (stateEl) {
        stateEl.textContent = equipped ? '✓ BUFF EQUIPPED' : '+ TAP TO EQUIP BUFF';
      }
      if (equipped) {
        if (window.checkpointAudio) window.checkpointAudio.playBuff();
        burstAt(card, 16, ['#5CE1E6', '#FBBF24', '#F3F8FA']);
      } else if (window.checkpointAudio) {
        window.checkpointAudio.playPop(0.88);
      }
    });
  });

  // Slide 4: Fav Person Pinned Message & Square Card
  let isSavedHeart = false;
  heartPinBtn.addEventListener('click', () => {
    isSavedHeart = !isSavedHeart;
    heartPinBtn.classList.toggle('is-solid', isSavedHeart);
    heartPinLabel.textContent = isSavedHeart ? 'TERSIMPAN ✓' : 'SIMPAN PESAN';
    if (window.checkpointAudio) {
      isSavedHeart ? window.checkpointAudio.playHeart() : window.checkpointAudio.playPop(0.9);
    }
    if (isSavedHeart) {
      burstAt(heartPinBtn, 20, ['#5CE1E6', '#FB7185', '#FBBF24']);
    }
  });

  const favNotes = [
    'STILL MY FAV PERSON',
    'KAMU, AKU, DAN KITA',
    'PROUD OF YOU ALWAYS!'
  ];
  let favIdx = 0;
  favPersonCard.addEventListener('click', () => {
    favIdx = (favIdx + 1) % favNotes.length;
    favCardChip.textContent = favNotes[favIdx];
    if (window.checkpointAudio) window.checkpointAudio.playHeart();
    burstAt(favPersonCard, 18, ['#5CE1E6', '#FB7185', '#FBBF24']);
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
    if (window.checkpointAudio) window.checkpointAudio.playPop(0.95);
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
    if (window.checkpointAudio) window.checkpointAudio.playPop(0.88);
    letterModal.classList.remove('is-open');
  }

  openLetterTopBtn.addEventListener('click', openLetterModal);
  openLetterFinalBtn.addEventListener('click', openLetterModal);
  closeLetterBtn.addEventListener('click', closeLetterModal);
  letterModal.addEventListener('click', (e) => {
    if (e.target === letterModal) closeLetterModal();
  });

  // Exact Discord Checkpoint 9-row stepped pixel bitmap numeral renderer (matches "174" & "154")
  const PIXEL_GLYPHS = {
    '0': ['011110','110011','110011','110011','110011','110011','110011','110011','011110'],
    '1': ['0110','1110','0110','0110','0110','0110','0110','0110','0110'],
    '2': ['011110','110011','000011','000110','001100','011000','110000','110011','111111'],
    '4': ['110000','110000','110110','110110','110110','111111','000110','000110','000110'],
    '7': ['111111','110011','000011','000110','001100','001100','001100','001100','001100'],
    '/': ['00001','00011','00010','00110','00100','01100','01000','11000','10000'],
    '%': ['1100001','1100011','0000110','0001100','0001000','0011000','0110011','1100011','1000011'],
    '#': ['0110110','0110110','1111111','0110110','0110110','0110110','1111111','0110110','0110110']
  };

  function hydratePixelStats() {
    document.querySelectorAll('[data-pixel-stat]').forEach((el) => {
      const text = el.getAttribute('data-pixel-stat') || '';
      let xCursor = 0;
      const rects = [];
      for (const ch of text) {
        const grid = PIXEL_GLYPHS[ch];
        if (!grid) continue;
        const w = grid[0].length;
        for (let r = 0; r < grid.length; r++) {
          for (let c = 0; c < w; c++) {
            if (grid[r][c] === '1') {
              rects.push(`<rect x="${xCursor + c}" y="${r}" width="1.03" height="1.03" />`);
            }
          }
        }
        xCursor += w + 2;
      }
      const totalW = Math.max(1, xCursor - 2);
      el.innerHTML = `<svg viewBox="0 0 ${totalW} 9" fill="currentColor" aria-hidden="true" style="height: clamp(3.3rem, 7.2vw, 5.1rem); width: auto; display: block; shape-rendering: crispEdges;">${rects.join('')}</svg>`;
    });
  }

  hydratePixelStats();
  updateHUD();
})();
