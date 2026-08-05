import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  StudentProfile,
  Course,
  SubjectAttendance,
  AttendanceRecord,
  SemesterResult,
  FeeItem,
  Notice,
  TimetableEntry,
  IBMAppIDConfig,
  UserSession,
  ViewType,
} from '../types';
import {
  initialStudentProfile,
  initialCourses,
  initialSubjectAttendance,
  initialAttendanceRecords,
  initialSemesterResults,
  initialFeeItems,
  initialNotices,
  initialTimetable,
  initialIBMConfig,
} from '../data/mockData';

interface AuthContextType {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  student: StudentProfile;
  updateStudent: (updated: Partial<StudentProfile>) => void;
  courses: Course[];
  subjectAttendance: SubjectAttendance[];
  attendanceRecords: AttendanceRecord[];
  semesterResults: SemesterResult[];
  feeItems: FeeItem[];
  payFeeItem: (id: string) => void;
  notices: Notice[];
  addNotice: (notice: Omit<Notice, 'id' | 'date'>) => void;
  timetable: TimetableEntry[];
  darkMode: boolean;
  toggleDarkMode: () => void;
  ibmConfig: IBMAppIDConfig;
  updateIBMConfig: (config: Partial<IBMAppIDConfig>) => void;
  session: UserSession;
  loginWithIBMAppID: () => void;
  logout: () => void;
  showConfigModal: boolean;
  setShowConfigModal: (show: boolean) => void;
  unreadNoticesCount: number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [student, setStudent] = useState<StudentProfile>(initialStudentProfile);
  const [courses] = useState<Course[]>(initialCourses);
  const [subjectAttendance] = useState<SubjectAttendance[]>(initialSubjectAttendance);
  const [attendanceRecords] = useState<AttendanceRecord[]>(initialAttendanceRecords);
  const [semesterResults] = useState<SemesterResult[]>(initialSemesterResults);
  const [feeItems, setFeeItems] = useState<FeeItem[]>(initialFeeItems);
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [timetable] = useState<TimetableEntry[]>(initialTimetable);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });
  const [ibmConfig, setIbmConfig] = useState<IBMAppIDConfig>(initialIBMConfig);
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);

  const [session, setSession] = useState<UserSession>({
    isAuthenticated: false,
    student: initialStudentProfile,
    authProvider: 'IBM Cloud App ID',
    loginTime: new Date().toISOString(),
    idToken: 'eyJhbGciOiJSUzI1NiIsImtpZCI6ImlibS1hcHBpZC1rZXkifQ...',
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    fetch('/api/auth/session')
      .then((response) => response.json())
      .then((serverSession) => {
        if (serverSession.isAuthenticated && serverSession.student) {
          setStudent(serverSession.student);
          setSession(serverSession);
        }
      })
      .catch(() => {});
  }, []);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const updateStudent = (updated: Partial<StudentProfile>) => {
    setStudent((prev) => {
      const newProfile = { ...prev, ...updated };
      // Sync with server if available
      fetch('/api/student', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProfile),
      }).catch(() => {});
      return newProfile;
    });
  };

  const payFeeItem = (id: string) => {
    setFeeItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            status: 'Paid',
            paidDate: new Date().toISOString().split('T')[0],
            transactionId: `TXN-IBM-${Math.floor(1000000 + Math.random() * 9000000)}`,
          };
        }
        return item;
      })
    );

    // Recalculate pending fees
    setTimeout(() => {
      setFeeItems((latest) => {
        const pendingSum = latest
          .filter((f) => f.status === 'Pending')
          .reduce((sum, f) => sum + f.amount, 0);
        setStudent((s) => ({
          ...s,
          feeStatus: pendingSum === 0 ? 'Paid' : 'Pending',
          pendingFeeAmount: pendingSum,
        }));
        return latest;
      });
    }, 100);
  };

  const addNotice = (noticeData: Omit<Notice, 'id' | 'date'>) => {
    const newNotice: Notice = {
      ...noticeData,
      id: `n-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      isNew: true,
    };
    setNotices((prev) => [newNotice, ...prev]);
  };

  const updateIBMConfig = (config: Partial<IBMAppIDConfig>) => {
    setIbmConfig((prev) => ({ ...prev, ...config }));
  };

  const loginWithIBMAppID = () => {
    window.location.assign('/api/auth/login');
  };

  const logout = () => {
    setSession({
      isAuthenticated: false,
      student: student,
      authProvider: 'IBM Cloud App ID',
    });
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  };

  const unreadNoticesCount = notices.filter((n) => n.isNew).length;

  return (
    <AuthContext.Provider
      value={{
        currentView,
        setCurrentView,
        student,
        updateStudent,
        courses,
        subjectAttendance,
        attendanceRecords,
        semesterResults,
        feeItems,
        payFeeItem,
        notices,
        addNotice,
        timetable,
        darkMode,
        toggleDarkMode,
        ibmConfig,
        updateIBMConfig,
        session,
        loginWithIBMAppID,
        logout,
        showConfigModal,
        setShowConfigModal,
        unreadNoticesCount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
