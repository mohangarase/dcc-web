import { Phone, MessageCircle, MapPin, Clock, HelpCircle } from 'lucide-react';

export function SupportPage() {
  return (
    <div className="animate-fade-up mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4 border-b border-slate-200/80 pb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-md">
          <HelpCircle className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-600">Student Care</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Help &amp; Support</h2>
          <p className="text-sm text-slate-500">
            Contact Dhakshita Computer Center for batch, quiz, or account assistance.
          </p>
        </div>
      </div>

      <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-start gap-3">
          <MapPin className="mt-1 h-5 w-5 text-brand-600" />
          <div>
            <p className="font-bold text-slate-900">Dhakshita Computer Center</p>
            <p className="text-sm text-slate-600">Main Education Campus, Computer Training Wing</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Clock className="mt-1 h-5 w-5 text-brand-600" />
          <div>
            <p className="font-bold text-slate-900">Center Timings</p>
            <p className="text-sm text-slate-600">Monday – Saturday: 8:00 AM – 7:00 PM</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href="tel:+919999999999"
            className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            <Phone className="h-4 w-4" /> Call Center
          </a>
          <a
            href="https://wa.me/919999999999"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp Support
          </a>
        </div>
      </div>
    </div>
  );
}
