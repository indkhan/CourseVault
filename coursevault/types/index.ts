export interface Course {
  id: string;
  name: string;
  materialCount: number;
}

export interface Material {
  id: string;
  course_id: string;
  uploader_id: string;
  title: string;
  file_name: string;
  file_type: string;
  material_type: string;
  exam_type?: string | null;
  semester: string;
  description?: string | null;
  storage_path: string;
  upvotes: number;
  downvotes: number;
  downloads: number;
  created_at: string;
  updated_at: string;
  course_name: string;
}

