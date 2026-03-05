import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(request: Request) {
    if (!apiKey) {
        return NextResponse.json({ success: false, error: 'GEMINI_API_KEY is missing' }, { status: 500 });
    }

    try {
        const { submission_text, prompt_text, exam, section } = await request.json();

        // Evaluate using gemini-2.5-flash
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            generationConfig: { responseMimeType: "application/json" }
        });

        let prompt = '';

        if (exam === 'IELTS' && section === 'WritingTask2') {
            prompt = `Task: Evaluate the student response according to IELTS band descriptors.
      Question Prompt: ${prompt_text}
      Student Essay: ${submission_text}
      
      Return JSON exactly like this:
      {
        "band": 7.0,
        "tr": 7.0,
        "cc": 7.0,
        "lr": 6.5,
        "gra": 6.5,
        "strengths": ["...", "..."],
        "weaknesses": ["...", "..."],
        "suggestion": "...",
        "grammar_issues": [{"original": "...", "corrected": "..."}]
      }`;
        } else if (exam === 'IELTS' && section === 'Speaking') {
            prompt = `Task: Act as an IELTS Examiner. The user said: "${submission_text}".
       Respond with the next logical question in a Part 1 or Part 3 setting.
       Also offer brief feedback on their response.
       
       Return JSON exactly like this:
       {
          "next_examiner_dialogue": "...",
          "feedback_fluency": "...",
          "feedback_grammar": "...",
          "estimated_band": 6.5
       }`;
        }

        const result = await model.generateContent(prompt);
        const evaluation = JSON.parse(result.response.text());

        return NextResponse.json({ success: true, data: evaluation });
    } catch (error: any) {
        console.error("Gemini Eval Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
