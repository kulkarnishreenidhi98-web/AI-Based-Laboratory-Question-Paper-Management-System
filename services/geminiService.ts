import { GoogleGenAI, Type } from "@google/genai";
import { Difficulty, Question, QuestionType } from "../types";

// Fix: Initialize the GoogleGenAI client. The API key is read from process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const mcqQuestionSchema = {
    type: Type.OBJECT,
    properties: {
        text: { type: Type.STRING, description: 'The question text.' },
        options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'An array of 4 possible answers.'
        },
        correctAnswerIndex: { type: Type.INTEGER, description: 'The 0-based index of the correct answer in the options array.' },
        difficulty: { type: Type.STRING, enum: Object.values(Difficulty), description: 'The difficulty of the question.' },
        topic: { type: Type.STRING, description: 'The topic of the question.' },
        type: { type: Type.STRING, enum: [QuestionType.MCQ], description: `The type of question. Must be "${QuestionType.MCQ}".` }
    },
    required: ['text', 'options', 'correctAnswerIndex', 'difficulty', 'topic', 'type'],
};

const descriptiveQuestionSchema = {
    type: Type.OBJECT,
    properties: {
        text: { type: Type.STRING, description: 'The descriptive (open-ended) question text.' },
        answerKey: { type: Type.STRING, description: 'A brief answer key or main points for the descriptive question.' },
        difficulty: { type: Type.STRING, enum: Object.values(Difficulty), description: 'The difficulty of the question.' },
        topic: { type: Type.STRING, description: 'The topic of the question.' },
        type: { type: Type.STRING, enum: [QuestionType.Descriptive], description: `The type of question. Must be "${QuestionType.Descriptive}".` }
    },
    required: ['text', 'answerKey', 'difficulty', 'topic', 'type'],
};


export const generateQuestions = async (count: number, topics: string[], difficulty: Difficulty, questionType: QuestionType): Promise<Omit<Question, 'id'>[]> => {
    let prompt: string;
    let itemsSchema: any;

    if (questionType === QuestionType.MCQ) {
        prompt = `Generate ${count} multiple-choice questions about the following topics: ${topics.join(', ')}. The difficulty level should be ${difficulty}. Each question must have exactly 4 options. The question type must be "${QuestionType.MCQ}". Return the result as a JSON object with a single key "questions" which is an array of question objects.`;
        itemsSchema = mcqQuestionSchema;
    } else {
        prompt = `Generate ${count} descriptive (open-ended) questions about the following topics: ${topics.join(', ')}. The difficulty level should be ${difficulty}. For each question, provide a brief answer key outlining the expected points. The question type must be "${QuestionType.Descriptive}". Return the result as a JSON object with a single key "questions" which is an array of question objects.`;
        itemsSchema = descriptiveQuestionSchema;
    }

    // Fix: Use ai.models.generateContent to generate questions with a specific JSON schema.
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    questions: {
                        type: Type.ARRAY,
                        items: itemsSchema
                    }
                },
                required: ['questions']
            },
        },
    });

    // Fix: Use response.text to get the generated content and parse it as JSON.
    const jsonText = response.text.trim();
    try {
        const result = JSON.parse(jsonText);
        if (result.questions && Array.isArray(result.questions)) {
            return result.questions;
        } else {
            console.error("Invalid JSON response format from AI. Expected a 'questions' array.", result);
            throw new Error("Invalid JSON response format from AI.");
        }
    } catch (e) {
        console.error("Failed to parse JSON response from Gemini:", jsonText, e);
        throw new Error("Could not generate questions. The AI returned an invalid format.");
    }
};

// Define a compatible type for chat history.
type ChatHistory = {
    role: string;
    parts: { text: string }[];
}[];


export const getTeacherChatResponse = async (chatHistory: ChatHistory, userMessage: string): Promise<string> => {
    const systemInstruction = `You are an AI assistant for teachers using the LabQMS platform. Be helpful, concise, and professional. 
    You can help with tasks like creating lesson plans, explaining concepts, suggesting lab activities, or generating quiz questions.
    The current chat history is provided.`;
    
    // Fix: Use ai.models.generateContent for chat functionality with system instructions.
    const response = await ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: [...chatHistory, { role: 'user', parts: [{ text: userMessage }] }],
        config: {
            systemInstruction
        }
    });

    return response.text;
};


export const getStudentChatResponse = async (chatHistory: ChatHistory, userMessage: string): Promise<string> => {
    const systemInstruction = `You are an AI study buddy for students using the LabQMS platform. Be friendly, encouraging, and helpful. 
    You can help students understand difficult topics, prepare for tests, and answer questions about their coursework.
    Do not give away direct answers to test questions, but guide them to the solution. The current chat history is provided.`;
    
    // Fix: Use ai.models.generateContent for chat functionality with system instructions.
    const response = await ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: [...chatHistory, { role: 'user', parts: [{ text: userMessage }] }],
        config: {
            systemInstruction
        }
    });

    return response.text;
};