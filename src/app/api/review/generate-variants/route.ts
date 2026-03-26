import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { geminiGenerateJSON } from "@/lib/gemini";

const VARIANT_PROMPT = `You are a quiz question generator. Given an original question that a student got wrong, generate 3 variant questions that test the same concept but from different angles.

Return JSON array with exactly 3 objects:
[
  {
    "difficulty": "easier",
    "question": "...",
    "options": ["A", "B", "C", "D"],
    "correct": 0,
    "explanation": "..."
  },
  {
    "difficulty": "same",
    "question": "...",
    "options": ["A", "B", "C", "D"],
    "correct": 0,
    "explanation": "..."
  },
  {
    "difficulty": "harder",
    "question": "...",
    "options": ["A", "B", "C", "D"],
    "correct": 0,
    "explanation": "..."
  }
]`;

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { wrongAnswerId } = await request.json();
    if (!wrongAnswerId) return NextResponse.json({ error: "Missing wrongAnswerId" }, { status: 400 });

    const supabase = createAdminClient();

    // Fetch the wrong answer
    const { data: wa, error } = await supabase
      .from("wrong_answers")
      .select("*")
      .eq("id", wrongAnswerId)
      .eq("user_id", userId)
      .single();

    if (error || !wa) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // If variants already exist, return them
    if (wa.variant_questions && Array.isArray(wa.variant_questions) && wa.variant_questions.length > 0) {
      return NextResponse.json({ variants: wa.variant_questions });
    }

    // Generate variants via Gemini
    const userPrompt = `Original question: ${wa.question_text}
Correct answer: ${wa.correct_answer}
Student's wrong answer: ${wa.user_answer}
Explanation: ${wa.explanation}

Generate 3 variant questions (easier, same difficulty, harder) that test the same underlying concept.`;

    const variants = await geminiGenerateJSON(VARIANT_PROMPT, userPrompt);

    // Save variants back to the wrong_answers row
    await supabase
      .from("wrong_answers")
      .update({ variant_questions: variants, variant_status: "generated" })
      .eq("id", wrongAnswerId);

    return NextResponse.json({ variants });
  } catch (err) {
    console.error("Generate variants error:", err);
    return NextResponse.json({ error: "Failed to generate variants" }, { status: 500 });
  }
}
