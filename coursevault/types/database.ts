export type MaterialType = 'notes' | 'slides' | 'exam' | 'cheatsheet' | 'assignment' | 'code' | 'other';
export type ExamType = 'final' | 'midterm' | 'quiz' | 'assignment' | 'unknown';
export type ReportReason = 'copyright' | 'wrong_course' | 'low_quality' | 'illegal';
export type UserRole = 'user' | 'moderator' | 'admin';

export interface User {
  id: string;
  email: string;
  display_name: string | null;
  is_anonymous: boolean;
  role: UserRole;
  is_banned: boolean;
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
  reporter_id: string;
  target_type: 'material' | 'comment';
  target_id: string;
  reason: string;
  created_at: string;
}

export interface ReportWithDetails extends Report {
  reporter_email: string;
  // For material reports
  material_title?: string;
  material_id?: string;
  // For comment reports
  comment_content?: string;
  comment_material_id?: string;
}

export interface MaterialWithCourse extends Material {
  course_name: string;
}

export interface MaterialWithVote extends MaterialWithCourse {
  user_vote: number | null;
}
