export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

export interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  name?: string;
  specialty?: string;
  specialties?: string[];
  title?: string;
  experience?: number;
  rating?: number;
  reviewCount?: number;
  bio?: string;
  education?: string;
  languages?: string[];
  consultationFee?: number;
  location?: string;
  licenseNumber?: string;
  /** Day of week (0 = Sunday) -> list of "HH:mm" start times */
  availability?: Record<string, string[]>;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  queueNumber?: number | null;
  queueStatus?: string;
  cancelledAt?: string | null;
  createdAt?: string;
  consultationType?: string;
  location?: string;
  doctor?: { id: string; firstName?: string; lastName?: string; name?: string; specialty?: string };
  patient?: { id: string; firstName?: string; lastName?: string; phone?: string; allergies?: string[] };
  intakeBrief?: VisitBrief | null;
  intakeAt?: string | null;
}

export interface PatientProfile {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  allergies?: string[];
}

export interface DoctorPatient {
  id: string;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  gender?: string;
  phone?: string;
  allergies?: string[];
  lastVisit?: string;
  user?: { email?: string };
  appointments?: { id: string; appointmentDate: string; startTime?: string; status: string; queueNumber?: number }[];
}

export interface MedicalRecord {
  id: string;
  title: string;
  diagnosis?: string;
  status?: string;
  createdAt: string;
  prescriptions?: { id: string; medication: string }[];
}

export interface WorkingHours {
  id: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  isActive?: boolean;
}

export interface VisitBrief {
  emergency: boolean;
  mainConcern: string;
  duration: string;
  severity: 'mild' | 'moderate' | 'severe' | 'unclear';
  notableDetails: string[];
  patientLanguage?: string;
  source?: 'ai' | 'rules';
}

export interface EmergencyGuidance {
  title: string;
  message: string;
  numbers: { label: string; phone: string }[];
}

export type IntakeQuestionsResult =
  | { emergency: false; questions: string[] }
  | { emergency: true; guidance: EmergencyGuidance; redFlags?: { id: string; label: string }[] };

export interface IntakeSubmitResult {
  appointmentId: string;
  brief: VisitBrief;
  emergency: boolean;
  guidance?: EmergencyGuidance;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResult {
  reply: string;
  emergency: boolean;
  urgency: 'self_care' | 'see_doctor' | 'see_doctor_soon' | 'emergency';
  suggestedSpecialty: string | null;
  readyToBook: boolean;
  guidance?: EmergencyGuidance;
}

export interface Prescription {
  id?: string;
  medication: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
  instructions?: string;
  status?: string;
}

export interface PatientRecord {
  id: string;
  title: string;
  summary?: string;
  diagnosis?: string;
  treatment?: string;
  notes?: string;
  createdAt: string;
  prescriptions: Prescription[];
  doctor?: { firstName?: string; lastName?: string; specialty?: string };
}
