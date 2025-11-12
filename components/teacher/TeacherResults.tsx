import React, { useContext } from 'react';
import { AppContext } from '../../contexts/AppContext';
import { Test } from '../../types';

interface TeacherResultsProps {
    onViewDetails: (test: Test) => void;
}

const TeacherResults: React.FC<TeacherResultsProps> = ({ onViewDetails }) => {
    const { tests, papers, currentUser } = useContext(AppContext);

    if (!currentUser) return null;

    const teacherPaperIds = new Set(papers.filter(p => p.teacherId === currentUser.id).map(p => p.id));
    const teacherVisibleTests = tests.filter(t => teacherPaperIds.has(t.paper.id));


    return (
        <div>
            <h3 className="text-2xl font-bold mb-6 text-brand-text font-display">Student Results</h3>
            {teacherVisibleTests.length > 0 ? (
                 <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-brand-primary/20">
                            <tr>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Student Name</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Test Title</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Score</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Date Taken</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-brand-text/90">
                            {teacherVisibleTests.map(result => (
                                <tr key={result.id} className="border-b border-brand-primary/10 hover:bg-brand-primary/10">
                                    <td className="text-left py-3 px-4 font-semibold">{result.studentName}</td>
                                    <td className="text-left py-3 px-4">{result.paper.title}</td>
                                    <td className="text-left py-3 px-4 font-semibold">{`${result.score} / ${result.paper.questions.length}`}</td>
                                    <td className="text-left py-3 px-4">{result.submittedAt.toLocaleDateString()}</td>
                                    <td className="text-left py-3 px-4">
                                        <button onClick={() => onViewDetails(result)} className="text-brand-secondary hover:underline font-semibold">View Details</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-brand-text/80">No students have completed any of your tests yet.</p>
            )}
        </div>
    );
};

export default TeacherResults;