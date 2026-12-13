import { Calendar, Clock, MapPin, Video, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  BookedSessionMode,
  BookingSession,
  MenteeStage,
  MentorProfile,
} from '../types';
import { MentorAvatar } from './MentorAvatar';

interface BookingModalProps {
  mentor: MentorProfile | null;
  initialTopic?: string;
  defaultMenteeName?: string;
  defaultMenteeStage?: MenteeStage;
  onClose: () => void;
  onConfirmBooking: (session: Omit<BookingSession, 'id' | 'createdAt' | 'status'>) => void;
}

const MENTEE_STAGES: MenteeStage[] = [
  'Mahasiswa Komunikasi',
  'Fresh Graduate',
  'Praktisi Junior',
];

function getUpcomingDates(count: number): { value: string; label: string }[] {
  const result: { value: string; label: string }[] = [];
  const base = new Date('2026-12-14T09:00:00');
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];

  let offset = 0;
  while (result.length < count) {
    const d = new Date(base);
    d.setDate(base.getDate() + offset);
    const day = d.getDay();
    if (day !== 0) {
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      result.push({
        value: `${yyyy}-${mm}-${dd}`,
        label: `${dayNames[day]}, ${d.getDate()} ${monthNames[d.getMonth()]}`,
      });
    }
    offset += 1;
  }
  return result;
}

const QUICK_DATES = getUpcomingDates(4);

