import { useEffect, useMemo, useState } from 'react';
import { GradientLoader } from '../components/GradientLoader';
import { CustomYouTubePlayer } from '../components/CustomYouTubePlayer';
import { PlaySquare, Play, Search, X, Clock } from 'lucide-react';
import { studentApi } from '../api/studentApi';

export function VideosPage() {
  const [videos, setVideos] = useState([]);
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [activeVideo, setActiveVideo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      studentApi.getPublicCourses(),
      studentApi.getCategories(),
      studentApi.getVideos({
        courseId: selectedCourse || undefined,
        categoryId: selectedCategory || undefined,
      }),
    ])
      .then(([courseList, cats, vids]) => {
        setCourses(courseList || []);
        setCategories(cats || []);
        setVideos(vids || []);
      })
      .finally(() => setLoading(false));
  }, [selectedCourse, selectedCategory]);

  // Group and filter videos cleanly client-side without keystroke flicker
  const groupedSections = useMemo(() => {
    const query = search.trim().toLowerCase();
    const map = new Map();
    for (const v of videos) {
      if (query) {
        const hay = `${v.title || ''} ${v.description || ''} ${v.categoryId?.name || ''} ${
          v.courseId?.title || ''
        } ${v.courseId?.shortName || ''}`.toLowerCase();
        if (!hay.includes(query)) continue;
      }
      const catId = v.categoryId?._id || 'other';
      const catName = v.categoryId?.name || 'General';
      if (!map.has(catId)) {
        map.set(catId, { id: catId, name: catName, items: [] });
      }
      map.get(catId).items.push(v);
    }
    return Array.from(map.values());
  }, [videos, search]);

  return (
    <div className="animate-fade-up space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-purple-600 text-white shadow-md">
            <PlaySquare className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-rose-600">Video Library</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Video Classes (Course &amp; Category-Wise)
            </h2>
            <p className="text-sm text-slate-500">
              Watch course &amp; topic-wise YouTube tutorials curated by Dhakshita Computer Center.
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search video classes..."
            className="w-full rounded-full border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-brand-600"
          />
        </div>
      </div>

      {/* Course & Category Filter Pills */}
      <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm">
        {courses.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold uppercase tracking-wider text-slate-400">
              Course:
            </span>
            <button
              onClick={() => setSelectedCourse('')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedCourse === ''
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              All Courses
            </button>
            {courses.map((c) => (
              <button
                key={c._id}
                onClick={() => setSelectedCourse(c._id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  selectedCourse === c._id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {c.shortName || c.title}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-bold uppercase tracking-wider text-slate-400">
            Category:
          </span>
          <button
            onClick={() => setSelectedCategory('')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              selectedCategory === ''
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              onClick={() => setSelectedCategory(c._id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedCategory === c._id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <GradientLoader message="Loading video classes..." />
      ) : groupedSections.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No video classes available in this category yet.
        </div>
      ) : (
        <div className="space-y-8">
          {groupedSections.map((group) => (
            <section key={group.id} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <span>{group.name}</span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-brand-600">
                    {group.items.length} {group.items.length === 1 ? 'Video' : 'Videos'}
                  </span>
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((v, idx) => (
                  <button
                    key={v._id}
                    type="button"
                    onClick={() => setActiveVideo(v)}
                    style={{ animationDelay: `${idx * 35}ms` }}
                    className="animate-fade-up group text-left flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
                  >
                    <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                      <img
                        src={v.thumbnailUrl || `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`}
                        alt={v.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-950/25 transition group-hover:bg-slate-950/40">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg transition group-hover:scale-110">
                          <Play className="h-5 w-5 fill-current ml-0.5" />
                        </div>
                      </div>
                      {v.durationLabel && (
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-slate-950/85 px-2 py-0.5 text-[11px] font-semibold text-white">
                          <Clock className="h-3 w-3" /> {v.durationLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 p-4 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {v.courseId && (
                          <span className="inline-block rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            {v.courseId.shortName || v.courseId.title}
                          </span>
                        )}
                        <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-600">
                          {group.name}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 line-clamp-2 group-hover:text-brand-600">
                        {v.title}
                      </h4>
                      {v.description && (
                        <p className="text-xs text-slate-500 line-clamp-2">{v.description}</p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Embedded Custom In-Portal YouTube Player Modal (No external YouTube / More options / More videos) */}
      {activeVideo && (
        <div
          onClick={() => setActiveVideo(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div className="min-w-0 pr-4">
                <p className="text-xs font-bold text-indigo-400">
                  {activeVideo.courseId ? `${activeVideo.courseId.shortName || activeVideo.courseId.title} • ` : ''}
                  {activeVideo.categoryId?.name || 'Video Class'}
                </p>
                <h3 className="truncate text-base font-bold text-white">{activeVideo.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="shrink-0 rounded-full bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto">
              <CustomYouTubePlayer videoId={activeVideo.youtubeId} title={activeVideo.title} />

              {activeVideo.description && (
                <div className="border-t border-slate-800 px-5 py-3 text-xs text-slate-300">
                  {activeVideo.description}
                </div>
              )}

              {videos.length > 1 && (
                <div className="border-t border-slate-800 px-5 py-3.5">
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Up Next Classes
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {videos
                      .filter((v) => v._id !== activeVideo._id)
                      .slice(0, 4)
                      .map((v) => (
                        <button
                          key={v._id}
                          type="button"
                          onClick={() => setActiveVideo(v)}
                          className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-2 text-left transition hover:border-brand-500 hover:bg-slate-900"
                        >
                          <img
                            src={
                              v.thumbnailUrl ||
                              `https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`
                            }
                            alt={v.title}
                            className="h-12 w-20 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-xs font-bold text-white">{v.title}</p>
                            <p className="mt-0.5 truncate text-[11px] text-slate-400">
                              {v.categoryId?.name || 'Video Class'}
                            </p>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
