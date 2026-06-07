export type Role = 'student' | 'teacher';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  groupId?: number;
  avatarUrl?: string;
}

export interface Group {
  id: number;
  name: string;
}

export interface Subject {
  id: number;
  name: string;
  teacherId: number;
  teacherName?: string;
}

export interface ScheduleLesson {
  id: number;
  subjectId: number;
  subjectName: string;
  teacherName: string;
  groupId: number;
  groupName?: string;
  date: string;
  startTime: string;
  endTime: string;
  room?: string;
  type: 'lecture' | 'lab' | 'practice' | 'test';
}

export type AttendanceStatus = 'present' | 'absent' | 'late';
export type GradeValue = 1 | 2 | 3 | 4 | 5 | null;

export interface JournalCell {
  studentId: number;
  lessonId: number;
  grade: GradeValue;
  attendance: AttendanceStatus;
}

export interface JournalLesson {
  id: number;
  date: string;
  topic?: string;
  type: 'lecture' | 'lab' | 'practice' | 'test';
  room?: string;
  startTime?: string;
  endTime?: string;
  subjectId?: number;
  subjectName?: string;
}

export interface JournalStudent {
  id: number;
  name: string;
  isExpelled: boolean;
  isNew: boolean;
}

export interface JournalData {
  lessons: JournalLesson[];
  students: JournalStudent[];
  cells: JournalCell[];
}

export type WorkType = 'lab' | 'practice' | 'test' | 'oral';

export interface SubjectWork {
  id: number;
  subjectId: number;
  title: string;
  type: WorkType;
  deadline?: string;
  description?: string;
  isTeamWork: boolean;
  maxTeamSize?: number;
  materials?: WorkMaterial[];
}

export interface WorkMaterial {
  id: number;
  url: string;
  name?: string | null;
}

export interface Submission {
  id: number;
  workId: number;
  studentId: number;
  studentName?: string;
  fileUrl?: string;
  fileName?: string;
  submittedAt?: string;
  grade: GradeValue;
  comment?: string;
  isLate?: boolean;
  teammates?: { id: number; name: string }[];
}

export interface Classmate {
  id: number;
  name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
