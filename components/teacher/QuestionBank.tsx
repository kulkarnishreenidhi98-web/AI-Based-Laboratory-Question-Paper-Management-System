import React, { useState } from 'react';
import { Question, Difficulty, QuestionType } from '../../types';

// Mock initial data
const initialQuestions: Question[] = [
    { id: 'q1', text: 'What is the powerhouse of the cell?', options: ['Nucleus', 'Mitochondrion', 'Ribosome', 'Chloroplast'], correctAnswerIndex: 1, difficulty: Difficulty.Easy, topic: 'Biology', type: QuestionType.MCQ },
    { id: 'q2', text: 'What is H2O?', options: ['Salt', 'Water', 'Acid', 'Base'], correctAnswerIndex: 1, difficulty: Difficulty.Easy, topic: 'Chemistry', type: QuestionType.MCQ },
];

const QuestionBank: React.FC = () => {
    const [questions, setQuestions] = useState<Question[]>(initialQuestions);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

    const openModal = (question: Question | null = null) => {
        setEditingQuestion(question);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingQuestion(null);
    };

    const handleSave = (question: Question) => {
        if (editingQuestion) {
            setQuestions(questions.map(q => q.id === question.id ? question : q));
        } else {
            setQuestions([...questions, { ...question, id: `q${Date.now()}` }]);
        }
        closeModal();
    };
    
    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this question?')) {
            setQuestions(questions.filter(q => q.id !== id));
        }
    };


    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-brand-text font-display">Question Bank</h3>
                <button
                    onClick={() => openModal()}
                    className="relative group bg-brand-primary text-brand-text font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30"
                >
                    <span className="relative z-10">+ Add New Question</span>
                    <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                </button>
            </div>
            
            <div className="space-y-4">
                {questions.length > 0 ? questions.map(q => (
                    <div key={q.id} className="p-4 border border-brand-primary/20 rounded-lg bg-brand-bg/30">
                        <p className="font-semibold text-brand-text">{q.text}</p>
                        <div className="text-sm mt-2">
                           <span className={`px-2 py-1 rounded-full text-xs font-medium ${q.difficulty === Difficulty.Easy ? 'bg-green-500/20 text-green-300' : q.difficulty === Difficulty.Medium ? 'bg-yellow-500/20 text-yellow-300' : 'bg-red-500/20 text-red-300'}`}>{q.difficulty}</span>
                           <span className="ml-2 px-2 py-1 rounded-full text-xs font-medium bg-brand-primary/20 text-brand-secondary">{q.topic}</span>
                        </div>
                        <div className="mt-4 flex justify-end space-x-2">
                            <button onClick={() => openModal(q)} className="text-sm text-brand-secondary hover:underline">Edit</button>
                            <button onClick={() => handleDelete(q.id)} className="text-sm text-red-400 hover:underline">Delete</button>
                        </div>
                    </div>
                )) : <p className="text-brand-text/80">No questions in the bank. Add one to get started!</p>}
            </div>

            {isModalOpen && <QuestionModal question={editingQuestion} onSave={handleSave} onClose={closeModal} />}
        </div>
    );
};

const QuestionModal: React.FC<{ question: Question | null; onSave: (question: Question) => void; onClose: () => void; }> = ({ question, onSave, onClose }) => {
    const [formData, setFormData] = useState<Omit<Question, 'id' | 'type' | 'answerKey'>>({
        text: question?.text || '',
        options: question?.options || ['', '', '', ''],
        correctAnswerIndex: question?.correctAnswerIndex || 0,
        difficulty: question?.difficulty || Difficulty.Easy,
        topic: question?.topic || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...(formData.options || [])];
        newOptions[index] = value;
        setFormData(prev => ({ ...prev, options: newOptions }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, id: question?.id || '', type: QuestionType.MCQ });
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-brand-bg p-8 rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-brand-primary/30">
                <h2 className="text-2xl font-bold mb-6 text-brand-text font-display">{question ? 'Edit Question' : 'Add New Question'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-brand-text/80">Question Text</label>
                        <input type="text" name="text" value={formData.text} onChange={handleChange} className="mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-card text-brand-text" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text/80">Options</label>
                        {(formData.options || []).map((opt, i) => (
                            <input key={i} type="text" value={opt} onChange={(e) => handleOptionChange(i, e.target.value)} className="mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 mb-2 bg-brand-card text-brand-text" required />
                        ))}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text/80">Correct Answer</label>
                        <select name="correctAnswerIndex" value={formData.correctAnswerIndex} onChange={handleChange} className="mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 bg-brand-card text-brand-text">
                            {(formData.options || []).map((opt, i) => <option key={i} value={i}>{`Option ${i + 1}: ${opt}`}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-sm font-medium text-brand-text/80">Difficulty</label>
                           <select name="difficulty" value={formData.difficulty} onChange={handleChange} className="mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 bg-brand-card text-brand-text">
                               {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
                           </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-brand-text/80">Topic</label>
                            <input type="text" name="topic" value={formData.topic} onChange={handleChange} className="mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 bg-brand-card text-brand-text" required />
                        </div>
                    </div>
                    <div className="flex justify-end space-x-4 pt-4">
                        <button type="button" onClick={onClose} className="bg-brand-primary/20 text-brand-text font-bold py-2 px-4 rounded-lg hover:bg-brand-primary/40">Cancel</button>
                        <button type="submit" className="relative group bg-brand-primary text-brand-text font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30">
                            <span className="relative z-10">Save Question</span>
                            <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


export default QuestionBank;