/* LAVOS — calm interactions, cinematic GSAP, accessible controls and remembered sound settings */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const gsap = window.gsap;
  const hasGSAP = !!gsap;
  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  // Pixel artist illustration, progressively revealed in the creative studio.
  function drawPixelArtist(canvas, progress = 1, time = 0) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#eee5d4'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d9cfbd'; ctx.fillRect(12, h - 27, w - 24, 2);
    ctx.fillStyle = '#b7a98f'; ctx.fillRect(w - 94, 22, 67, 75);
    ctx.fillStyle = '#fff9eb'; ctx.fillRect(w - 90, 26, 59, 67);
    ctx.fillStyle = '#e7b84f'; ctx.fillRect(w - 82, 39, 10, 10); ctx.fillRect(w - 67, 54, 18, 7); ctx.fillRect(w - 80, 72, 30, 5);
    const pixels = [
      [270,102,6,120,'#8d7048'],[315,102,6,120,'#8d7048'],[285,102,24,6,'#8d7048'],[292,102,6,120,'#a88654'],
      [105,190,48,7,'#8d7048'],[112,197,6,35,'#8d7048'],[142,197,6,35,'#8d7048'],
      [150,202,24,12,'#343638'],[174,196,12,12,'#343638'],[168,174,12,30,'#4b5050'],[144,174,12,30,'#4b5050'],
      [138,126,42,48,'#d7a94f'],[132,138,12,30,'#d7a94f'],[174,138,12,24,'#d7a94f'],
      [150,114,18,12,'#c78d65'],[144,84,30,30,'#c78d65'],[138,78,36,12,'#343638'],[138,84,6,18,'#343638'],[168,84,6,18,'#343638'],
      [144,78,12,6,'#343638'],[162,78,12,6,'#343638'],[174,138,42,9,'#c78d65'],[210,126,24,9,'#c78d65'],[228,120,12,9,'#c78d65'],
      [237,108,4,24,'#a9792c'],[237,105,4,5,'#e7b84f']
    ];
    const count = Math.floor(pixels.length * Math.max(0, Math.min(1, progress)));
    pixels.slice(0, count).forEach(([x,y,pw,ph,color]) => {
      ctx.fillStyle = color;
      ctx.fillRect(x / 360 * w, y / 270 * h, Math.max(2, pw / 360 * w), Math.max(2, ph / 270 * h));
    });
    if (progress > .82) {
      ctx.fillStyle = '#b58a3e';
      [[255,35],[242,62],[104,70],[202,45]].forEach(([x,y], i) => {
        const pulse = Math.sin(time * .004 + i) * 2;
        ctx.fillRect((x + pulse) / 360 * w, y / 270 * h, 4, 4);
      });
    }
  }

  // LAVOS REFERENCE LOADER — 3D orb, orbit rings and progressive pixel-art drawing.
  // Loading progress remains tied to page resources and keeps the longer cinematic entrance.
  (() => {
    const loader = $('.page-loader');
    if (!loader) {
      document.documentElement.classList.add('motion-ready');
      return;
    }

    const canvas = $('.loader-canvas', loader);
    const content = $('.loader-content', loader);
    const artboard = $('.loader-artboard', loader);
    const orbWrap = $('.loader-3d-wrap', loader);
    const orbitRings = $$('.loader-orbit', loader);
    const wordmark = $('.loader-wordmark', loader);
    const captionElements = [
      $('.loader-caption', loader),
      $('.loader-subcaption', loader),
      $('.loader-topline', loader),
      $('.loader-bottomline', loader)
    ].filter(Boolean);
    const progressFill = $('.loader-progress-fill', loader);
    const statusNode = $('.loader-status', loader);
    const sweep = $('.loader-sweep', loader);
    const flare = $('.loader-flare', loader);

    const startedAt = performance.now();
    const minimumSceneTime = reduceMotion ? 900 : 5600;
    const imageAssets = [...document.images].filter(image => image.loading !== 'lazy');
    let imagesDone = imageAssets.filter(image => image.complete).length;
    let fontsDone = !document.fonts;
    let windowDone = document.readyState === 'complete';
    let displayProgress = 0;
    let finished = false;
    let exitStarted = false;
    let checkProgress = null;
    let exitTimer = null;

    loader.classList.add('is-active');
    loader.setAttribute('aria-hidden', 'false');
    if (canvas) drawPixelArtist(canvas, 0, performance.now());

    const totalUnits = Math.max(1, imageAssets.length + 2);
    const resourcesReady = () => imagesDone >= imageAssets.length && fontsDone && windowDone;

    // Intro animation is isolated to loader elements; it does not touch the site animation timelines.
    if (hasGSAP && !reduceMotion) {
      gsap.config({ nullTargetWarn: false });
      if (content) gsap.set(content, { transformPerspective: 1100, transformOrigin: '50% 55%' });
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (orbitRings.length) {
        intro.fromTo(orbitRings, { scale: .35, opacity: 0, rotation: -35 }, {
          scale: 1, opacity: 1, rotation: 0, duration: 1.05, stagger: .12, ease: 'expo.out'
        });
      }
      if (orbWrap) {
        intro.fromTo(orbWrap, { scale: .25, rotateX: -45, rotateY: 80, opacity: 0 }, {
          scale: 1, rotateX: 0, rotateY: 0, opacity: 1, duration: 1.05, ease: 'back.out(1.8)'
        }, '-=.68');
      }
      if (content) {
        intro.fromTo(content, { y: 38, scale: .94, opacity: 0, rotateX: 8, filter: 'blur(12px)' }, {
          y: 0, scale: 1, opacity: 1, rotateX: 0, filter: 'blur(0px)', duration: .9, ease: 'power4.out'
        }, '-=.62');
      }
      if (artboard) {
        intro.fromTo(artboard, { clipPath: 'inset(50% 50% 50% 50%)', rotateX: 22, scale: .92 }, {
          clipPath: 'inset(0% 0% 0% 0%)', rotateX: 0, scale: 1, duration: .85, ease: 'expo.out'
        }, '-=.48');
      }
      if (wordmark) {
        intro.fromTo(wordmark, { letterSpacing: '.65em', opacity: 0, y: 18 }, {
          letterSpacing: '.22em', opacity: 1, y: 0, duration: .7, ease: 'power3.out'
        }, '-=.4');
      }
      if (captionElements.length) {
        intro.fromTo(captionElements, { y: 12, opacity: 0 }, {
          y: 0, opacity: 1, stagger: .09, duration: .42
        }, '-=.35');
      }
      if (sweep) {
        gsap.to(sweep, { xPercent: 125, opacity: .8, duration: .95, delay: 2.25, ease: 'power2.inOut' });
      }
      if (flare) {
        gsap.to(flare, { opacity: .75, scale: 1.4, duration: 1.5, repeat: 1, yoyo: true, ease: 'sine.inOut' });
      }
    }

    function updateProgress() {
      const elapsed = performance.now() - startedAt;
      const completeUnits = imagesDone + (fontsDone ? 1 : 0) + (windowDone ? 1 : 0);
      const actualProgress = Math.floor((completeUnits / totalUnits) * 100);
      const pacedProgress = Math.min(94, Math.floor((elapsed / minimumSceneTime) * 94));
      const nextProgress = resourcesReady() && elapsed >= minimumSceneTime
        ? 100
        : Math.min(actualProgress, pacedProgress, 94);

      displayProgress = Math.max(displayProgress, nextProgress);
      if (progressFill) progressFill.style.transform = `scaleX(${displayProgress / 100})`;
      if (canvas) drawPixelArtist(canvas, displayProgress / 100, performance.now());
      if (statusNode) {
        statusNode.textContent = displayProgress >= 100 ? 'READY TO ENTER' :
          displayProgress >= 80 ? 'ALMOST READY' :
          displayProgress >= 55 ? 'DRAWING THE NEXT CHAPTER' :
          displayProgress >= 25 ? 'SETTING THE SCENE' :
          'PREPARING EXPERIENCE';
      }
    }

    imageAssets.forEach(image => {
      if (image.complete) return;
      const settle = () => {
        imagesDone = Math.min(imageAssets.length, imagesDone + 1);
        updateProgress();
      };
      image.addEventListener('load', settle, { once: true });
      image.addEventListener('error', settle, { once: true });
    });

    if (!windowDone) {
      window.addEventListener('load', () => {
        windowDone = true;
        updateProgress();
      }, { once: true });
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        fontsDone = true;
        updateProgress();
      }).catch(() => {
        fontsDone = true;
        updateProgress();
      });
    }

    function cleanup() {
      if (finished) return;
      finished = true;
      if (checkProgress) window.clearInterval(checkProgress);
      if (exitTimer) window.clearTimeout(exitTimer);
      if (hasGSAP) gsap.killTweensOf([loader, content, sweep, flare].filter(Boolean));
      document.documentElement.classList.add('motion-ready');
      loader.remove();
    }

    function finishWhenReady() {
      if (exitStarted || displayProgress < 100) return;
      exitStarted = true;
      exitTimer = window.setTimeout(() => {
        if (finished) return;
        if (hasGSAP && !reduceMotion) {
          const exit = gsap.timeline({ onComplete: cleanup });
          if (content) exit.to(content, { y: -28, scale: .96, opacity: 0, filter: 'blur(7px)', duration: .48, ease: 'power3.in' });
          exit.to(loader, { clipPath: 'inset(0 0 100% 0)', duration: .88, ease: 'expo.inOut' }, content ? '-=.08' : 0);
        } else {
          loader.classList.add('is-exiting');
          window.setTimeout(cleanup, reduceMotion ? 120 : 820);
        }
      }, 520);
      if (checkProgress) window.clearInterval(checkProgress);
    }

    updateProgress();
    checkProgress = window.setInterval(() => {
      updateProgress();
      finishWhenReady();
    }, 65);
    finishWhenReady();
  })();

  // Page entrance and varied scroll reveals. No nav translation: nav buttons stay anchored.
  if (hasGSAP && !reduceMotion) {
    gsap.from('.site-header', { opacity: 0, filter: 'blur(7px)', duration: .72, delay: .18, ease: 'power2.out' });
    gsap.from('.logo-title', { opacity: 0, scale: .92, duration: .55, delay: .3, ease: 'back.out(1.5)' });
    gsap.from('.main-nav a', { opacity: 0, scale: .82, stagger: .055, duration: .42, delay: .36, ease: 'back.out(1.8)' });
    const hero = $('.hero-card,.content-card,.gallery-section,.contact-section');
    if (hero) gsap.from(hero, { y: 24, opacity: 0, filter: 'blur(4px)', duration: .8, delay: .28, ease: 'power3.out' });

    const revealGroups = [
      ['.info-card', { y: 42, rotateX: 7, opacity: 0 }],
      ['.skill-box', { y: 28, rotateY: -9, scale: .96, opacity: 0 }],
      ['.gallery-card', { y: 34, rotateZ: i => i % 2 ? 1.3 : -1.3, scale: .96, opacity: 0 }],
      ['.contact-card', { y: 24, scale: .97, opacity: 0 }],
      ['.quote-banner,.disclaimer-banner', { clipPath: 'inset(0 0 100% 0)', opacity: .35 }],
      ['.about-values>div', { y: 18, scale: .94, opacity: 0 }]
    ];
    revealGroups.forEach(([selector, from]) => $$(selector).forEach((element, index) => {
      const initial = { ...from };
      if (typeof initial.rotateZ === 'function') initial.rotateZ = initial.rotateZ(index);
      gsap.fromTo(element, initial, {
        y: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1, opacity: 1,
        clipPath: 'inset(0 0 0% 0)', duration: .72, delay: index * .035,
        ease: 'power3.out', clearProps: 'opacity,clipPath',
        scrollTrigger: window.ScrollTrigger ? { trigger: element, start: 'top 91%', once: true } : undefined
      });
    }));

    // 3D tilt only on precise-pointer devices; touch layouts remain still and readable.
    if (finePointer) {
      $$('.info-card,.skill-box,.gallery-card,.contact-card,.about-values>div,.pixel-workspace').forEach(card => {
        card.addEventListener('pointermove', event => {
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - .5;
          const y = (event.clientY - rect.top) / rect.height - .5;
          gsap.to(card, { rotateY: x * 5.5, rotateX: -y * 5, transformPerspective: 950, duration: .32, ease: 'power2.out', overwrite: true });
        });
        card.addEventListener('pointerleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: .65, ease: 'elastic.out(1,.6)', overwrite: true }));
      });
    }
    const progress = document.createElement('div');
    progress.className = 'scroll-progress'; progress.setAttribute('aria-hidden', 'true'); document.body.appendChild(progress);
    if (window.ScrollTrigger) gsap.to(progress, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .4 } });
    $$('.blob').forEach((element, index) => gsap.to(element, { x: index ? -22 : 24, y: index ? 18 : -20, scale: 1.08, duration: 9 + index * 2, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    const scene = $('.lavos-3d-scene');
    if (scene) {
      gsap.to('.lavos-3d-orb', { rotateY: 360, rotateX: 18, duration: 17, repeat: -1, ease: 'none' });
      gsap.to('.scene-ring-a', { rotateZ: 360, duration: 23, repeat: -1, ease: 'none' });
      gsap.to('.scene-ring-b', { rotateZ: -360, duration: 29, repeat: -1, ease: 'none' });
      if (finePointer) window.addEventListener('pointermove', event => {
        const x = event.clientX / window.innerWidth - .5;
        const y = event.clientY / window.innerHeight - .5;
        gsap.to(scene, { x: x * 13, y: y * 10, duration: 1.1, ease: 'power2.out', overwrite: true });
      }, { passive: true });
    }
  }

  // Studio pixel canvas reveal.
  const studioCanvas = $('#pixelCanvas');
  if (studioCanvas) {
    if (hasGSAP && !reduceMotion) {
      const state = { progress: 0 };
      gsap.to(state, { progress: 1, duration: 2.3, delay: .25, ease: 'power2.inOut', onUpdate: () => drawPixelArtist(studioCanvas, state.progress, performance.now()), scrollTrigger: window.ScrollTrigger ? { trigger: studioCanvas, start: 'top 90%', once: true } : undefined });
    } else drawPixelArtist(studioCanvas, 1, 0);
  }

  // Original Web Audio sound design with a remembered ON/OFF preference.
  const SOUND_STORAGE_KEY = 'lavos-sound-preference';
  const soundButton = $('.sound-toggle');
  const readSoundPreference = () => {
    try { return localStorage.getItem(SOUND_STORAGE_KEY) === 'on'; }
    catch (_) { return false; }
  };
  const saveSoundPreference = value => {
    try { localStorage.setItem(SOUND_STORAGE_KEY, value ? 'on' : 'off'); }
    catch (_) { /* Storage can be unavailable in private or restricted contexts. */ }
  };

  let audioContext = null;
  let masterGain = null;
  let soundCompressor = null;
  let soundActive = false;
  let soundEnabled = readSoundPreference();
  let melodyTimer = null;
  let activationPromise = null;

  function updateSoundButton(message) {
    if (!soundButton) return;
    soundButton.classList.toggle('is-playing', soundActive);
    soundButton.classList.toggle('is-enabled', soundEnabled);
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
    soundButton.setAttribute('aria-label', soundEnabled ? 'Matikan backsound' : 'Aktifkan backsound');
    const label = $('.sound-label', soundButton);
    if (label) label.textContent = message || (soundEnabled ? 'SOUND ON' : 'SOUND OFF');
    soundButton.title = soundEnabled
      ? (soundActive ? 'Backsound aktif — klik untuk mematikan' : 'Backsound disimpan ON — browser mungkin menunggu interaksi')
      : 'Backsound mati — klik untuk mengaktifkan';
  }

  function createSoundEngine() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) throw new Error('Web Audio tidak didukung browser ini.');
    if (audioContext) return;

    audioContext = new AudioCtor();
    masterGain = audioContext.createGain();
    soundCompressor = audioContext.createDynamicsCompressor();
    soundCompressor.threshold.value = -22;
    soundCompressor.knee.value = 18;
    soundCompressor.ratio.value = 3.5;
    soundCompressor.attack.value = .008;
    soundCompressor.release.value = .22;
    masterGain.gain.value = 0;
    masterGain.connect(soundCompressor);
    soundCompressor.connect(audioContext.destination);

    // A warm, layered ambient chord. The higher master level makes it easier to hear,
    // while the compressor keeps peaks controlled on laptop and phone speakers.
    const chord = [110, 146.83, 196, 261.63, 329.63];
    chord.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const filter = audioContext.createBiquadFilter();
      oscillator.type = index < 2 ? 'sine' : 'triangle';
      oscillator.frequency.value = frequency;
      oscillator.detune.value = index % 2 ? -3 : 2;
      filter.type = 'lowpass';
      filter.frequency.value = index < 2 ? 720 : 1250;
      gain.gain.value = [.14, .12, .10, .075, .045][index];
      oscillator.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      oscillator.start();
    });
  }

  function startMelody() {
    if (melodyTimer) return;
    const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 392];
    let step = 0;
    melodyTimer = window.setInterval(() => {
      if (!soundActive || !audioContext || audioContext.state !== 'running') return;
      const time = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      const filter = audioContext.createBiquadFilter();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(melody[step++ % melody.length], time);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, time);
      envelope.gain.setValueAtTime(.0001, time);
      envelope.gain.exponentialRampToValueAtTime(.085, time + .035);
      envelope.gain.exponentialRampToValueAtTime(.0001, time + .95);
      oscillator.connect(filter);
      filter.connect(envelope);
      envelope.connect(masterGain);
      oscillator.start(time);
      oscillator.stop(time + 1);
    }, 1150);
  }

  async function activateSound() {
    if (!soundEnabled || soundActive) return soundActive;
    if (activationPromise) return activationPromise;

    activationPromise = (async () => {
      try {
        createSoundEngine();
        if (audioContext.state !== 'running') await audioContext.resume();
        if (audioContext.state !== 'running') {
          updateSoundButton('SOUND ON');
          return false;
        }

        const now = audioContext.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        masterGain.gain.linearRampToValueAtTime(.72, now + 1.1);
        soundActive = true;
        updateSoundButton('SOUND ON');
        startMelody();
        return true;
      } catch (error) {
        console.warn('Lavos audio:', error);
        soundActive = false;
        updateSoundButton(soundEnabled ? 'SOUND ON' : 'SOUND OFF');
        return false;
      } finally {
        activationPromise = null;
      }
    })();
    return activationPromise;
  }

  function deactivateSound() {
    soundEnabled = false;
    saveSoundPreference(false);
    if (audioContext && masterGain) {
      const now = audioContext.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0, now, .14);
    }
    soundActive = false;
    if (melodyTimer) {
      window.clearInterval(melodyTimer);
      melodyTimer = null;
    }
    updateSoundButton('SOUND OFF');
  }

  async function toggleSound() {
    if (soundEnabled) {
      deactivateSound();
      return;
    }
    soundEnabled = true;
    saveSoundPreference(true);
    updateSoundButton('SOUND ON');
    await activateSound();
  }

  soundButton?.addEventListener('click', toggleSound);
  updateSoundButton();

  // Attempt autoplay on every page when the saved preference is ON.
  // Browsers may block audible autoplay until the visitor interacts with the page;
  // these listeners resume the already-enabled sound on that first interaction.
  if (soundEnabled) activateSound();
  const resumeSavedSound = () => {
    if (soundEnabled && !soundActive) activateSound();
  };
  window.addEventListener('pointerdown', resumeSavedSound, { passive: true });
  window.addEventListener('keydown', resumeSavedSound);
  window.addEventListener('touchstart', resumeSavedSound, { passive: true });

  function playSfx(kind = 'tap') {
    if (!soundEnabled || !soundActive || !audioContext || audioContext.state !== 'running') return;
    const presets = {
      tap: { notes: [660, 880], duration: .09, volume: .05, wave: 'sine' },
      nav: { notes: [523.25, 659.25, 783.99], duration: .16, volume: .062, wave: 'sine' },
      loader: { notes: [392, 523.25, 659.25, 783.99], duration: .62, volume: .08, wave: 'sine' },
      hover: { notes: [880], duration: .045, volume: .018, wave: 'triangle' },
      sparkle: { notes: [987.77, 1318.51], duration: .18, volume: .05, wave: 'sine' }
    };
    const preset = presets[kind] || presets.tap;
    const now = audioContext.currentTime;
    preset.notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      const filter = audioContext.createBiquadFilter();
      const start = now + index * (kind === 'loader' ? .12 : .026);
      oscillator.type = preset.wave;
      oscillator.frequency.setValueAtTime(frequency, start);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, start);
      envelope.gain.setValueAtTime(.0001, start);
      envelope.gain.exponentialRampToValueAtTime(preset.volume, start + .012);
      envelope.gain.exponentialRampToValueAtTime(.0001, start + preset.duration);
      oscillator.connect(filter);
      filter.connect(envelope);
      envelope.connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + preset.duration + .025);
    });
  }

  // Nav micro-burst: small sparkles around the button, without moving its position.
  function burst(target) {
    if (!target || reduceMotion) return;
    const rect = target.getBoundingClientRect();
    const host = target.closest('.main-nav') || target;
    const hostRect = host.getBoundingClientRect();
    for (let index = 0; index < 7; index++) {
      const particle = document.createElement('i'); particle.className = 'nav-particle';
      particle.style.left = `${rect.left - hostRect.left + rect.width / 2}px`;
      particle.style.top = `${rect.top - hostRect.top + rect.height / 2}px`;
      host.appendChild(particle);
      const angle = Math.PI * 2 * index / 7;
      const distance = 16 + Math.random() * 14;
      if (hasGSAP) gsap.to(particle, { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, scale: 0, opacity: 0, duration: .48, ease: 'power2.out', onComplete: () => particle.remove() });
      else { particle.style.transform = `translate(${Math.cos(angle)*distance}px,${Math.sin(angle)*distance}px) scale(0)`; setTimeout(() => particle.remove(), 500); }
    }
  }
  $$('.main-nav a').forEach(link => {
    link.addEventListener('pointerdown', () => { playSfx('nav'); burst(link); });
    link.addEventListener('mouseenter', () => playSfx('hover'));
  });
  $$('button:not(.sound-toggle),.text-link,.img-placeholder').forEach(control => {
    control.addEventListener('pointerdown', () => playSfx('tap'));
  });

  // Native details accordions with clear state feedback.
  $$('details').forEach(detail => detail.addEventListener('toggle', () => {
    if (detail.open) playSfx('sparkle');
  }));

  // Gallery category filter.
  const filterButtons = $$('.filter-btn');
  const galleryCards = $$('.gallery-card[data-category]');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(item => { const selected = item === button; item.classList.toggle('is-active', selected); item.setAttribute('aria-pressed', String(selected)); });
    galleryCards.forEach((card, index) => {
      const show = filter === 'all' || card.dataset.category === filter;
      if (hasGSAP && !reduceMotion) {
        if (show) {
          card.hidden = false;
          gsap.fromTo(card, { opacity: 0, y: 12, scale: .98 }, { opacity: 1, y: 0, scale: 1, duration: .32, delay: index * .035, ease: 'power2.out' });
        } else { gsap.to(card, { opacity: 0, y: 8, duration: .18, onComplete: () => { card.hidden = true; } }); }
      } else card.hidden = !show;
    });
  }));

  // Copy-to-clipboard buttons on the contact page.
  $$('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const value = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      const original = button.textContent; button.textContent = 'Tersalin ✓'; button.classList.add('copied'); playSfx('sparkle');
      setTimeout(() => { button.textContent = original; button.classList.remove('copied'); }, 1600);
    } catch {
      button.textContent = 'Salin manual';
      setTimeout(() => { button.textContent = 'Salin kontak'; }, 1600);
    }
  }));

  // Back-to-top control.
  const topButton = $('.back-to-top');
  if (topButton) {
    const updateTopButton = () => topButton.classList.toggle('visible', window.scrollY > 420);
    window.addEventListener('scroll', updateTopButton, { passive: true }); updateTopButton();
    topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
  }

  // Accessible lightbox.
  window.openLightbox = container => {
    const image = container?.querySelector('img');
    const modal = $('#lightbox'), preview = $('#lightbox-img');
    if (!image || !modal || !preview) return;
    preview.src = image.src; preview.alt = image.alt;
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    playSfx('sparkle');
    if (hasGSAP && !reduceMotion) gsap.fromTo(preview, { scale: .86, y: 18, opacity: 0, rotate: -.7 }, { scale: 1, y: 0, opacity: 1, rotate: 0, duration: .45, ease: 'back.out(1.25)' });
  };
  window.closeLightbox = () => {
    const modal = $('#lightbox'); if (!modal?.classList.contains('open')) return;
    const finish = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };
    if (hasGSAP && !reduceMotion) gsap.to(modal, { opacity: 0, duration: .2, onComplete: () => { finish(); gsap.set(modal, { clearProps: 'opacity' }); } });
    else finish();
  };
  $$('.img-placeholder[role="button"]').forEach(item => item.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); window.openLightbox(item); }
  }));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') window.closeLightbox?.(); });
})();
