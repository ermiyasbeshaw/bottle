import { NextRequest, NextResponse } from "next/server";

// This webhook endpoint is a lightweight relay.
// The main bot logic lives in /bot/main.py (Python).
// This route handles Telegram webhook updates forwarded to the Python backend.

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Forward to Python backend
    const response = await fetch(`${BACKEND_URL}/webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Secret": process.env.WEBHOOK_SECRET || "",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      console.error("Backend webhook error:", response.status);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Webhook relay error:", error);
    // Always return 200 to Telegram to prevent retries
    return NextResponse.json({ ok: true });
  }
}

export async function GET() {
  return NextResponse.json({
    status: "Bottle webhook relay active",
    version: "1.0.0",
  });
}
