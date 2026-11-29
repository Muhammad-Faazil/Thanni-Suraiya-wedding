/**
 * Royal Grace Wedding Invitation Interaction Logic
 * 100% Faithful Recreation of Zareqia "Royal Grace"
 */

document.addEventListener('DOMContentLoaded', () => {
  // ---------------------------------------------------------------------------
  // 1. Elements
  // ---------------------------------------------------------------------------
  const heroVideo = document.getElementById('heroVideo');
  const tapHint = document.getElementById('tapHint');
  const coupleOverlay = document.getElementById('coupleOverlay');
  const scrollIndicator = document.getElementById('scrollIndicator');
  const bgMusic = document.getElementById('bgMusic');
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicIconOn = document.getElementById('musicIconOn');
  const musicIconOff = document.getElementById('musicIconOff');
  const heroSection = document.getElementById('heroSection');

  const HERO_REVEAL_DELAY_MS = 6000; // Exactly 6 seconds of actual video playback before hero text reveal
  const SCROLL_UNLOCK_DELAY_MS = 8000; // Exactly 8 seconds of actual video playback before scrolling unlocks
  let isStarting = false;
  let hasStarted = false;
  let hasRevealedHero = false;
  let hasUnlockedScroll = false;
  let hasCompletedVideo = false;

  let accumulatedPlaybackMs = 0;
  let playbackSegmentStartTime = null;
  let heroRevealTimerId = null;
  let scrollUnlockTimerId = null;

  // ---------------------------------------------------------------------------
  // 2. Video Opening Sequence, Timed Hero Reveal (6s) & Scroll Unlock (8s)
  // ---------------------------------------------------------------------------

  /**
   * Reveal the hero text overlay (names, intro, bio) smoothly at 6.0s of actual playback.
   * Video continues playing uninterrupted until completion.
   */
  const revealHeroText = () => {
    if (hasRevealedHero) return;
    hasRevealedHero = true;

    if (heroRevealTimerId) {
      clearTimeout(heroRevealTimerId);
      heroRevealTimerId = null;
    }

    if (coupleOverlay) {
      coupleOverlay.classList.add('revealed');
    }
  };

  /**
   * Unlock normal page scrolling and show the scroll indicator at 8.0s of actual playback.
   * Video continues playing uninterrupted in the background.
   */
  const unlockPageScroll = () => {
    if (hasUnlockedScroll) return;
    hasUnlockedScroll = true;

    if (scrollUnlockTimerId) {
      clearTimeout(scrollUnlockTimerId);
      scrollUnlockTimerId = null;
    }

    // Unlock page scrolling for the main invitation body
    document.body.classList.remove('locked');

    // Reveal scroll indicator to invite exploring the rest of the invitation
    if (scrollIndicator) {
      scrollIndicator.classList.add('revealed');
    }
  };

  /**
   * Finalize the opening sequence when the video finishes (~10.0s):
   * - Ensures hero text is revealed if not already
   * - Ensures scrolling is unlocked if not already
   * - Pauses video cleanly on final frame
   * - Sets stage background
   */
  const onVideoComplete = () => {
    if (hasCompletedVideo) return;
    hasCompletedVideo = true;

    // Safety checks: ensure hero text is revealed and scrolling unlocked
    revealHeroText();
    unlockPageScroll();

    // Cleanly pause video on its final frame
    try {
      heroVideo.pause();
    } catch (_) {}

    // Lock stage background on heroSection
    heroSection.style.backgroundImage = "url('assets/images/hero-end-frame.jpg')";
  };

  /**
   * Pause playback timer accumulation during video buffering, stalls, or pauses.
   */
  const pausePlaybackTimer = () => {
    if (playbackSegmentStartTime !== null) {
      const elapsed = performance.now() - playbackSegmentStartTime;
      accumulatedPlaybackMs += elapsed;
      playbackSegmentStartTime = null;
    }

    if (heroRevealTimerId) {
      clearTimeout(heroRevealTimerId);
      heroRevealTimerId = null;
    }
    if (scrollUnlockTimerId) {
      clearTimeout(scrollUnlockTimerId);
      scrollUnlockTimerId = null;
    }
  };

  /**
   * Resume playback timer accumulation when actual playback begins or resumes.
   */
  const resumePlaybackTimer = () => {
    // If media timeline has already passed milestones, trigger immediately
    if (!hasRevealedHero && (heroVideo.currentTime >= 6.0 || accumulatedPlaybackMs >= HERO_REVEAL_DELAY_MS)) {
      revealHeroText();
    }
    if (!hasUnlockedScroll && (heroVideo.currentTime >= 8.0 || accumulatedPlaybackMs >= SCROLL_UNLOCK_DELAY_MS)) {
      unlockPageScroll();
    }

    if (playbackSegmentStartTime === null) {
      playbackSegmentStartTime = performance.now();

      if (!hasRevealedHero) {
        const remainingHeroMs = Math.max(0, HERO_REVEAL_DELAY_MS - accumulatedPlaybackMs);
        if (heroRevealTimerId) clearTimeout(heroRevealTimerId);
        heroRevealTimerId = setTimeout(() => {
          revealHeroText();
        }, remainingHeroMs);
      }

      if (!hasUnlockedScroll) {
        const remainingScrollMs = Math.max(0, SCROLL_UNLOCK_DELAY_MS - accumulatedPlaybackMs);
        if (scrollUnlockTimerId) clearTimeout(scrollUnlockTimerId);
        scrollUnlockTimerId = setTimeout(() => {
          unlockPageScroll();
        }, remainingScrollMs);
      }
    }
  };

  const showRetryOption = (message = 'Tap to retry opening') => {
    if (hasCompletedVideo) return;
    isStarting = false;
    hasStarted = false;

    pausePlaybackTimer();
    accumulatedPlaybackMs = 0;
    playbackSegmentStartTime = null;

    if (tapHint) {
      tapHint.classList.remove('hidden');
      tapHint.classList.add('retry');
    }
    const promptText = document.getElementById('tapPromptText');
    if (promptText) {
      promptText.textContent = message;
    }
  };

  const handlePlaybackFailureRecovery = (message) => {
    showRetryOption(message);
    // Sensible recovery behavior: ensure user is not permanently locked out if playback fails
    revealHeroText();
    unlockPageScroll();
  };

  const startInvitation = () => {
    if (isStarting || hasStarted || hasCompletedVideo) return;
    isStarting = true;

    // Reset playback timer state for fresh start or retry
    accumulatedPlaybackMs = 0;
    playbackSegmentStartTime = null;
    if (heroRevealTimerId) {
      clearTimeout(heroRevealTimerId);
      heroRevealTimerId = null;
    }
    if (scrollUnlockTimerId) {
      clearTimeout(scrollUnlockTimerId);
      scrollUnlockTimerId = null;
    }

    // Hide opening tap hint immediately
    if (tapHint) {
      tapHint.classList.add('hidden');
      tapHint.classList.remove('retry');
    }

    // Configure inline muted playback for iOS Safari & Android
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    heroVideo.playsInline = true;
    heroVideo.setAttribute('playsinline', '');
    heroVideo.setAttribute('webkit-playsinline', '');
    heroVideo.currentTime = 0;

    // Play background audio within user interaction gesture
    if (bgMusic) {
      bgMusic.volume = 0.7;
      bgMusic.play().then(() => {
        updateMusicIcons(false);
      }).catch((err) => {
        console.log('Audio autoplay waiting for user interaction:', err);
        updateMusicIcons(true);
      });
    }

    // Start video playback directly within the user gesture
    try {
      const playPromise = heroVideo.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          // Playback promise resolved; 'playing' event will trigger timer
        }).catch((err) => {
          console.warn('Video play promise rejected:', err);
          handlePlaybackFailureRecovery('Tap to retry opening');
        });
      }
    } catch (err) {
      console.warn('Video play exception:', err);
      handlePlaybackFailureRecovery('Tap to retry opening');
    }
  };

  // Video event listeners for strict timing and playback tracking
  heroVideo.addEventListener('playing', () => {
    hasStarted = true;
    isStarting = false;
    resumePlaybackTimer();
  });

  heroVideo.addEventListener('pause', () => {
    pausePlaybackTimer();
  });

  heroVideo.addEventListener('waiting', () => {
    pausePlaybackTimer();
  });

  heroVideo.addEventListener('stalled', () => {
    pausePlaybackTimer();
  });

  heroVideo.addEventListener('timeupdate', () => {
    // Media time check as synchronization guard
    if (!hasRevealedHero && heroVideo.currentTime >= 6.0) {
      revealHeroText();
    }
    if (!hasUnlockedScroll && heroVideo.currentTime >= 8.0) {
      unlockPageScroll();
    }
    // Completion safeguard if browser skips or delays 'ended' event near 10s
    if (!hasCompletedVideo && heroVideo.duration && heroVideo.currentTime >= heroVideo.duration - 0.15) {
      onVideoComplete();
    }
  });

  // Video error handling - shows retry option and ensures page is not permanently locked
  heroVideo.addEventListener('error', (e) => {
    console.warn('heroVideo error event:', e);
    if (!hasCompletedVideo) {
      handlePlaybackFailureRecovery('Tap to retry opening');
    }
  });

  // Final completion when video reaches the end
  heroVideo.addEventListener('ended', () => {
    onVideoComplete();
  });

  // User interaction triggers
  const handleUserTrigger = (e) => {
    if (isStarting || hasStarted || hasCompletedVideo) return;
    startInvitation();
  };

  heroSection.addEventListener('click', handleUserTrigger);
  heroSection.addEventListener('touchend', (e) => {
    if (!isStarting && !hasStarted && !hasCompletedVideo) {
      handleUserTrigger(e);
    }
  });

  if (tapHint) {
    tapHint.addEventListener('click', (e) => {
      e.stopPropagation();
      handleUserTrigger(e);
    });
    tapHint.addEventListener('touchend', (e) => {
      e.stopPropagation();
      handleUserTrigger(e);
    });
  }

  // Support keyboard interaction (Enter or Space)
  const handleKeyTrigger = (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      handleUserTrigger(e);
    }
  };
  heroSection.addEventListener('keydown', handleKeyTrigger);
  if (tapHint) {
    tapHint.addEventListener('keydown', handleKeyTrigger);
  }

  // Clicking scroll indicator smoothly jumps to welcome section
  scrollIndicator.addEventListener('click', (e) => {
    e.stopPropagation();
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth'
    });
  });

  // ---------------------------------------------------------------------------
  // 3. Background Music Controls
  // ---------------------------------------------------------------------------
  function updateMusicIcons(isMuted) {
    if (isMuted) {
      musicIconOn.style.display = 'none';
      musicIconOff.style.display = 'block';
      musicToggleBtn.classList.add('muted');
    } else {
      musicIconOn.style.display = 'block';
      musicIconOff.style.display = 'none';
      musicToggleBtn.classList.remove('muted');
    }
  }

  musicToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!hasStarted) {
      startInvitation();
      return;
    }

    if (bgMusic.paused) {
      bgMusic.play().then(() => {
        updateMusicIcons(false);
      }).catch(() => {});
    } else {
      bgMusic.pause();
      updateMusicIcons(true);
    }
  });

  // Auto-pause audio if page loses focus
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !bgMusic.paused) {
      bgMusic.pause();
      updateMusicIcons(true);
    }
  });

  // ---------------------------------------------------------------------------
  // 4. Three Circular Date Scratch Cards (HTML5 Canvas)
  // ---------------------------------------------------------------------------
  const initScratchCards = () => {
    const cardBoxes = document.querySelectorAll('.date-card-box');
    if (!cardBoxes.length) return;

    // Render solid uniform dark olive green scratch coating matching the Save the Date button
    const drawCardSurface = (canvas) => {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      ctx.save();
      ctx.clearRect(0, 0, w, h);

      // Clip drawing strictly to the circle
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
      ctx.clip();

      // Solid, uniform dark olive green surface
      ctx.fillStyle = '#40563A';
      ctx.fillRect(0, 0, w, h);

      ctx.restore();
    };

    // Initialize individual scratch card
    const setupCard = (cardBox) => {
      const canvas = cardBox.querySelector('.date-card-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      drawCardSurface(canvas);

      let isDrawing = false;
      let lastPoint = null;
      let scratchesCount = 0;
      let isRevealedState = false;

      const getCoords = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        return {
          x: (clientX - rect.left) * (w / rect.width),
          y: (clientY - rect.top) * (h / rect.height),
        };
      };

      const checkClearedPercent = () => {
        if (isRevealedState) return;
        try {
          const imageData = ctx.getImageData(0, 0, w, h);
          const data = imageData.data;
          let transparentInsideCircle = 0;
          let totalSampledInsideCircle = 0;
          const stride = 16;
          const cx = w / 2;
          const cy = h / 2;
          const rSq = (w / 2) * (w / 2);

          for (let i = 3; i < data.length; i += stride * 4) {
            const pixelIndex = (i - 3) / 4;
            const px = pixelIndex % w;
            const py = Math.floor(pixelIndex / w);
            const dx = px - cx;
            const dy = py - cy;
            if (dx * dx + dy * dy <= rSq) {
              totalSampledInsideCircle++;
              if (data[i] === 0) {
                transparentInsideCircle++;
              }
            }
          }

          if (totalSampledInsideCircle > 0) {
            const percent = (transparentInsideCircle / totalSampledInsideCircle) * 100;
            if (percent >= 50) {
              isRevealedState = true;
              canvas.classList.add('revealed');
            }
          }
        } catch (e) {}
      };

      const scratch = (x, y, prev) => {
        if (isRevealedState) return;
        ctx.globalCompositeOperation = 'destination-out';

        if (prev) {
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(x, y);
          ctx.lineWidth = 48;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(x, y, 24, 0, Math.PI * 2);
        ctx.fill();

        scratchesCount++;
        if (scratchesCount % 10 === 0) {
          checkClearedPercent();
        }
      };

      const startScratch = (clientX, clientY) => {
        isDrawing = true;
        lastPoint = getCoords(clientX, clientY);
        scratch(lastPoint.x, lastPoint.y, null);
      };

      const moveScratch = (clientX, clientY) => {
        if (!isDrawing) return;
        const current = getCoords(clientX, clientY);
        scratch(current.x, current.y, lastPoint);
        lastPoint = current;
      };

      const endScratch = () => {
        if (!isDrawing) return;
        isDrawing = false;
        lastPoint = null;
        checkClearedPercent();
      };

      // Pointer events for unified Mouse, Stylus, and Touch support
      if (window.PointerEvent) {
        canvas.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
          startScratch(e.clientX, e.clientY);
        });

        canvas.addEventListener('pointermove', (e) => {
          if (isDrawing) {
            e.preventDefault();
            moveScratch(e.clientX, e.clientY);
          }
        });

        const handlePointerEnd = (e) => {
          if (isDrawing) {
            endScratch();
            try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
          }
        };

        canvas.addEventListener('pointerup', handlePointerEnd);
        canvas.addEventListener('pointercancel', handlePointerEnd);
      } else {
        // Fallback for older browsers
        canvas.addEventListener('mousedown', (e) => {
          startScratch(e.clientX, e.clientY);
        });
        window.addEventListener('mousemove', (e) => {
          if (isDrawing) moveScratch(e.clientX, e.clientY);
        });
        window.addEventListener('mouseup', endScratch);

        canvas.addEventListener('touchstart', (e) => {
          e.preventDefault();
          if (e.touches.length > 0) {
            startScratch(e.touches[0].clientX, e.touches[0].clientY);
          }
        }, { passive: false });

        canvas.addEventListener('touchmove', (e) => {
          if (isDrawing && e.touches.length > 0) {
            e.preventDefault();
            moveScratch(e.touches[0].clientX, e.touches[0].clientY);
          }
        }, { passive: false });

        window.addEventListener('touchend', endScratch);
        window.addEventListener('touchcancel', endScratch);
      }
    };

    cardBoxes.forEach((cardBox) => setupCard(cardBox));
  };

  initScratchCards();

  // ---------------------------------------------------------------------------
  // 5. Live Countdown Timer
  // ---------------------------------------------------------------------------
  const initCountdown = () => {
    // 26 December 2026 at 11:30 AM IST (Asia/Kolkata)
    const targetDate = new Date('2026-12-26T11:30:00+05:30').getTime();

    const daysEl = document.getElementById('countDays');
    const hoursEl = document.getElementById('countHours');
    const minEl = document.getElementById('countMinutes');
    const secEl = document.getElementById('countSeconds');

    const updateCountdown = () => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minEl.textContent = '00';
        secEl.textContent = '00';
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      daysEl.textContent = String(days).padStart(2, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minEl.textContent = String(minutes).padStart(2, '0');
      secEl.textContent = String(seconds).padStart(2, '0');
    };

    updateCountdown();
    setInterval(updateCountdown, 1000);
  };

  initCountdown();

  // ---------------------------------------------------------------------------
  // 6. Save The Date Calendar Dropdown / ICS Generator
  // ---------------------------------------------------------------------------
  const saveCalendarBtn = document.getElementById('saveCalendarBtn');
  if (saveCalendarBtn) {
    const title = encodeURIComponent("Wedding & Nikah of Thanveer Abbas & Suraiya Taslim");
    const details = encodeURIComponent("You are warmly invited to celebrate the Wedding and Nikah ceremony of Thanveer Abbas & Suraiya Taslim at M S T Convention Hall.");
    const location = encodeURIComponent("M S T Convention Hall, Santhe Pete, Hassan, Karnataka");
    // 26 December 2026 11:30 AM to 2:30 PM IST (UTC+5:30) is 20261226T060000Z to 20261226T090000Z
    const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=20261226T060000Z/20261226T090000Z&details=${details}&location=${location}`;
    saveCalendarBtn.setAttribute('href', gcalUrl);
    saveCalendarBtn.setAttribute('target', '_blank');
    saveCalendarBtn.setAttribute('rel', 'noopener noreferrer');
  }
});
