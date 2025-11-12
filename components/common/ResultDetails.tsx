import React from 'react';
import { Test, QuestionType } from '../../types';

interface ResultDetailsProps {
    test: Test;
    onBack: () => void;
}

const ResultDetails: React.FC<ResultDetailsProps> = ({ test, onBack }) => {

    const handleDownload = () => { let content = `Test Result: ${test.paper.title}\nStudent: ${test.studentName}\nScore: ${test.score} / ${test.paper.questions.length}\nDate: ${test.submittedAt.toLocaleString()}\n========================================\n\n`; test.paper.questions.forEach((q, index) => { content += `Q${index + 1}: ${q.text}\n`; if (q.type === QuestionType.MCQ) { const studentAnswerIndex = test.answers[index]; const correctAnswerIndex = q.correctAnswerIndex; const studentAnswerText = studentAnswerIndex !== null ? q.options?.[studentAnswerIndex] : "Not Answered"; const correctAnswerText = q.options?.[correctAnswerIndex!]; q.options?.forEach((opt, i) => { content += `  ${String.fromCharCode(97 + i)}) ${opt}\n`; }); content += `\nYour Answer: ${studentAnswerText}\nCorrect Answer: ${correctAnswerText}\nResult: ${studentAnswerIndex === correctAnswerIndex ? "Correct" : "Incorrect"}\n\n`; } }); const blob = new Blob([content], { type: 'text/plain;charset=utf-8' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `Result_${test.studentName.replace(/\s/g, '_')}_${test.paper.title.replace(/\s/g, '_')}.txt`; document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(url); };

    const percentage = Math.round((test.score / test.paper.questions.length) * 100);
    
    return (
        <div className="animate-reveal">
            <div className={`flex justify-between items-start mb-6 border-b border-brand-primary/20 pb-4`}>
                <div>
                    <h3 className={`text-2xl font-bold text-brand-text font-display`}>{test.paper.title}</h3>
                    <p className='text-brand-text/80'>Student: {test.studentName}</p>
                    <p className='text-brand-text/80'>Taken on: {test.submittedAt.toLocaleString()}</p>
                </div>
                <div className="text-right">
                    <p className={`text-lg font-semibold text-brand-text`}>Score</p>
                    <p className={`text-4xl font-bold ${percentage >= 70 ? 'text-green-400' : percentage >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>{test.score} / {test.paper.questions.length}</p>
                    <p className={`font-semibold text-brand-text/80`}>{percentage}%</p>
                </div>
            </div>

            <div className="space-y-6">
                {test.paper.questions.map((q, index) => {
                    const studentAnswerIndex = test.answers[index];
                    const correctAnswerIndex = q.correctAnswerIndex;

                    return (
                        <div key={q.id} className={`border border-brand-primary/20 rounded-lg p-4 bg-brand-bg/30`}>
                            <p className={`font-semibold text-brand-text`}>{`${index + 1}. ${q.text}`}</p>
                            {q.type === QuestionType.MCQ && (
                                <ul className="mt-2 space-y-1 pl-2">
                                    {q.options?.map((opt, i) => {
                                        const isStudentAnswer = studentAnswerIndex === i;
                                        const isCorrectAnswer = correctAnswerIndex === i;
                                        let classes = "flex items-center p-2 rounded-md ";

                                        if (isCorrectAnswer) {
                                            classes += "bg-green-500/20 text-green-300 font-semibold";
                                        } else if (isStudentAnswer) {
                                            classes += "bg-red-500/20 text-red-400 line-through";
                                        } else {
                                            classes += 'text-brand-text/80';
                                        }

                                        return <li key={i} className={classes}>{opt}</li>;
                                    })}
                                </ul>
                            )}
                        </div>
                    );
                })}
            </div>
            
             <div className="mt-8 flex flex-wrap gap-4 justify-end">
                <button onClick={onBack} className={`font-bold py-2 px-6 rounded-lg transition duration-300 bg-brand-primary/20 text-brand-text hover:bg-brand-primary/40`}>
                    &larr; Back to Results
                </button>
                 <button onClick={handleDownload} className={`relative group font-bold py-2 px-6 rounded-lg overflow-hidden transition-all duration-300 shadow-lg bg-brand-primary text-brand-text hover:bg-brand-secondary shadow-brand-primary/30`}>
                    <span className="relative z-10">Download Result</span>
                    <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                </button>
            </div>

        </div>
    );
};

export default ResultDetails;