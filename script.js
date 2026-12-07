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
  let hasUserScrolled = false;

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

    // Trigger subtle attention-grabbing pulse once opening animation completes
    if (scrollIndicator && !hasUserScrolled) {
      scrollIndicator.classList.add('attention');
    }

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
    if (scrollIndicator && !hasUserScrolled) {
      scrollIndicator.classList.add('attention');
    }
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

  // Clicking or tapping scroll indicator smoothly jumps to the next section
  if (scrollIndicator) {
    const scrollToNextSection = (e) => {
      e.stopPropagation();
      if (!hasUnlockedScroll) return;

      const nextSection = document.querySelector('.invitation-body') || document.querySelector('.welcome-section');
      const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const behavior = prefersReducedMotion ? 'auto' : 'smooth';

      if (nextSection) {
        const targetTop = nextSection.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: targetTop,
          behavior
        });
      } else {
        window.scrollTo({
          top: heroSection ? heroSection.offsetHeight : window.innerHeight,
          behavior
        });
      }
    };

    scrollIndicator.addEventListener('click', scrollToNextSection);
    scrollIndicator.addEventListener('touchend', (e) => {
      e.stopPropagation();
    });
    scrollIndicator.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.stopPropagation();
      }
    });
  }

  // Keep scroll indicator visible until the guest starts scrolling
  const handleGuestScroll = () => {
    if (hasUserScrolled || !hasUnlockedScroll) return;
    if (window.scrollY > 20 || document.documentElement.scrollTop > 20) {
      hasUserScrolled = true;
      if (scrollIndicator) {
        scrollIndicator.classList.add('scrolled-hidden');
      }
      window.removeEventListener('scroll', handleGuestScroll);
    }
  };
  window.addEventListener('scroll', handleGuestScroll, { passive: true });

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
  // 4. Live Countdown Timer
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
    const title = encodeURIComponent("Nikah of Thanveer Abbas & Suraiya Taslim");
    const details = encodeURIComponent("You are warmly invited to celebrate the Nikah ceremony of Thanveer Abbas & Suraiya Taslim at M S T Convention Hall.");
    const location = encodeURIComponent("M S T Convention Hall, Santhe Pete, Hassan, Karnataka");
    // 26 December 2026 11:30 AM to 2:30 PM IST (UTC+5:30) is 20261226T060000Z to 20261226T090000Z
    const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=20261226T060000Z/20261226T090000Z&details=${details}&location=${location}`;
    saveCalendarBtn.setAttribute('href', gcalUrl);
    saveCalendarBtn.setAttribute('target', '_blank');
    saveCalendarBtn.setAttribute('rel', 'noopener noreferrer');
  }
});
