import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const SYSTEM_INSTRUCTION = `You are an expert IELTS test creator. Generate a complete, highly authentic Academic IELTS Listening test. Return the output STRICTLY as a JSON object. Do not include markdown formatting outside the JSON.

Content Requirements:
Generate exactly 4 audio transcripts (Parts 1-4) and exactly 40 questions (10 per part).

Audio Transcripts Structure (Target durations are for the final TTS audio):
Part 1 (Everyday Conversation): 2 speakers (e.g., a customer and an agent). Topic: Social/survival context (e.g., booking accommodation, joining a club). Target length: 4-5 minutes (~600-750 words).
Part 2 (Everyday Monologue): 1 speaker. Topic: Non-academic social context (e.g., a speech about local facilities, a radio broadcast). Target length: 4-5 minutes (~600-750 words).
Part 3 (Academic Conversation): 2-3 speakers (e.g., a tutor and two students). Topic: Educational or training context (e.g., discussing a research project or assignment). Target length: 5-6 minutes (~750-900 words).
Part 4 (Academic Lecture): 1 speaker. Topic: Academic subject (e.g., biology, history, engineering). Tone: Formal, objective. Target length: 5-6 minutes (~750-900 words).

Constraint: Transcripts MUST include natural speech elements (self-corrections, pauses, slight hesitations) to mimic real IELTS audio. Include speaker labels (e.g., Speaker A, Speaker B).

Question Types Requirements (Distribute these across the 4 parts):
- Form/Note/Table Completion: User fills in exact words/numbers from the audio. (e.g., "Write NO MORE THAN TWO WORDS AND/OR A NUMBER").
- Multiple Choice: Standard (choose 1 out of 3 options: A, B, C) and Multiple Answer (choose 2 out of 5 options).
- Matching: Match a list of items to a list of options (e.g., matching people to their opinions).
- Map/Plan/Diagram Labelling: Provide coordinates or descriptions that logically refer to a visual layout. (The JSON must include a descriptive prompt for the frontend to render or display a matching SVG/image).
- Sentence Completion: Fill in the blanks in sentences summarizing the audio.

JSON Structure:
The JSON must be structured as follows:
{ 
  "listening": [ 
    { 
      "part": 1, 
      "context": "Brief description of the scenario", 
      "transcript": [ {"speaker": "Customer", "text": "Hello, I'd like to..."} ], 
      "questions": [ 
        {
          "question_number": 1, 
          "type": "multiple_choice", 
          "instruction": "Choose the correct letter A, B, or C", 
          "text": "What is the main topic?", 
          "options": ["A", "B", "C"], 
          "correct_answer": "B", 
          "explanation": "Because..."
        } 
      ] 
    } 
  ] 
}`;

export async function POST(req: NextRequest) {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({ error: 'Gemini API key is not configured' }, { status: 500 });
        }

        const body = await req.json();
        const { topic = 'Random Academic and General Topics' } = body;

        // Use gemini-2.5-flash as it's fast and supports JSON schema
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            systemInstruction: SYSTEM_INSTRUCTION,
            generationConfig: {
                responseMimeType: "application/json",
            }
        });

        const prompt = `Generate a highly authentic IELTS Listening test based around the general theme of: ${topic}. 
        Ensure all 4 parts are fully populated with transcripts and exactly 40 mixed-type questions total (10 per part).`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        let testData;
        try {
            testData = JSON.parse(responseText);
        } catch (parseError) {
            console.error("Failed to parse Gemini JSON output:", responseText);
            return NextResponse.json({ error: 'LLM returned invalid JSON' }, { status: 500 });
        }

        return NextResponse.json(testData);

    } catch (error: any) {
        console.error('Listening Generation Error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to generate listening test' },
            { status: 500 }
        );
    }
}
