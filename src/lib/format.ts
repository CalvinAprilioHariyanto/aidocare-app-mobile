import { Appointment, Doctor } from '../types/api';

export function toLocalIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** "Today", "Tomorrow", or "Tuesday, December 1". */
export function formatVisitDay(dateStr?: string): string {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((date.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export function formatShortDate(dateStr?: string): string {
  if (!dateStr) return '';
  return new Date(`${dateStr.slice(0, 10)}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** 24-hour clock with a dot, as commonly written in Indonesia: 10.00 */
export function formatTime(time?: string): string {
  if (!time) return '';
  const [h, m] = time.split(':');
  return `${h.padStart(2, '0')}.${(m || '00').padStart(2, '0')}`;
}

export function queueLabel(n?: number | null): string | null {
  return n != null ? String(n).padStart(2, '0') : null;
}

export function doctorNameOf(apt?: Appointment): string {
  const d = apt?.doctor;
  const name = [d?.firstName, d?.lastName].filter(Boolean).join(' ');
  return name ? `dr. ${name}` : 'Your doctor';
}

export function doctorDisplayName(doc?: Pick<Doctor, 'firstName' | 'lastName'>): string {
  return `dr. ${[doc?.firstName, doc?.lastName].filter(Boolean).join(' ')}`.trim();
}

export function specialtyOf(apt?: Appointment): string {
  return apt?.doctor?.specialty || 'General practice';
}

export function patientNameOf(apt?: Appointment): string {
  return [apt?.patient?.firstName, apt?.patient?.lastName].filter(Boolean).join(' ') || 'Patient';
}

export function formatRupiah(n?: number): string | null {
  return typeof n === 'number' ? `Rp${n.toLocaleString('id-ID')}` : null;
}

export function ageFrom(dob?: string): number | null {
  if (!dob) return null;
  return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000));
}

export function isUpcoming(apt: Appointment): boolean {
  if (['cancelled', 'completed', 'no_show'].includes(apt.status)) return false;
  return new Date(`${apt.date}T${apt.time || '23:59'}`) >= new Date();
}

export interface OpenDay {
  date: string;
  dayOfWeek: number;
  weekday: string;
  day: number;
  month: string;
}

/** Next `count` dates on which the doctor has open times. */
export function getOpenDays(doctor: Doctor | null, count = 14): OpenDay[] {
  const days: OpenDay[] = [];
  if (!doctor) return days;
  const availability = doctor.availability || {};
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 1; days.length < count && i < 60; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dow = d.getDay();
    if ((availability[dow] || availability[String(dow)] || []).length > 0) {
      days.push({
        date: toLocalIso(d),
        dayOfWeek: dow,
        weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
        day: d.getDate(),
        month: d.toLocaleDateString('en-US', { month: 'short' }),
      });
    }
  }
  return days;
}

export function slotsFor(doctor: Doctor | null, day: OpenDay | null): string[] {
  if (!doctor || !day) return [];
  const a = doctor.availability || {};
  return a[day.dayOfWeek] || a[String(day.dayOfWeek)] || [];
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
