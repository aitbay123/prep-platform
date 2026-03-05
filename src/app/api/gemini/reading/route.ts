import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const SYSTEM_INSTRUCTION = `You are an expert IELTS Test Developer. Your task is to generate a complete Academic IELTS Reading test consisting of 3 passages and exactly 40 questions in total. Return the output STRICTLY as a valid JSON object. Do not include any markdown formatting or text outside the JSON.

Passage Requirements:

Passage 1: 700-850 words. Factual and descriptive (e.g., historical events, biological processes, or factual descriptions of technology). Difficulty: Moderate (B2-C1 level).

Passage 2: 750-900 words. Discursive and analytical (e.g., sociological trends, workplace psychology, educational theories). Difficulty: High (C1 level).

Passage 3: 800-950 words. Argumentative and complex, featuring detailed opinions and theories (e.g., philosophy of science, complex economic theories, advanced linguistics). Difficulty: Very High (C1-C2 level).

Constraint: All texts must sound authentic, mimicking real academic journals, scientific magazines, or university textbooks.

Question Requirements (40 total: typically 13 for P1, 13 for P2, 14 for P3):
Distribute the following question types across the passages. Ensure logical connection to the text.

Identifying Information: True / False / Not Given. (Must be based on hard facts in the text).

Identifying Writer's Views: Yes / No / Not Given. (Must be based on the writer's claims or opinions, typically in Passage 3).

Matching Headings: Provide a list of headings (i, ii, iii...) to match with paragraphs (A, B, C...). Include distractor headings.

Matching Features/Information: Match statements to specific researchers, dates, or paragraphs.

Completion Tasks: Summary, Sentence, Table, or Flow-chart completion. State word limits strictly (e.g., "NO MORE THAN TWO WORDS").

Multiple Choice: Standard A, B, C, D options.

Explanation Field:
For EVERY question, provide a "reference_paragraph" and a detailed "explanation" explaining why the answer is correct and quoting the specific synonym or paraphrased sentence from the text. This is crucial for the platform's AI tutor feedback.

JSON Structure:
{
  "reading": [
    {
      "passage_number": 1,
      "title": "...",
      "subtitle": "...",
      "text_paragraphs": [
        {"id": "A", "content": "..."},
        {"id": "B", "content": "..."}
      ],
      "questions": [
        {
          "question_number": 1,
          "type": "true_false_not_given",
          "instruction": "Do the following statements agree with the information given in Reading Passage 1?",
          "statement": "...",
          "correct_answer": "TRUE",
          "reference_paragraph": "A",
          "explanation": "..."
        },
        {
          "question_number": 2,
          "type": "matching_headings",
          "instruction": "Choose the correct heading for each paragraph from the list of headings below.",
          "headings_list": [{"id": "i", "text": "..."}, {"id": "ii", "text": "..."}],
          "target_paragraph": "A",
          "correct_answer": "ii",
          "explanation": "..."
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
        const { topic = 'Random Academic Reading Topics' } = body;

        const model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            systemInstruction: SYSTEM_INSTRUCTION,
            generationConfig: {
                responseMimeType: "application/json",
            }
        });

        const prompt = `Generate a highly authentic Academic IELTS Reading test based around the general theme: ${topic}. 
        Ensure there are exactly 3 passages adhering to the specified lengths and difficulties, and exactly 40 mixed-type questions total across the 3 passages.`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        let testData;
        try {
            testData = JSON.parse(responseText);
        } catch (parseError) {
            console.error("Failed to parse Gemini JSON output:", responseText);
            return NextResponse.json({ error: 'LLM returned invalid JSON' }, { status: 500 });
        }

        return NextResponse.json({ success: true, data: testData });

    } catch (error: any) {
        console.error('Reading Generation Error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to generate reading test' },
            { status: 500 }
        );
    }
}
