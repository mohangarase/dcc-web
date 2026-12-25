import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Award,
  Video,
  Keyboard,
  BookOpen,
  ClipboardList,
  PlaySquare,
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  UserCheck,
  Calendar,
} from 'lucide-react';
import { studentApi } from '../api/studentApi';

const highlights = [
  {
    icon: ClipboardList,
    title: 'Online MCQ Quizzes',
    desc: 'Topic-wise timed mock tests with instant scoring and detailed answer review.',
  },
  {
    icon: Keyboard,
    title: 'English & Hindi Typing Lab',
    desc: 'Real-time WPM speed, gross/net calculation, accuracy tracking, and reports.',
  },
  {
    icon: Video,
    title: 'Live WebRTC Classroom',
    desc: 'Join live instructor webcam lectures and real-time PC practical demonstrations.',
  },
  {
    icon: PlaySquare,
    title: 'Category-Wise Video Classes',
    desc: 'Structured YouTube practical lessons sorted by subject and batch modules.',
  },
  {
    icon: BookOpen,
    title: 'PDF Study Materials',
    desc: 'Downloadable subject-wise notes covering Fundamentals, MS Office, and IT.',
  },
  {
    icon: Award,
    title: 'Student Leaderboard',
    desc: 'Track overall rankings and compare your quiz progress with center peers.',
  },
];

export function AboutPage() {
  const [settings, setSettings] = useState({
    centerName: 'Dhakshita Computer Center',
    address: 'Main Education Campus, Computer Training Wing',
    timings: 'Monday – Saturday: 8:00 AM – 7:00 PM',
    callNumber: '+919999999999',
    whatsappNumber: '919999999999',
    supportEmail: '',
    aboutText:
      'Dhakshita Computer Center (DCC) is dedicated to empowering students with practical computer education, MS Office mastery, programming fundamentals, English & Hindi typing skills, live classes, and interactive online mock tests.',
    directorName: 'DCC Faculty & Administration',
    establishedYear: '2020',
  });

  useEffect(() => {
    studentApi
      .getSettings()
      .then((data) => {
        if (data) setSettings((prev) => ({ ...prev, ...data }));
      })
      .catch(() => {});
  }, []);

  const waDigits = String(settings.whatsappNumber || '').replace(/\D/g, '');

  return (
    <div className="animate-fade-up space-y-8">
      {/* Hero Banner */}
      <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-brand-600">
              <GraduationCap className="h-4 w-4" /> About Our Institute
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {settings.centerName}
            </h1>
            <p className="text-base leading-relaxed text-slate-600">
              {settings.aboutText}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/quizzes"
                className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
              >
                Explore Quizzes
              </Link>
              <Link
                to="/videos"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Watch Video Classes
              </Link>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3 sm:w-80">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <Calendar className="h-5 w-5 text-brand-600" />
              <p className="mt-2 text-xs font-semibold text-slate-500">Established</p>
              <p className="text-lg font-extrabold text-slate-900">
                {settings.establishedYear || '2020'}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <UserCheck className="h-5 w-5 text-emerald-600" />
              <p className="mt-2 text-xs font-semibold text-slate-500">Leadership</p>
              <p className="text-sm font-bold text-slate-900 line-clamp-2">
                {settings.directorName || 'DCC Faculty'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What We Offer */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">What We Offer</h2>
          <p className="text-sm text-slate-500">
            Complete practical computer learning platform on Web &amp; Mobile App.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Campus Details */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-900">Visit or Contact Us</h2>
            <div className="flex items-start gap-2.5 text-sm text-slate-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-start gap-2.5 text-sm text-slate-600">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <span>{settings.timings}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={`tel:${settings.callNumber}`}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              <Phone className="h-4 w-4" /> Call ({settings.callNumber})
            </a>
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
