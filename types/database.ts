export type UserRole = "kine" | "kine_admin" | "patient";
export type PatientStatus = "active" | "paused" | "archived" | "unlinked";
export type AppointmentStatus = "requested" | "confirmed" | "cancelled" | "completed";
export type RequestStatus = "pending" | "accepted" | "refused" | "counter_proposed";
export type Difficulty = "easy" | "correct" | "hard";
export type ResourceType = "room" | "machine";
export type ExerciseLevel = "débutant" | "intermédiaire" | "avancé";

export interface Profile {
  id: string;
  role: UserRole;
  first_name: string;
  last_name: string;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface KineProfile {
  user_id: string;
  speciality: string | null;
  cabinet_code: string | null;
  mfa_enrolled_at: string | null;
}

export interface PatientProfile {
  user_id: string;
  birth_date: string;
  kine_id: string | null;
  status: PatientStatus;
  pathology: string | null;
  prescriber_name: string | null;
  consent_rgpd_at: string;
  consent_charter_at: string;
  created_at: string;
}

export interface Assessment {
  id: string;
  patient_id: string;
  kine_id: string;
  kind: "initial" | "reassessment";
  anamnesis: string | null;
  medical_history: string | null;
  clinical_exam: Record<string, unknown> | null;
  eva_initial: number | null;
  goals: string[] | null;
  created_at: string;
}

export interface Session {
  id: string;
  patient_id: string;
  kine_id: string;
  date: string;
  duration_min: number;
  eva: number | null;
  techniques: string[] | null;
  notes: string | null;
  voice_note_url: string | null;
  media_urls: string[] | null;
  created_at: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  kine_id: string;
  start_at: string;
  duration_min: number;
  reason: string | null;
  status: AppointmentStatus;
  created_at: string;
}

export interface AppointmentRequest {
  id: string;
  patient_id: string;
  kine_id: string;
  preferred_date: string;
  preferred_period: "morning" | "afternoon" | "evening" | "any";
  reason: string | null;
  duration_min: number;
  status: RequestStatus;
  counter_proposal: string | null;
  created_at: string;
}

export interface Exercise {
  id: string;
  name: string;
  body_zone: string;
  description: string | null;
  consignes: string | null;
  vimeo_url: string | null;
  thumbnail_url: string | null;
  level: ExerciseLevel | null;
  created_by: string | null;
  created_at: string;
}

export interface ExerciseProgram {
  id: string;
  patient_id: string;
  kine_id: string;
  start_date: string;
  end_date: string;
  status: string;
  created_at: string;
}

export interface ProgramExercise {
  id: string;
  program_id: string;
  exercise_id: string;
  sets: number;
  reps: number | null;
  duration_sec: number | null;
  frequency: string;
  notes: string | null;
}

export interface ExerciseCompletion {
  id: string;
  program_exercise_id: string;
  patient_id: string;
  completed_at: string;
  pain_eva: number | null;
  difficulty: Difficulty | null;
  note: string | null;
}

export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  description: string | null;
  location: string | null;
}

export interface ResourceBooking {
  id: string;
  resource_id: string;
  kine_id: string;
  appointment_id: string | null;
  start_at: string;
  end_at: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  patient_id: string;
  kine_id: string;
  last_message_at: string | null;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string | null;
  media_url: string | null;
  created_at: string;
  read_at: string | null;
}

export interface DailyLog {
  id: string;
  patient_id: string;
  date: string;
  eva: number | null;
  free_note: string | null;
  photo_urls: string[] | null;
}

export interface AuditLog {
  id: number;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface AvailabilitySlot {
  id: string;
  kine_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  created_at: string;
}

// Joined types (with profile data)
export interface PatientWithProfile extends PatientProfile {
  profile: Profile;
}

export interface AppointmentWithDetails extends Appointment {
  patient?: Profile;
  kine?: Profile;
}

export interface ProgramExerciseWithExercise extends ProgramExercise {
  exercise: Exercise;
}

export interface ExerciseProgramWithExercises extends ExerciseProgram {
  program_exercises: ProgramExerciseWithExercise[];
}

export interface MessageWithSender extends Message {
  sender?: Profile;
}

export interface ConversationWithDetails extends Conversation {
  patient?: Profile;
  kine?: Profile;
  latest_message?: Message;
  unread_count?: number;
}
