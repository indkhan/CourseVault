export type MaterialType = 'notes' | 'slides' | 'exam' | 'cheatsheet' | 'assignment' | 'code' | 'other';
export type ExamType = 'final' | 'midterm' | 'quiz' | 'assignment' | 'unknown';
export type ReportReason = 'copyright' | 'wrong_course' | 'low_quality' | 'illegal';
export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  email: string;
  display_name: string | null;
  is_anonymous: boolean;
  role: UserRole;
  created_at: string;
}

export interface Course {
  id: string;
  name: string;
  created_at: string;
}

export interface Material {
  id: string;
  course_id: string;
  uploader_id: string;
  title: string;
  file_name: string;
  file_type: string;
  material_type: MaterialType;
  exam_type: ExamType | null;
  semester: string;
  description: string | null;
  storage_path: string;
  upvotes: number;
  downvotes: number;
  downloads: number;
  created_at: string;
  updated_at: string;
}

export interface Vote {
  id: string;
  user_id: string;
  material_id: string;
  value: number;
}

export interface Report {
  id: string;
  material_id: string;
  reporter_id: string;
  reason: ReportReason;
  comment: string | null;
  created_at: string;
}

export interface MaterialWithCourse extends Material {
  course_name: string;
}

export interface MaterialWithVote extends MaterialWithCourse {
  user_vote: number | null;
}
