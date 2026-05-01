export type UserRole = 'Admin' | 'Student';
export type UserStatus = 'Active' | 'Suspended' | 'Graduated';
export type ViewMode = 'Admin' | 'User';

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  role: UserRole;
  divisions: string[];
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}


export type Division = 'Competitive Programming' | 'Development' | 'Cyber Security' | 'Capacity Building' | 'Data Science';

export interface BootcampMemberRole {
  _id: string;
  user: User;
  role: 'Instructor' | 'Helper' | 'Student';
  joinedAt: string;
}

export interface Bootcamp {
  _id: string;
  name: string;
  division: Division;
  description: string;
  startDate?: string;
  endDate?: string;
  leadInstructor?: User | string;
  members?: BootcampMemberRole[];
  sessions?: Session[];
  tasks?: Task[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BootcampMemberPermissions {
  studentManagement: boolean;
  sessions: boolean;
  attendance: boolean;
  content: boolean;
  tasks: boolean;
  groups: boolean;
  analytics: boolean;
}

export interface BootcampMember {
  _id: string;
  bootcamp_id: string;
  user: string;
  permissions: BootcampMemberPermissions;
  createdAt: string;
  updatedAt: string;
}

export interface SessionResource {
  name: string;
  url: string;
}

export interface Session {
  _id: string;
  bootcamp: string;
  title: string;
  description: string;
  type: 'online' | 'onPlace';
  startTime: string;
  endTime: string;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
  location?: string;
  link?: string;
  teacher?: string;
  instructor?: string;
  resources?: SessionResource[];
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  _id: string;
  bootcamp: string;
  title: string;
  description: string;
  deadline: string;
  submissionType: 'File' | 'Link' | 'Both';
  maxScore: number;
  instructor: User | string;
  markedBy?: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface Submission {
  _id: string;
  task: string | Task;
  student: User | string;
  bootcamp: string;
  fileUrl?: string;
  githubLink?: string;
  status: 'Pending' | 'Graded' | 'Returned';
  score?: number;
  instructorFeedback?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface Attendance {
  _id: string;
  session: string;
  student: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  note?: string;
  markedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Group {
  _id: string;
  bootcamp: string;
  name: string;
  description: string;
  members?: User[];
  createdAt: string;
  updatedAt: string;
}

export interface Announcement {
  _id: string;
  bootcamp: string;
  title: string;
  content: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyProgress {
  _id: string;
  bootcamp: string;
  group: string;
  week: number;
  progress: string;
  challenges?: string;
  submittedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  viewMode: ViewMode;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setUser: (user: User) => void;
  toggleViewMode: () => void;
  refreshAccessToken: () => Promise<void>;
}
