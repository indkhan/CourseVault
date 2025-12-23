export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          display_name: string | null
          is_anonymous: boolean
          role: 'user' | 'admin'
          created_at: string
        }
        Insert: {
          id: string
          email: string
          display_name?: string | null
          is_anonymous?: boolean
          role?: 'user' | 'admin'
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          display_name?: string | null
          is_anonymous?: boolean
          role?: 'user' | 'admin'
          created_at?: string
        }
      }
      courses: {
        Row: {
          id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_at?: string
        }
      }
      materials: {
        Row: {
          id: string
          course_id: string
          uploader_id: string
          file_name: string
          file_type: string
          material_type: 'notes' | 'slides' | 'exam' | 'cheatsheet' | 'assignment' | 'code' | 'other'
          exam_type: 'final' | 'midterm' | 'quiz' | 'assignment' | 'unknown' | null
          semester: string
          description: string | null
          storage_path: string
          upvotes: number
          downvotes: number
          downloads: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          course_id: string
          uploader_id: string
          file_name: string
          file_type: string
          material_type: 'notes' | 'slides' | 'exam' | 'cheatsheet' | 'assignment' | 'code' | 'other'
          exam_type?: 'final' | 'midterm' | 'quiz' | 'assignment' | 'unknown' | null
          semester: string
          description?: string | null
          storage_path: string
          upvotes?: number
          downvotes?: number
          downloads?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          course_id?: string
          uploader_id?: string
          file_name?: string
          file_type?: string
          material_type?: 'notes' | 'slides' | 'exam' | 'cheatsheet' | 'assignment' | 'code' | 'other'
          exam_type?: 'final' | 'midterm' | 'quiz' | 'assignment' | 'unknown' | null
          semester?: string
          description?: string | null
          storage_path?: string
          upvotes?: number
          downvotes?: number
          downloads?: number
          created_at?: string
          updated_at?: string
        }
      }
      votes: {
        Row: {
          id: string
          user_id: string
          material_id: string
          value: number
        }
        Insert: {
          id?: string
          user_id: string
          material_id: string
          value: number
        }
        Update: {
          id?: string
          user_id?: string
          material_id?: string
          value?: number
        }
      }
      reports: {
        Row: {
          id: string
          material_id: string
          reporter_id: string
          reason: 'copyright' | 'wrong_course' | 'low_quality' | 'illegal'
          comment: string | null
          created_at: string
        }
        Insert: {
          id?: string
          material_id: string
          reporter_id: string
          reason: 'copyright' | 'wrong_course' | 'low_quality' | 'illegal'
          comment?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          material_id?: string
          reporter_id?: string
          reason?: 'copyright' | 'wrong_course' | 'low_quality' | 'illegal'
          comment?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      material_type: 'notes' | 'slides' | 'exam' | 'cheatsheet' | 'assignment' | 'code' | 'other'
      exam_type: 'final' | 'midterm' | 'quiz' | 'assignment' | 'unknown'
      report_reason: 'copyright' | 'wrong_course' | 'low_quality' | 'illegal'
      user_role: 'user' | 'admin'
    }
  }
}
