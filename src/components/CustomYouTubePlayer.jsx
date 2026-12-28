import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GradientLoader } from './GradientLoader';

let ytApiPromise = null;

function loadYouTubeIframeApi() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      resolve(window.YT);
    };
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });
  return ytApiPromise;
}

const QUALITY_LABELS = {
  auto: 'Auto',
  highres: '4K+',
  hd2160: '2160p',
  hd1440: '1440p',
  hd1080: '1080p',
  hd720: '720p',
  large: '480p',
  medium: '360p',
  small: '240p',
  tiny: '144p',
};

const DEFAULT_QUALITIES = ['auto', 'hd1080', 'hd720', 'large', 'medium', 'small', 'tiny'];
const SPEED_OPTIONS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

function formatQuality(code) {
  return QUALITY_LABELS[code] || code;
}

function formatSeconds(s) {
  const total = Math.max(0, Math.min(86400, Math.round(s || 0)));
  const m = Math.floor(total / 60);
  const rem = total % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function sanitizeVideoId(rawId) {
  const str = String(rawId || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(str)) return str;
  return str.replace(/[^A-Za-z0-9_-]/g, '');
}

/**
 * Custom YouTube IFrame API player without YouTube More options, More videos, Share, or external links.
 */
export function CustomYouTubePlayer({ videoId, title = '' }) {
  const safeVideoId = sanitizeVideoId(videoId);
  const containerRef = useRef(null);
  const mountRef = useRef(null);
  const playerRef = useRef(null);
  const hideTimerRef = useRef(null);
  const tickTimerRef = useRef(null);
  const draggingRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [playerReady, setPlayerReady] = useState(false);
  const [playerState, setPlayerState] = useState(-1); // -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [captionsEnabled, setCaptionsEnabled] = useState(false);
  const [currentSeconds, setCurrentSeconds] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [selectedQuality, setSelectedQuality] = useState('auto');
  const [activeQuality, setActiveQuality] = useState('auto');
  const [availableQualities, setAvailableQualities] = useState(DEFAULT_QUALITIES);

  const scheduleHideControls = useCallback(
    (playingNow = isPlaying, settingsOpen = showSettings) => {
      clearTimeout(hideTimerRef.current);
      if (!playingNow || settingsOpen) return;
      hideTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    },
    [isPlaying, showSettings],
  );

  const syncFromPlayer = useCallback((p) => {
    if (!p || typeof p.getPlayerState !== 'function') return;
    try {
      const st = p.getPlayerState();
      const cur = typeof p.getCurrentTime === 'function' ? p.getCurrentTime() : 0;
      const dur = typeof p.getDuration === 'function' ? p.getDuration() : 0;
      const muted = typeof p.isMuted === 'function' ? p.isMuted() : false;
      const rate = typeof p.getPlaybackRate === 'function' ? p.getPlaybackRate() : 1;
      const quality = typeof p.getPlaybackQuality === 'function' ? p.getPlaybackQuality() : 'auto';
      const levels =
        typeof p.getAvailableQualityLevels === 'function' ? p.getAvailableQualityLevels() : [];

      setLoading(false);
      setPlayerState(st);
      setIsPlaying(st === 1 || st === 3);
      if (!draggingRef.current && Number.isFinite(cur) && cur >= 0) {
        setCurrentSeconds(cur);
      }
      if (Number.isFinite(dur) && dur > 0) {
        setDurationSeconds(dur);
      }
      setIsMuted(Boolean(muted));
      if (rate > 0) setPlaybackRate(rate);
      if (quality && quality !== 'unknown') setActiveQuality(quality);

      if (Array.isArray(levels) && levels.length > 0) {
        const seen = new Set(['auto']);
        const parsed = ['auto'];
        for (const q of levels) {
          if (q && q !== 'unknown' && !seen.has(q)) {
            seen.add(q);
            parsed.push(q);
          }
        }
        if (parsed.length > 1) {
          setAvailableQualities(parsed);
        }
      }

      if (st === 2 || st === 0) {
        setShowControls(true);
      }
    } catch {
      // Ignore transient YT API read errors before video metadata is ready
    }
  }, []);

  // Initialize YouTube IFrame Player once for this modal mount
  useEffect(() => {
    let cancelled = false;

    loadYouTubeIframeApi().then((YT) => {
      if (cancelled || !mountRef.current || !safeVideoId) return;

      playerRef.current = new YT.Player(mountRef.current, {
        width: '100%',
        height: '100%',
        videoId: safeVideoId,
        host: 'https://www.youtube.com',
        playerVars: {
          autoplay: 1,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          fs: 0,
          iv_load_policy: 3,
          playsinline: 1,
          disablekb: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            if (cancelled) return;
            const iframe = e.target.getIframe?.();
            if (iframe) {
              iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
            }
            setLoading(false);
            setPlayerReady(true);
            syncFromPlayer(e.target);
            tickTimerRef.current = setInterval(() => syncFromPlayer(e.target), 450);
            scheduleHideControls(true, false);
          },
          onStateChange: (e) => {
            if (cancelled) return;
            syncFromPlayer(e.target);
            if (e.data === 1) {
              scheduleHideControls(true, false);
            }
          },
          onPlaybackQualityChange: (e) => {
            if (cancelled) return;
            if (e.data && e.data !== 'unknown') {
              setActiveQuality(e.data);
            }
            syncFromPlayer(e.target);
          },
        },
      });
    });

    return () => {
      cancelled = true;
      clearTimeout(hideTimerRef.current);
      clearInterval(tickTimerRef.current);
      try {
        playerRef.current?.destroy?.();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
    };
  }, []); // Mount player once; videoId switches reuse loadVideoById without tearing down

  // Switch videos cleanly via loadVideoById when player is already initialized
  useEffect(() => {
    const p = playerRef.current;
    if (!playerReady || !p || typeof p.loadVideoById !== 'function' || !safeVideoId) return;
    setCurrentSeconds(0);
    setDurationSeconds(0);
    setPlayerState(3);
    setSelectedQuality('auto');
    setActiveQuality('auto');
    setShowControls(true);
    p.loadVideoById(safeVideoId);
    scheduleHideControls(true, showSettings);
  }, [safeVideoId, playerReady]);

  // Keep fullscreen state synced with native browser Fullscreen API
  useEffect(() => {
    const handleFsChange = () => {
      const fsActive = Boolean(
        document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.mozFullScreenElement,
      );
      setIsFullscreen(fsActive);
      setShowControls(true);
      if (!fsActive) {
        try {
          window.screen?.orientation?.unlock?.();
        } catch {
          // Ignore unsupported orientation unlock
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
    };
  }, []);

  const togglePlay = useCallback(() => {
    const p = playerRef.current;
    if (!p || typeof p.getPlayerState !== 'function') return;
    const st = p.getPlayerState();
    const nextPlaying = !(st === 1 || st === 3);
    if (nextPlaying) {
      p.playVideo();
    } else {
      p.pauseVideo();
    }
    setIsPlaying(nextPlaying);
    setShowControls(true);
    scheduleHideControls(nextPlaying, showSettings);
  }, [scheduleHideControls, showSettings]);

  const seekRelative = useCallback(
    (delta) => {
      const p = playerRef.current;
      if (!p || typeof p.seekTo !== 'function') return;
      const maxDur = durationSeconds > 0 ? durationSeconds : currentSeconds + 30;
      const target = Math.max(0, Math.min(maxDur, currentSeconds + delta));
      p.seekTo(target, true);
      setCurrentSeconds(target);
      setShowControls(true);
      scheduleHideControls(isPlaying, showSettings);
    },
    [currentSeconds, durationSeconds, isPlaying, scheduleHideControls, showSettings],
  );

  const toggleMute = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    const nextMuted = !isMuted;
    if (nextMuted) {
      p.mute?.();
    } else {
      p.unMute?.();
    }
    setIsMuted(nextMuted);
    setShowControls(true);
    scheduleHideControls(isPlaying, showSettings);
  }, [isMuted, isPlaying, scheduleHideControls, showSettings]);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    const fsElement =
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement;

    try {
      if (!fsElement) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
        try {
          await window.screen?.orientation?.lock?.('landscape');
        } catch {
          // Desktop browsers reject orientation lock; safe to ignore
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          await document.webkitExitFullscreen();
        }
      }
    } catch {
      // Ignore user-cancelled fullscreen transition
    }
    setShowControls(true);
    scheduleHideControls(isPlaying, showSettings);
  }, [isPlaying, scheduleHideControls, showSettings]);

  const handleSelectQuality = (q) => {
    const p = playerRef.current;
    setSelectedQuality(q);
    if (q !== 'auto') setActiveQuality(q);
    try {
      if (q === 'auto') {
        p?.setPlaybackQualityRange?.('tiny', 'highres');
        p?.setPlaybackQuality?.('default');
      } else {
        p?.setPlaybackQualityRange?.(q, q);
        p?.setPlaybackQuality?.(q);
      }
    } catch {
      // Ignored if YouTube deprecates manual hint
    }
  };

  const handleSelectRate = (rate) => {
    playerRef.current?.setPlaybackRate?.(rate);
    setPlaybackRate(rate);
  };

  const handleToggleCaptions = () => {
    const p = playerRef.current;
    const next = !captionsEnabled;
    setCaptionsEnabled(next);
    try {
      if (next) {
        p?.loadModule?.('captions');
        p?.setOption?.('captions', 'track', { languageCode: 'en' });
      } else {
        p?.unloadModule?.('captions');
      }
    } catch {
      // Ignore if captions module unavailable
    }
  };

  const maxDur = durationSeconds > 0 ? durationSeconds : 1;
  const sliderVal = Math.max(0, Math.min(maxDur, currentSeconds));
  const isEnded = playerState === 0;
  const isBuffering = loading || playerState === 3;
  const overlayVisible = showControls || !isPlaying || showSettings || isEnded;

  const qualityBadge =
    selectedQuality === 'auto'
      ? activeQuality && activeQuality !== 'auto'
        ? `Auto (${formatQuality(activeQuality)})`
        : 'Auto'
      : formatQuality(selectedQuality);

  return (
    <div
      ref={containerRef}
      onClick={() => {
        if (showSettings) {
          setShowSettings(false);
          scheduleHideControls(isPlaying, false);
          return;
        }
        setShowControls((prev) => {
          const next = !prev;
          if (next) scheduleHideControls(isPlaying, false);
          return next;
        });
      }}
      onMouseMove={() => {
        if (!showControls) setShowControls(true);
        scheduleHideControls(isPlaying, showSettings);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        toggleFullscreen();
      }}
      className={`relative select-none overflow-hidden bg-black ${
        isFullscreen ? 'h-full w-full' : 'aspect-video w-full'
      }`}
    >
      {/* Pointer-events disabled on YT iframe so Title, Share, More videos & YouTube logo cannot be clicked */}
      <div className="pointer-events-none h-full w-full">
        <div ref={mountRef} className="h-full w-full" />
      </div>

      {/* Protective top/bottom gradient when paused so YouTube pause-screen strip stays obscured */}
      {(!isPlaying || isEnded) && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.92) 86%)',
          }}
        />
      )}

      {/* Video Completed Overlay (blocks YouTube More videos end screen) */}
      {isEnded && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/85 p-4 text-center text-white"
        >
          <CheckCircle2 className="mb-2 h-11 w-11 text-emerald-400" />
          <p className="text-base font-extrabold">Class Completed</p>
          <button
            type="button"
            onClick={() => {
              playerRef.current?.seekTo?.(0, true);
              playerRef.current?.playVideo?.();
              setPlayerState(1);
              setIsPlaying(true);
              scheduleHideControls(true, false);
            }}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white shadow-lg transition hover:bg-brand-500"
          >
            <RotateCcw className="h-4 w-4" /> Replay Video
          </button>
        </div>
      )}

      {/* Buffering Loader */}
      {isBuffering && !isEnded && (
        <div
          className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center ${
            loading ? 'bg-black' : 'bg-black/25'
          }`}
        >
          <GradientLoader size="sm" className="py-0" message="Loading class video..." />
        </div>
      )}

      {/* Custom Player Controls Overlay */}
      <div
        className={`absolute inset-0 z-20 flex flex-col justify-between transition-opacity duration-200 ${
          overlayVisible && !isEnded ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.88) 100%)',
        }}
      >
        {/* Top Bar: Title in fullscreen + Mute + Settings (NO external YouTube/Share buttons) */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-2.5"
        >
          <div className="min-w-0">
            {isFullscreen && title && (
              <p className="truncate text-xs font-bold text-white sm:text-sm">{title}</p>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? 'Unmute' : 'Mute'}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="rounded-full p-2 text-white transition hover:bg-white/15"
            >
              {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !showSettings;
                setShowSettings(next);
                setShowControls(true);
                scheduleHideControls(isPlaying, next);
              }}
              title="Settings"
              aria-label="Settings"
              className="rounded-full p-2 text-white transition hover:bg-white/15"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Center Transport Controls (-10s, Play/Pause, +10s) */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-center gap-5 sm:gap-7"
        >
          <button
            type="button"
            onClick={() => seekRelative(-10)}
            title="Rewind 10s"
            aria-label="Rewind 10 seconds"
            className="flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/15"
          >
            <RotateCcw className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            title={isPlaying ? 'Pause' : 'Play'}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition hover:scale-105 hover:bg-white/30"
          >
            {isPlaying ? (
              <Pause className="h-7 w-7 fill-current" />
            ) : (
              <Play className="ml-0.5 h-7 w-7 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={() => seekRelative(10)}
            title="Forward 10s"
            aria-label="Forward 10 seconds"
            className="flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/15"
          >
            <RotateCw className="h-6 w-6" />
          </button>
        </div>

        {/* Bottom Bar: Time + Seekbar + Fullscreen */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-2.5 px-3 pb-2 pt-1 sm:px-4 sm:pb-3"
        >
          <span className="shrink-0 text-[11px] font-semibold tabular-nums text-white sm:text-xs">
            {formatSeconds(sliderVal)} / {formatSeconds(durationSeconds)}
          </span>

          <input
            type="range"
            min={0}
            max={maxDur}
            step={0.5}
            value={sliderVal}
            aria-label="Seek video"
            onPointerDown={() => {
              draggingRef.current = true;
            }}
            onChange={(e) => {
              const val = Number(e.target.value);
              setCurrentSeconds(val);
            }}
            onPointerUp={(e) => {
              draggingRef.current = false;
              const val = Number(e.currentTarget.value);
              playerRef.current?.seekTo?.(val, true);
              scheduleHideControls(isPlaying, showSettings);
            }}
            onKeyUp={(e) => {
              const val = Number(e.currentTarget.value);
              playerRef.current?.seekTo?.(val, true);
            }}
            className="h-1.5 flex-1 cursor-pointer accent-cyan-400"
          />

          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            className="rounded-full p-1.5 text-white transition hover:bg-white/15"
          >
            {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Custom Settings Panel (inside player so it also works in fullscreen) */}
      {showSettings && !isEnded && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 z-40 flex items-end justify-center bg-black/50 p-2 sm:items-center sm:p-4"
        >
          <div className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900/95 p-4 text-white shadow-2xl backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h4 className="text-sm font-extrabold">Video Player Settings</h4>
              <button
                type="button"
                onClick={() => {
                  setShowSettings(false);
                  scheduleHideControls(isPlaying, false);
                }}
                className="rounded-full p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Quality */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-semibold text-slate-200">Quality</span>
                  <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300">
                    {qualityBadge}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {availableQualities.map((q) => {
                    const selected = selectedQuality === q;
                    return (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleSelectQuality(q)}
                        className={`rounded-full px-3 py-1 font-bold transition ${
                          selected
                            ? 'bg-brand-600 text-white'
                            : 'bg-white/10 text-slate-300 hover:bg-white/20'
                        }`}
                      >
                        {formatQuality(q)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Playback Speed */}
              <div>
                <p className="mb-2 font-semibold text-slate-200">Playback Speed</p>
                <div className="flex flex-wrap gap-1.5">
                  {SPEED_OPTIONS.map((rate) => {
                    const selected = Math.abs(playbackRate - rate) < 0.05;
                    return (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => handleSelectRate(rate)}
                        className={`rounded-full px-3 py-1 font-bold transition ${
                          selected
                            ? 'bg-brand-600 text-white'
                            : 'bg-white/10 text-slate-300 hover:bg-white/20'
                        }`}
                      >
                        {rate === 1.0 ? 'Normal' : `${rate}x`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Captions */}
              <div className="flex items-center justify-between border-t border-slate-800 pt-2.5">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-200">
                  <Subtitles className="h-4 w-4 text-slate-400" />
                  Captions (CC)
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={captionsEnabled}
                  onClick={handleToggleCaptions}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                    captionsEnabled ? 'bg-brand-600' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      captionsEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
