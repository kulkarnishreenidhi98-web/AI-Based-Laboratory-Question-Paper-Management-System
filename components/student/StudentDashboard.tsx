import React, { useState } from 'react';
import { Role, User, Test } from '../../types';
import DashboardLayout from '../common/DashboardLayout';
import { HomeIcon, PencilAltIcon, ChartBarIcon, ChatIcon, LogoutIcon, MicrophoneIcon, UserIcon, CogIcon } from '../common/Icons';
import StudentDashboardHome from './StudentDashboardHome';
import TakeTest from './TakeTest';
import Results from './Results';
import Chatbot from '../common/Chatbot';
import VoiceChat from '../common/VoiceChat';
import Profile from '../common/Profile';
import Settings from '../common/Settings';
import ResultDetails from '../common/ResultDetails';

interface StudentDashboardProps {
    user: User;
    onLogout: () => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, onLogout }) => {
    const [activeView, setActiveView] = useState('home');
    const [viewingResult, setViewingResult] = useState<Test | null>(null);

    const navItems = [
        { label: 'Dashboard', icon: <HomeIcon />, view: 'home' },
        { label: 'Take Test', icon: <PencilAltIcon />, view: 'takeTest' },
        { label: 'My Results', icon: <ChartBarIcon />, view: 'myResults' },
        { label: 'AI Study Buddy', icon: <ChatIcon />, view: 'aiStudyBuddy' },
        { label: 'Voice Assistant', icon: <MicrophoneIcon />, view: 'voiceAssistant' },
        { label: 'Profile', icon: <UserIcon />, view: 'profile' },
        { label: 'Settings', icon: <CogIcon />, view: 'settings' },
        { label: 'Logout', icon: <LogoutIcon />, view: 'logout' },
    ];

    const handleViewDetails = (test: Test) => {
        setViewingResult(test);
        setActiveView('myResults');
    };

    const renderContent = () => {
        let content;
        switch (activeView) {
            case 'home':
                return <StudentDashboardHome setActiveView={setActiveView} onViewDetails={handleViewDetails} />;
            case 'takeTest':
                content = <TakeTest onViewDetails={handleViewDetails} />;
                break;
            case 'myResults':
                content = viewingResult ? 
                    <ResultDetails test={viewingResult} onBack={() => setViewingResult(null)} /> : 
                    <Results onViewDetails={setViewingResult} />;
                break;
            case 'aiStudyBuddy':
                content = <Chatbot role={Role.Student} />;
                break;
            case 'voiceAssistant':
                content = <VoiceChat role={Role.Student} />;
                break;
            case 'profile':
                content = <Profile />;
                break;
            case 'settings':
                content = <Settings />;
                break;
            default:
                return <StudentDashboardHome setActiveView={setActiveView} onViewDetails={handleViewDetails} />;
        }
        return content;
    };

    return (
        <DashboardLayout
            user={user}
            onLogout={onLogout}
            navItems={navItems}
            activeView={activeView}
            setActiveView={setActiveView}
        >
             <div className="bg-brand-card/70 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-6 animate-slide-in">
                {renderContent()}
            </div>
        </DashboardLayout>
    );
};

export default StudentDashboard;