export interface StudentProfile {
  name: string;
  rollNo: string;
  branch: string;
  semester: string;
  academicYear: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  bloodGroup: string;
  address: string;
  guardianName: string;
  guardianPhone: string;
  advisorName: string;
  advisorEmail: string;
  photoUrl: string;
  attendancePercentage: number;
  cgpa: number;
  totalCredits: number;
  feeStatus: 'Paid' | 'Pending' | 'Partial';
  pendingFeeAmount: number;
  batch: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  instructor: string;
  instructorEmail: string;
  room: string;
  schedule: string;
  syllabusCompletion: number; // percentage
  type: 'Theory' | 'Lab' | 'Elective';
  grade?: string;
  attendancePercentage: number;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  subjectCode: string;
  subjectName: string;
  status: 'Present' | 'Absent' | 'Late' | 'Leave';
  timeSlot: string;
}

export interface SubjectAttendance {
  code: string;
  name: string;
  conducted: number;
  attended: number;
  percentage: number;
  requiredFor75: number; // how many more classes needed to reach 75% or maintain
}

export interface SubjectMark {
  subjectCode: string;
  subjectName: string;
  credits: number;
  midSemMarks: number;
  maxMidSem: number;
  endSemMarks: number;
  maxEndSem: number;
  internalMarks: number;
  maxInternal: number;
  totalMarks: number;
  grade: string;
  gradePoint: number;
}

export interface SemesterResult {
  semester: string;
  sgpa: number;
  cgpa: number;
  totalCredits: number;
  creditsEarned: number;
  status: 'Passed' | 'Promoted' | 'Awaited';
  subjects: SubjectMark[];
}

export interface FeeItem {
  id: string;
  title: string;
  category: 'Tuition' | 'Exam' | 'Hostel' | 'Library' | 'Lab' | 'Other';
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  paidDate?: string;
  transactionId?: string;
}

export interface Notice {
  id: string;
  title: string;
  category: 'Academic' | 'Exams' | 'Placements' | 'Events' | 'Hostel' | 'General';
  date: string;
  author: string;
  priority: 'High' | 'Medium' | 'Low';
  content: string;
  isNew?: boolean;
  attachmentName?: string;
}

export interface TimetableEntry {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  period: number;
  time: string;
  subjectCode: string;
  subjectName: string;
  room: string;
  instructor: string;
  type: 'Lecture' | 'Lab' | 'Tutorial' | 'Break';
}

export interface IBMAppIDConfig {
  tenantId: string;
  clientId: string;
  oauthServerUrl: string;
  redirectUri: string;
  isConfigured: boolean;
  region: string;
}

export interface UserSession {
  isAuthenticated: boolean;
  student: StudentProfile;
  authProvider: 'IBM Cloud App ID' | 'Demo Mode';
  idToken?: string;
  accessToken?: string;
  loginTime?: string;
}

export type ViewType =
  | 'dashboard'
  | 'profile'
  | 'courses'
  | 'attendance'
  | 'marks'
  | 'fees'
  | 'timetable'
  | 'notices'
  | 'appid-config'
  | 'github-export';
