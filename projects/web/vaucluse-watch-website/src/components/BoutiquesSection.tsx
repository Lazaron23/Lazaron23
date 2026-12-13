import React, { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Phone } from 'lucide-react';
import { BOUTIQUES, WATCHES } from '../data/watches';

interface SavedAppointment {
  id: string;
  boutiqueCity: string;
  timepieceName: string;
  date: string;
  guestName: string;
  email: string;
}

export const BoutiquesSection: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState(BOUTIQUES[0].city);
  const [selectedWatch, setSelectedWatch] = useState(WATCHES[0].name);
  const [preferredDate, setPreferredDate] = useState('2026-12-18');
  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [appointment, setAppointment] = useState<SavedAppointment | null>(() => {
    try {
      const saved = localStorage.getItem('vaucluse_appointment');
      return saved ? (JSON.parse(saved) as SavedAppointment) : null;
    } catch {
      return null;
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!guestName.trim() || !email.includes('@')) {
      setErrorMsg('Please enter your full name and a valid email address.');
      return;
    }

    const record: SavedAppointment = {
      id: `VCL-${Math.floor(1000 + Math.random() * 9000)}`,
      boutiqueCity: selectedCity,
      timepieceName: selectedWatch,
      date: preferredDate,
      guestName: guestName.trim(),
      email: email.trim(),
    };

    try {
      localStorage.setItem('vaucluse_appointment', JSON.stringify(record));
    } catch {
      // ignore storage failure
    }
    setAppointment(record);
  };

  return (
    <section id="boutiques" className="bg-[#F6F7FA] py-20 lg:py-24 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Global Flagship Salons */}
        <div className="lg:col-span-6">
          <p className="text-xs tracking-[0.18em] text-[#174B87] font-semibold">
            Private Salons Worldwide
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold text-[#0F141D] text-balance">
            Experience Vaucluse in Person
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg">
            Select a flagship salon for a private horological consultation with our master watchmakers and timepiece archivists.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BOUTIQUES.map((b) => {
              const active = selectedCity === b.city;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedCity(b.city)}
                  className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-white border-[#174B87] shadow-md ring-1 ring-[#174B87]/15'
                      : 'bg-white/85 border-slate-200 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xl font-semibold text-[#0F141D]">
                      {b.city}
                    </span>
                    <MapPin
                      className={`w-4 h-4 ${active ? 'text-[#174B87]' : 'text-slate-400'}`}
                    />
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-800">{b.salonName}</p>
                  <p className="mt-2 text-xs text-slate-500 leading-relaxed">{b.address}</p>
                  <p className="mt-2 text-xs text-slate-500 font-mono-tabular">{b.hours}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-600 font-mono-tabular">
                    <Phone className="w-3 h-3" />
                    <span>{b.phone}</span>
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Private Viewing Appointment Form */}
        <div className="lg:col-span-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
            <h3 className="text-2xl font-semibold text-[#0F141D]">Book a Private Viewing</h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Reserve a dedicated lounge suite to inspect calibres and compare case proportions.
            </p>

            {appointment ? (
              <div className="mt-6 p-6 rounded-lg bg-[#F6F7FA] border border-[#174B87]/35 space-y-4">
                <div className="flex items-center gap-2.5 text-[#0F141D]">
                  <CheckCircle2 className="w-5 h-5 text-[#1D7A54] shrink-0" />
                  <h4 className="font-semibold text-base">
                    Salon Reservation Confirmed · {appointment.id}
                  </h4>
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-slate-500">Guest</dt>
                    <dd className="font-medium text-[#0F141D]">{appointment.guestName}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Salon Location</dt>
                    <dd className="font-medium text-[#0F141D]">{appointment.boutiqueCity}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Requested Piece</dt>
                    <dd className="font-medium text-[#0F141D]">{appointment.timepieceName}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Preferred Date</dt>
                    <dd className="font-medium font-mono-tabular text-[#0F141D]">
                      {appointment.date}
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => setAppointment(null)}
                  className="text-xs font-medium text-[#174B87] hover:text-[#0F141D] underline cursor-pointer"
                >
                  Modify or schedule another appointment
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="boutique-select"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Salon Location
                    </label>
                    <select
                      id="boutique-select"
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F6F7FA] border border-slate-200 rounded-md text-[#0F141D] focus:outline-none focus:border-[#174B87]"
                    >
                      {BOUTIQUES.map((b) => (
                        <option key={b.id} value={b.city}>
                          {b.city} — {b.salonName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="date-input"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Preferred Date
                    </label>
                    <div className="relative">
                      <input
                        id="date-input"
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#F6F7FA] border border-slate-200 rounded-md text-[#0F141D] font-mono-tabular focus:outline-none focus:border-[#174B87]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="watch-select"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Timepiece of Interest
                  </label>
                  <select
                    id="watch-select"
                    value={selectedWatch}
                    onChange={(e) => setSelectedWatch(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F7FA] border border-slate-200 rounded-md text-[#0F141D] focus:outline-none focus:border-[#174B87]"
                  >
                    {WATCHES.map((w) => (
                      <option key={w.id} value={w.name}>
                        {w.name} ({w.reference})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="guest-name"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="guest-name"
                      type="text"
                      placeholder="Claire Laurent"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F6F7FA] border border-slate-200 rounded-md text-[#0F141D] placeholder:text-slate-400 focus:outline-none focus:border-[#174B87]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="guest-email"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="guest-email"
                      type="email"
                      placeholder="claire@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F6F7FA] border border-slate-200 rounded-md text-[#0F141D] placeholder:text-slate-400 focus:outline-none focus:border-[#174B87]"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs text-red-700 font-medium">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium bg-[#174B87] text-white rounded-md hover:bg-[#113968] transition-colors cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-[#F2BE54]" />
                  <span>Confirm Salon Appointment</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
