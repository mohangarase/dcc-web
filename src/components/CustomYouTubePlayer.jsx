import { useEffect, useState } from 'react';
import { GradientLoader } from './GradientLoader';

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

      {/* Transparent shield over top-left video title so clicking title cannot navigate away */}
      <div
        aria-hidden="true"
        onClick={(e) => e.stopPropagation()}
        className="absolute left-0 top-0 right-36 z-10 h-14 bg-transparent"
      />
    </div>
  );
}
