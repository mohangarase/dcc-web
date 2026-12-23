import { Phone, MessageCircle, MapPin, Clock } from 'lucide-react';

export function SupportPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Help & Support</h2>
        <p className="text-sm text-slate-500">Contact Dakshita Computer Center (DCC) for assistance.</p>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <MapPin className="mt-1 h-5 w-5 text-brand-600" />
          <div>
            <p className="font-semibold text-slate-900">Dakshita Computer Center (DCC)</p>
            <p className="text-sm text-slate-600">Main Education Campus, Computer Training Wing</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Clock className="mt-1 h-5 w-5 text-brand-600" />
          <div>
            <p className="font-semibold text-slate-900">Center Timings</p>
            <p className="text-sm text-slate-600">Monday – Saturday: 8:00 AM – 7:00 PM</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href="tel:+919999999999"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Phone className="h-4 w-4" /> Call Center
          </a>
          <a
            href="https://wa.me/919999999999"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp Support
          </a>
        </div>
      </div>
    </div>
  );
}
