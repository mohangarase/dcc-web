import { useEffect, useState } from 'react';
import { GradientLoader } from './GradientLoader';

const TOUCH_SHIELD_ZONES = [
  // Top-left video title (leaves Mute / CC / Settings free)
  { id: 'title', classes: 'left-0 right-40 top-0 h-14 sm:h-16' },
  // Bottom-left Share & Watch Later pill (below seekbar)
  { id: 'share-watch-later', classes: 'bottom-0 left-0 h-11 w-[32%] max-w-[200px] sm:h-12' },
  // Bottom-right More videos & YouTube logo (below seekbar & fullscreen)
  { id: 'more-videos-youtube', classes: 'bottom-0 right-0 h-11 w-[64%] max-w-[420px] sm:h-12' },
];

function sanitizeVideoId(rawId) {
  const str = String(rawId || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(str)) return str;
  return str.replace(/[^A-Za-z0-9_-]/g, '');
}

/**
 * Embedded YouTube player with original YouTube Settings (Quality / Speed / Captions) & Fullscreen,
 * sandboxed without allow-popups so external links (YouTube logo, Title, Share, More options)
 * cannot open outside the portal.
 */
export function CustomYouTubePlayer({ videoId, title = '' }) {
  const safeVideoId = sanitizeVideoId(videoId);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
  }, [safeVideoId]);

  if (!safeVideoId) {
    return (
      <div className="flex aspect-video w-full items-center justify-center bg-black text-sm text-slate-400">
        Video unavailable
      </div>
    );
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const embedSrc = `https://www.youtube.com/embed/${safeVideoId}?autoplay=1&controls=1&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3&enablejsapi=1${origin ? `&origin=${encodeURIComponent(origin)}` : ''
    }`;

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black">
      {loading && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black">
          <GradientLoader size="sm" className="py-0" message="Loading class video..." />
        </div>
      )}

      <iframe
        key={safeVideoId}
        src={embedSrc}
        title={title || 'Video Class'}
        className="h-full w-full border-0"
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-scripts allow-same-origin allow-presentation"
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        onLoad={() => setLoading(false)}
      />

      {TOUCH_SHIELD_ZONES.map((zone) => (
        <div
          key={zone.id}
          aria-hidden="true"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          className={`absolute z-10 bg-transparent ${zone.classes}`}
        />
      ))}
    </div>
  );
}
