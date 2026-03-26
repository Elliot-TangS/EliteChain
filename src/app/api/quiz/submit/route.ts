import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { XP, getNextReviewDate } from "@/lib/xp";

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { pdfId, sectionId, quizTitle, totalQuestions, correctCount, scorePercentage, totalPoints, maxStreak, timeSpent, answers } = body;

    if (!pdfId || !sectionId || !quizTitle) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const supabase = createAdminClient();

    // 1. Save quiz attempt
    const { data: attempt, error: attemptErr } = await supabase
      .from("quiz_attempts")
      .insert({
        user_id: userId,
        pdf_id: pdfId,
        section_id: sectionId,
        quiz_title: quizTitle,
        total_questions: totalQuestions,
        correct_count: correctCount,
        score_percentage: scorePercentage,
        total_points: totalPoints || 0,
        max_streak: maxStreak || 0,
        time_spent_seconds: timeSpent || 0,
        answers: answers || [],
      })
      .select("id")
      .single();

    if (attemptErr) {
      console.error("Quiz attempt save error:", attemptErr);
      return NextResponse.json({ error: attemptErr.message }, { status: 500 });
    }

    // 2. Extract wrong answers into wrong_answers table
    const wrongAnswers = (answers || []).filter((a: { correct: boolean }) => !a.correct);
    if (wrongAnswers.length > 0) {
      const wrongRows = wrongAnswers.map((a: {
        questionIndex: number;
        questionText: string;
        questionType: string;
        correctAnswer: string;
        userAnswer: string;
        explanation: string;
      }) => ({
        user_id: userId,
        pdf_id: pdfId,
        quiz_attempt_id: attempt.id,
        section_id: sectionId,
        question_index: a.questionIndex,
        question_text: a.questionText,
        question_type: a.questionType,
        correct_answer: a.correctAnswer,
        user_answer: a.userAnswer || "",
        explanation: a.explanation,
        next_review_at: getNextReviewDate(0).toISOString(),
      }));

      const { error: wrongErr } = await supabase.from("wrong_answers").insert(wrongRows);
      if (wrongErr) {
        console.error("Wrong answers insert error:", wrongErr);
      }
    }

    // 3. Update daily streak + XP
    const xpEarned = XP.QUIZ_COMPLETE + (scorePercentage >= 100 ? XP.QUIZ_PERFECT_BONUS : 0);
    const today = new Date().toISOString().split("T")[0];

    await supabase
      .from("learning_streaks")
      .upsert(
        { user_id: userId, activity_date: today, quizzes_completed: 1, xp_earned: xpEarned },
        { onConflict: "user_id,activity_date" }
      );

    // 4. Update user_badges total_xp
    try {
      await supabase
        .from("user_badges")
        .upsert(
          { user_id: userId, total_xp: xpEarned, updated_at: new Date().toISOString() },
          { onConflict: "user_id" }
        );
    } catch { /* non-critical */ }

    return NextResponse.json({ success: true, attemptId: attempt.id, xp: xpEarned });
  } catch (err) {
    console.error("Quiz submit error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
