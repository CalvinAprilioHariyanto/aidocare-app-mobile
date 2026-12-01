import { apiRequest } from '../lib/api';
import { Appointment, ChatMessage, ChatResult, Doctor, DoctorPatient, IntakeQuestionsResult, IntakeSubmitResult, MedicalRecord, PatientProfile, PatientRecord, WorkingHours } from '../types/api';

/* ---------- Doctor directory (patients) ---------- */

export async function listDoctors(): Promise<Doctor[]> {
  const data = await apiRequest<{ doctors?: Doctor[] }>('/api/doctors');
  return data.doctors || [];
}

export async function getDoctor(id: string): Promise<Doctor> {
  const data = await apiRequest<{ doctor: Doctor }>(`/api/doctors/${id}`);
  return data.doctor;
}

/* ---------- Appointments (both roles; the backend scopes by token) ---------- */

export async function listAppointments(): Promise<Appointment[]> {
  const data = await apiRequest<{ appointments?: Appointment[] }>('/api/appointments');
  return data.appointments || [];
}

export async function bookAppointment(payload: { doctorId: string; appointmentDate: string; startTime: string; type?: string }): Promise<Appointment> {
  const data = await apiRequest<{ appointment: Appointment }>('/api/appointments', { method: 'POST', body: payload });
  return data.appointment;
}

export async function updateAppointment(id: string, payload: Record<string, unknown>): Promise<Appointment> {
  const data = await apiRequest<{ appointment: Appointment }>(`/api/appointments/${id}`, { method: 'PATCH', body: payload });
  return data.appointment;
}

export const cancelAppointment = (id: string) => updateAppointment(id, { status: 'CANCELLED' });
export const rescheduleAppointment = (id: string, appointmentDate: string, startTime: string) =>
  updateAppointment(id, { appointmentDate, startTime });

/* ---------- Patient profile ---------- */

export async function getPatientProfile(): Promise<PatientProfile> {
  const data = await apiRequest<{ profile: PatientProfile }>('/api/patient/profile');
  return data.profile;
}

export async function updatePatientProfile(payload: Partial<Omit<PatientProfile, 'allergies'>> & { allergies?: string }): Promise<PatientProfile> {
  const data = await apiRequest<{ profile: PatientProfile }>('/api/patient/profile', { method: 'PUT', body: payload });
  return data.profile;
}

/* ---------- Doctor portal ---------- */

export async function getDoctorSchedules(): Promise<WorkingHours[]> {
  const data = await apiRequest<{ schedules?: WorkingHours[] }>('/api/doctor/schedules');
  return data.schedules || [];
}

export async function getDoctorAccount(): Promise<{ firstName?: string; lastName?: string; specialty?: string; bio?: string }> {
  const data = await apiRequest<{ doctor: any }>('/api/doctor/account');
  return data.doctor;
}

export async function updateDoctorAccount(payload: { firstName: string; lastName: string; specialty: string; bio: string }) {
  const data = await apiRequest<{ doctor: any }>('/api/doctor/account', { method: 'PUT', body: payload });
  return data.doctor;
}

export async function listPatients(): Promise<DoctorPatient[]> {
  const data = await apiRequest<{ patients?: DoctorPatient[] }>('/api/patients');
  return data.patients || [];
}

export async function getPatient(id: string): Promise<DoctorPatient> {
  const data = await apiRequest<{ patient: DoctorPatient }>(`/api/patients/${id}`);
  return data.patient;
}

export async function listMedicalRecords(patientId: string): Promise<MedicalRecord[]> {
  const data = await apiRequest<{ records?: MedicalRecord[] }>(`/api/patients/${patientId}/records`);
  return data.records || [];
}

/* ---------- AI visit brief (prepare, don't diagnose) ---------- */

export async function getIntakeStatus(): Promise<boolean> {
  const data = await apiRequest<{ available?: boolean }>('/api/ai/intake/status');
  return Boolean(data.available);
}

export async function getIntakeQuestions(description: string): Promise<IntakeQuestionsResult> {
  return apiRequest<IntakeQuestionsResult>('/api/ai/intake/questions', { method: 'POST', body: { description, consent: true } });
}

export async function submitIntake(appointmentId: string, description: string, answers: { question: string; answer: string }[]): Promise<IntakeSubmitResult> {
  return apiRequest<IntakeSubmitResult>(`/api/appointments/${appointmentId}/intake`, {
    method: 'POST',
    body: { description, answers, consent: true },
  });
}

/* ---------- Health chat ("Ask Aido": general info and triage, never a diagnosis) ---------- */

export async function sendChat(messages: ChatMessage[]): Promise<ChatResult> {
  return apiRequest<ChatResult>('/api/ai/chat', { method: 'POST', body: { messages, consent: true } });
}

export async function submitIntakeFromChat(appointmentId: string, chat: ChatMessage[]): Promise<IntakeSubmitResult> {
  return apiRequest<IntakeSubmitResult>(`/api/appointments/${appointmentId}/intake`, { method: 'POST', body: { chat, consent: true } });
}

/* ---------- Patient's own records (with prescriptions) ---------- */

export async function listMyRecords(): Promise<PatientRecord[]> {
  const data = await apiRequest<{ records?: PatientRecord[] }>('/api/patient/records');
  return data.records || [];
}
