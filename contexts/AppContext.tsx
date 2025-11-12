// Fix: Create the AppContext and AppProvider to manage global state.
import React, { createContext, useState, ReactNode } from 'react';
import { User, Role, Paper, Test, ChatMessage, QuestionType, Difficulty } from '../types';

// Initial mock data
const initialUsers: User[] = [
    { id: 't1', name: 'Dr. Evelyn Reed', email: 'teacher@example.com', password: 'password', role: Role.Teacher, profilePicture: 'https://i.pravatar.cc/150?u=teacher1' },
    { id: 's1', name: 'Alex Johnson', email: 'student@example.com', password: 'password', role: Role.Student, profilePicture: 'https://i.pravatar.cc/150?u=student1' },
];

const initialPapers: Paper[] = [
    {
        id: 'paper-1',
        title: 'Biology Basics Test (Easy)',
        topic: 'Biology',
        difficulty: Difficulty.Easy,
        teacherId: 't1',
        questions: [
            { id: 'q1', text: 'What is the powerhouse of the cell?', options: ['Nucleus', 'Mitochondrion', 'Ribosome', 'Chloroplast'], correctAnswerIndex: 1, difficulty: Difficulty.Easy, topic: 'Biology', type: QuestionType.MCQ },
            { id: 'q2', text: 'Which gas do plants absorb from the atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], correctAnswerIndex: 2, difficulty: Difficulty.Easy, topic: 'Biology', type: QuestionType.MCQ },
        ]
    }
];

const initialTests: Test[] = [
    {
        id: 'test-1',
        paper: initialPapers[0],
        studentName: 'Alex Johnson',
        studentId: 's1',
        answers: [1, 1],
        score: 1,
        submittedAt: new Date(Date.now() - 86400000), // 1 day ago
    }
];

// Define the shape of the context data
interface AppContextType {
    currentUser: User | null;
    users: User[];
    papers: Paper[];
    tests: Test[];
    chatHistories: { [userId: string]: ChatMessage[] };
    chatArchives: { [userId: string]: ChatMessage[][] };
    initialChatMessage: ChatMessage;
    login: (email: string, password: string) => boolean;
    logout: () => void;
    register: (name: string, email: string, password: string, role: Role) => void;
    addPaper: (paper: Paper) => void;
    addTest: (test: Test) => void;
    updateUser: (user: User) => void;
    setChatHistory: (userId: string, messages: ChatMessage[]) => void;
    clearChatHistory: (userId: string) => void;
    loadArchivedChat: (userId: string, archiveIndex: number) => void;
}

// Create the context
export const AppContext = createContext<AppContextType>({} as AppContextType);

// Create the provider component
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [papers, setPapers] = useState<Paper[]>(initialPapers);
    const [tests, setTests] = useState<Test[]>(initialTests);

    const initialChatMessage: ChatMessage = {
        id: 'initial',
        text: "Hello! How can I help you today?",
        sender: 'ai'
    };

    const [chatHistories, setChatHistories] = useState<{ [userId: string]: ChatMessage[] }>({});
    const [chatArchives, setChatArchives] = useState<{ [userId: string]: ChatMessage[][] }>({});

    const login = (email: string, password: string): boolean => {
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            setCurrentUser(user);
            return true;
        }
        return false;
    };

    const logout = () => {
        setCurrentUser(null);
    };

    const register = (name: string, email: string, password: string, role: Role) => {
        if (users.some(u => u.email === email)) {
            throw new Error('User with this email already exists.');
        }
        const newUser: User = {
            id: `user-${Date.now()}`,
            name,
            email,
            password,
            role,
            profilePicture: `https://i.pravatar.cc/150?u=${email}`
        };
        setUsers(prev => [...prev, newUser]);
        setCurrentUser(newUser); // Auto-login after registration
    };

    const addPaper = (paper: Paper) => {
        setPapers(prev => [...prev, paper]);
    };

    const addTest = (test: Test) => {
        setTests(prev => [...prev, test]);
    };
    
    const updateUser = (updatedUser: User) => {
        if (currentUser && currentUser.id === updatedUser.id) {
            setCurrentUser(updatedUser);
        }
        setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
    };

    const setChatHistory = (userId: string, messages: ChatMessage[]) => {
        setChatHistories(prev => ({...prev, [userId]: messages}));
    };
    
    const clearChatHistory = (userId: string) => {
        const currentHistory = chatHistories[userId];
        if (currentHistory && currentHistory.length > 1) { // Don't archive initial message only
            const newArchives = [...(chatArchives[userId] || []), currentHistory];
            setChatArchives(prev => ({ ...prev, [userId]: newArchives }));
        }
        setChatHistories(prev => ({ ...prev, [userId]: [initialChatMessage] }));
    };

    const loadArchivedChat = (userId: string, archiveIndex: number) => {
        const userArchives = chatArchives[userId];
        if (userArchives && userArchives[archiveIndex]) {
            setChatHistory(userId, userArchives[archiveIndex]);
        }
    };


    const contextValue: AppContextType = {
        currentUser,
        users,
        papers,
        tests,
        login,
        logout,
        register,
        addPaper,
        addTest,
        updateUser,
        chatHistories,
        chatArchives,
        initialChatMessage,
        setChatHistory,
        clearChatHistory,
        loadArchivedChat,
    };

    return (
        <AppContext.Provider value={contextValue}>
            {children}
        </AppContext.Provider>
    );
};
