export interface Course {
  id: string;
  name: string;
  materialCount: number;
}

export interface Material {
  id: string;
  fileName: string;
  courseName: string;
  courseId: string;
  semester: string;
  materialType: string;
  examType?: string;
  description?: string;
  fileType: string;
  fileUrl?: string;
  upvotes: number;
  downvotes: number;
  downloadCount?: number;
}

