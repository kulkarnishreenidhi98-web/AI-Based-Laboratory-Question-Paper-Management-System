export enum Page {
    Home = 'home',
    About = 'about',
    Contact = 'contact',
    TeacherLogin = 'teacher-login',
    StudentLogin = 'student-login',
    TeacherRegister = 'teacher-register',
    StudentRegister = 'student-register',
    TeacherDashboard = 'teacher-dashboard',
    StudentDashboard = 'student-dashboard',
}

export enum Role {
    Teacher = 'Teacher',
    Student = 'Student',
}

export interface User {
    id: string;
    name: string;
    email: string;
    password?: string; // For mock auth
    role: Role;
    profilePicture: string;
}

export enum Difficulty {
    Easy = 'Easy',
    Medium = 'Medium',
    Hard = 'Hard',
}

export enum QuestionType {
    MCQ = 'MCQ',
    Descriptive = 'Descriptive',
}

export interface Question {
    id: string;
    text: string;
    options?: string[];
    correctAnswerIndex?: number;
    answerKey?: string;
    difficulty: Difficulty;
    topic: string;
    type: QuestionType;
}

export interface Paper {
    id: string;
    title: string;
    topic: string;
    difficulty: Difficulty;
    questions: Question[];
    teacherId: string;
}

export interface Test {
    id: string;
    paper: Paper;
    studentName: string;
    studentId: string;
    answers: (number | null)[]; // For MCQ
    score: number;
    submittedAt: Date;
}

export interface ChatMessage {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    isLoading?: boolean;
}
