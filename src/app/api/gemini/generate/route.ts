import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini SDK. Note: You must have GEMINI_API_KEY in your .env.local
const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(request: Request) {
  if (!apiKey) {
    return NextResponse.json({ success: false, error: 'GEMINI_API_KEY is missing' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { section, exam, topic = 'general', difficulty = 'medium' } = body;

    // We use gemini-2.5-flash as it is available on the user's key
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    let prompt = '';

    if (exam === 'SAT' && section === 'Reading') {
      prompt = `Task: Generate one reading passage (~600-800 words) suitable for SAT Reading level, on topic: ${topic}. Create 3 multiple-choice questions that test main idea, inference, vocabulary-in-context, and evidence. 
      Difficulty: ${difficulty}.
      Return as JSON with this exact structure:
      {
        "exam": "SAT",
        "section": "Reading",
        "passage": {"id": "p1", "text": "passage text split by \\n\\n for paragraphs"},
        "questions": [
          {
            "id": "q1",
            "type": "multiple_choice",
            "question_text": "...",
            "choices": [{"id": "A", "text": "..."}, {"id": "B", "text": "..."}, {"id": "C", "text": "..."}, {"id": "D", "text": "..."}],
            "answer": "B",
            "explanation": "Detailed explanation.",
            "topic_tags": ["main_idea"],
            "difficulty": "${difficulty}"
          }
        ]
      }`;
    } else if (exam === 'SAT' && section === 'Math') {
      prompt = `Task: Generate 1 SAT Math No Calculator Question.
      Topic: ${topic}. Difficulty: ${difficulty}. 
      Return as JSON with this exact structure:
      {
        "exam": "SAT",
        "section": "MathNoCalc",
        "questions": [
          {
            "id": "m1",
            "type": "numeric",
            "question_text": "...",
            "answer": "...",
            "explanation": "Step by step solution.",
            "topic_tags": ["${topic}"],
            "difficulty": "${difficulty}"
          }
        ]
      }`;
    } else if (exam === 'IELTS' && section === 'Listening') {
      prompt = `Task: Generate a short mock IELTS Listening transcript and 4 questions (fill in the blank or multiple choice).
      Topic: ${topic}. Difficulty: ${difficulty}. 
      Return as JSON with this exact structure:
      {
        "exam": "IELTS",
        "section": "Listening",
        "transcript": "Full transcript of the audio.",
        "questions": [
          {
            "num": 1,
            "type": "fill",
            "text": "Name of agent: Mr. ...",
            "answer": "Smith"
          },
          {
            "num": 2,
            "type": "choice",
            "text": "What is requested?",
            "options": ["Option A", "Option B", "Option C"],
            "answer": 0
          }
        ]
      }`;
    } else if (exam === 'IELTS' && section === 'FullMockTest') {
      prompt = `System Prompt:
You are an expert IELTS Test Developer and Examiner with extensive experience creating official Cambridge/IDP Academic IELTS materials. Your task is to generate highly authentic, accurate, and challenging Academic IELTS test questions.

General Requirements:
Strict adherence to the official Academic IELTS format and CEFR levels (B2 to C2).
Language must be formal, academic, and contextually accurate (British/Australian/Global English standard).
Output MUST be in strictly formatted JSON to allow direct frontend parsing. Do not include any markdown formatting outside of the JSON structure.

Section-Specific Generation Rules:

1. LISTENING:
Generate transcripts and corresponding questions for 4 parts (Part 1: Everyday conversation, Part 2: Everyday monologue, Part 3: Academic conversation (up to 4 people), Part 4: Academic lecture).
Include exactly 40 questions. Question types: Multiple Choice, Matching, Plan/Map/Diagram Labelling, Form/Note/Table/Flow-chart/Summary Completion, Sentence Completion.
Provide the correct answers and the exact timestamp/location in the transcript where the answer is found.

2. READING (Academic):
Generate 3 reading passages. Texts must be authentic-sounding academic articles, sourced from fictionalized journals, books, or scientific magazines. Length: 700-900 words per passage. Difficulty must progress from Passage 1 (moderately difficult) to Passage 3 (highly complex, argumentative, or discursive).
Include exactly 40 questions. Question types: Multiple Choice, Identifying Information (True/False/Not Given), Identifying Writer's Views (Yes/No/Not Given), Matching Information/Headings/Features/Sentence Endings, Sentence/Summary Completion.
Provide correct answers and a brief explanation of why the answer is correct based on the text.

3. WRITING (Academic):
Task 1: Generate a detailed description of visual information (Graph, Chart, Table, Diagram, or Map). Provide the data points so the frontend can render the chart using a library (e.g., Chart.js) OR provide a detailed prompt that implies a specific visual. Include a model band 9 answer.
Task 2: Generate a discursive essay prompt on a contemporary academic/social topic (e.g., technology, environment, education). Include a model band 9 answer.

4. SPEAKING:
Part 1: 3 broad topics (e.g., Hometown, Work/Study, Hobbies) with 3-4 direct questions each.
Part 2 (Cue Card): A specific topic for a 2-minute monologue, including 4 bullet points to cover.
Part 3: 4-5 abstract, analytical questions deeply related to the Part 2 topic.

Output Format:
Return ONLY a JSON object with keys: "listening", "reading", "writing", "speaking". Each key must contain nested arrays of "passages", "questions", "options", and "answers".`;
    } else {
      // Fallback for others (Speaking, Writing tasks - usually we don't 'generate' writing tasks as dynamically, but we can generate prompts)
      prompt = `Task: Generate a practice prompt for ${exam} ${section}. Topic: ${topic}. Return JSON: {"exam": "${exam}", "section": "${section}", "prompt_text": "..."}`;
    }

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Parse the JSON. Gemini guarantees JSON due to responseMimeType
    const data = JSON.parse(responseText);

    // Add metadata
    data.model_meta = {
      model: "gemini-2.5-flash",
      prompt_hash: Math.random().toString(36).substring(7),
      generation_time: new Date().toISOString()
    };
    data.status = "staging";

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("Gemini Gen Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