export function BookingModal({
  mentor,
  initialTopic,
  defaultMenteeName,
  defaultMenteeStage,
  onClose,
  onConfirmBooking,
}: BookingModalProps) {
  const [menteeName, setMenteeName] = useState(defaultMenteeName || 'Safina Arrahmah');
  const [menteeStage, setMenteeStage] = useState<MenteeStage>(
    defaultMenteeStage || 'Mahasiswa Komunikasi'
  );
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState(QUICK_DATES[0].value);
  const [timeSlot, setTimeSlot] = useState('');
  const [mode, setMode] = useState<BookedSessionMode>('Online');
  const [location, setLocation] = useState('');
  const [brief, setBrief] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!mentor) return;
    if (defaultMenteeName) setMenteeName(defaultMenteeName);
    if (defaultMenteeStage) setMenteeStage(defaultMenteeStage);
    setTopic(initialTopic || mentor.topics[0] || '');
    setTimeSlot(mentor.availableTimeSlots[0] || '10:00 WIB');
    const defaultMode: BookedSessionMode =
      mentor.modeAvailability === 'Offline' ? 'Offline' : 'Online';
    setMode(defaultMode);
    setLocation(
      defaultMode === 'Offline'
        ? mentor.offlineAreaHint || mentor.offlineCity || ''
        : 'Google Meet (Tautan PRactive Room)'
    );
    setBrief('');
    setErrorMsg('');
  }, [mentor, initialTopic, defaultMenteeName, defaultMenteeStage]);

  useEffect(() => {
    if (!mentor) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mentor, onClose]);

  if (!mentor) return null;

  const canOnline = mentor.modeAvailability !== 'Offline';
  const canOffline = mentor.modeAvailability !== 'Online';

  const handleModeChange = (nextMode: BookedSessionMode) => {
    if (nextMode === 'Online' && !canOnline) return;
    if (nextMode === 'Offline' && !canOffline) return;
    setMode(nextMode);
    if (nextMode === 'Offline') {
      setLocation(mentor.offlineAreaHint || mentor.offlineCity || '');
    } else {
      setLocation('Google Meet (Tautan PRactive Room)');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!menteeName.trim()) {
      setErrorMsg('Mohon isi nama lengkap Anda.');
      return;
    }
    if (!date || !timeSlot) {
      setErrorMsg('Mohon pilih tanggal dan waktu konsultasi.');
      return;
    }
    if (mode === 'Offline' && !location.trim()) {
      setErrorMsg('Mohon cantumkan lokasi atau area pertemuan untuk sesi Offline.');
      return;
    }
    if (brief.trim().length < 20) {
      setErrorMsg('Mohon tuliskan Brief / Tujuan Kasus minimal 20 karakter agar mentor dapat mempersiapkan arahan.');
      return;
    }

    onConfirmBooking({
      mentorId: mentor.id,
      menteeName: menteeName.trim(),
      menteeStage,
      topic: topic.trim() || mentor.topics[0],
      date,
      timeSlot,
      mode,
      location:
        mode === 'Online'
          ? `Google Meet (Tautan PRactive Room #PR-${Math.floor(100 + Math.random() * 899)})`
          : location.trim(),
      brief: brief.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#221530]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#C6B7E2]/70 bg-white p-6 md:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup form booking"
          className="absolute right-5 top-5 rounded-lg p-2 text-[#5D526B] hover:bg-[#F6F1E8] hover:text-[#3B1C5A] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="pr-10">
          <p className="text-xs font-semibold text-[#3B1C5A]">Penjadwalan Sesi 1-on-1</p>
          <h2 id="booking-modal-title" className="mt-1 font-display text-2xl font-bold text-[#221530]">
            Booking Konsultasi dengan {mentor.name}
          </h2>
          <div className="mt-4 flex items-center gap-3.5 rounded-xl border border-[#C6B7E2]/60 bg-[#F6F1E8]/80 p-3.5">
            <MentorAvatar mentor={mentor} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#221530] truncate">
                {mentor.role} · {mentor.organization}
              </p>
              <p className="text-xs text-[#5D526B] mt-0.5">
                {mentor.track} · Afiliasi {mentor.affiliation}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Mentee Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mentee-name" className="block text-xs font-semibold text-[#221530]">
                Nama Lengkap Anda
              </label>
              <input
                id="mentee-name"
                type="text"
                value={menteeName}
                onChange={(e) => setMenteeName(e.target.value)}
                placeholder="Nama lengkap"
                className="mt-1.5 w-full rounded-lg border border-[#C6B7E2] bg-white px-3.5 py-2.5 text-sm text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
              />
            </div>

            <div>
              <label htmlFor="mentee-stage" className="block text-xs font-semibold text-[#221530]">
                Latar Belakang Saat Ini
              </label>
              <select
                id="mentee-stage"
                value={menteeStage}
                onChange={(e) => setMenteeStage(e.target.value as MenteeStage)}
                className="mt-1.5 w-full rounded-lg border border-[#C6B7E2] bg-white px-3.5 py-2.5 text-sm text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
              >
                {MENTEE_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Topic Selection */}
          <div>
            <label htmlFor="booking-topic" className="block text-xs font-semibold text-[#221530]">
              Topik Konsultasi Utama
            </label>
            <select
              id="booking-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#C6B7E2] bg-white px-3.5 py-2.5 text-sm text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
            >
              {mentor.topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              <option value="Konsultasi Kasus Khusus / Portofolio PR">
                Konsultasi Kasus Khusus / Portofolio PR
              </option>
            </select>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="booking-date" className="flex items-center gap-1.5 text-xs font-semibold text-[#221530]">
                <Calendar className="h-3.5 w-3.5 text-[#3B1C5A]" aria-hidden="true" />
                Tanggal Sesi
              </label>
              <input
                id="booking-date"
                type="date"
                value={date}
                min="2026-12-13"
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#C6B7E2] bg-white px-3.5 py-2 text-sm font-mono tabular-nums text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_DATES.map((qd) => (
                  <button
                    key={qd.value}
                    type="button"
                    onClick={() => setDate(qd.value)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      date === qd.value
                        ? 'bg-[#3B1C5A] text-[#E6B44C]'
                        : 'border border-[#C6B7E2]/70 bg-[#F6F1E8]/70 text-[#1E102E] hover:bg-[#C6B7E2]/30'
                    }`}
                  >
                    {qd.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#221530]">
                <Clock className="h-3.5 w-3.5 text-[#3B1C5A]" aria-hidden="true" />
                Pilih Waktu (Durasi 45 menit)
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {mentor.availableTimeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={`rounded-lg border px-3 py-2 text-xs font-mono font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                      timeSlot === slot
                        ? 'border-[#3B1C5A] bg-[#3B1C5A] text-[#E6B44C]'
                        : 'border-[#C6B7E2]/70 bg-white text-[#1E102E] hover:border-[#3B1C5A]/50 hover:bg-[#F6F1E8]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mode Selection (Online / Offline) */}
          <div>
            <span className="block text-xs font-semibold text-[#221530]">
              Mode Sesi Konsultasi
            </span>
            <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!canOnline}
                onClick={() => handleModeChange('Online')}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  !canOnline
                    ? 'cursor-not-allowed border-[#C6B7E2]/40 bg-[#F6F1E8]/60 opacity-50'
                    : mode === 'Online'
                      ? 'border-[#3B1C5A] bg-[#C6B7E2]/25'
                      : 'border-[#C6B7E2]/70 bg-white hover:border-[#3B1C5A]/50'
                }`}
              >
                <Video
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    mode === 'Online' ? 'text-[#3B1C5A]' : 'text-[#5D526B]'
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#221530]">Online (Video Call)</p>
                  <p className="text-xs text-[#5D526B] mt-0.5">
                    {canOnline
                      ? 'Tautan ruang video disiapkan otomatis.'
                      : 'Praktisi ini hanya menerima sesi tatap muka.'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={!canOffline}
                onClick={() => handleModeChange('Offline')}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  !canOffline
                    ? 'cursor-not-allowed border-[#C6B7E2]/40 bg-[#F6F1E8]/60 opacity-50'
                    : mode === 'Offline'
                      ? 'border-[#3B1C5A] bg-[#C6B7E2]/25'
                      : 'border-[#C6B7E2]/70 bg-white hover:border-[#3B1C5A]/50'
                }`}
              >
                <MapPin
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    mode === 'Offline' ? 'text-[#3B1C5A]' : 'text-[#5D526B]'
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#221530]">Offline (Tatap Muka)</p>
                  <p className="text-xs text-[#5D526B] mt-0.5">
                    {canOffline
                      ? mentor.offlineCity
                        ? `Tersedia di ${mentor.offlineCity}`
                        : 'Tentukan lokasi pertemuan'
                      : 'Praktisi ini hanya tersedia untuk sesi Online.'}
                  </p>
                </div>
              </button>
            </div>

            {mode === 'Offline' && canOffline && (
              <div className="mt-3">
                <label
                  htmlFor="offline-location"
                  className="block text-xs font-semibold text-[#221530]"
                >
                  Lokasi / Area Pertemuan
                </label>
                <input
                  id="offline-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Contoh: Area Senopati / Kafe sekitar kampus"
                  className="mt-1.5 w-full rounded-lg border border-[#C6B7E2] bg-white px-3.5 py-2.5 text-sm text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
                />
                {mentor.offlineAreaHint && (
                  <p className="mt-1 text-xs text-[#5D526B]">
                    Rekomendasi area praktisi: {mentor.offlineAreaHint}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Brief / Tujuan Kasus */}
          <div>
            <label htmlFor="session-brief" className="block text-xs font-semibold text-[#221530]">
              Brief / Tujuan Kasus Sebelum Sesi
            </label>
            <p className="mt-0.5 text-xs text-[#5D526B]">
              Ceritakan studi kasus, tantangan kehumasan, atau pertanyaan kunci yang ingin Anda bedah bersama praktisi.
            </p>
            <textarea
              id="session-brief"
              rows={4}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Contoh: Saya sedang menyusun rencana komunikasi peluncuran produk kampus dan membutuhkan arahan bagaimana merumuskan key message serta angle siaran pers untuk media lokal..."
              className="mt-2 w-full rounded-lg border border-[#C6B7E2] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#221530] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              {errorMsg}
            </div>
          )}

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 border-t border-[#C6B7E2]/50 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-[#3B1C5A] hover:bg-[#F6F1E8] transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#3B1C5A] px-5 py-2.5 text-sm font-semibold text-[#E6B44C] hover:bg-[#2C1444] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1C5A] focus-visible:ring-offset-2"
            >
              Konfirmasi & Simpan ke Jadwal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
