import { NextResponse } from 'next/server';

export async function GET() {
    // In a production app, you would use a proxy architecture to hide the key from the client websocket connection.
    // However, for this prototype, we pass it to the client exclusively when they start a speaking session.
    const key = process.env.GEMINI_API_KEY;

    if (!key) {
        return NextResponse.json({ success: false, error: "Missing API Key" }, { status: 500 });
    }

    return NextResponse.json({ success: true, key });
}
