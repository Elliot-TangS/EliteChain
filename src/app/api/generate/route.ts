import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { documentId, mode, params } = body;

    if (!documentId || !mode) {
      return NextResponse.json(
        { error: "Missing documentId or generation mode" },
        { status: 400 }
      );
    }

    // Simulate AI generation delay based on mode
    await new Promise((resolve) => setTimeout(resolve, 2000));

    let generatedData = {};

    switch (mode) {
      case "immersive-text":
        generatedData = {
          title: "Introduction to Economic Systems",
          content: "Mock immersive text content...",
        };
        break;
      case "quiz":
        generatedData = {
          questions: [
            { id: 1, text: "Mock Question 1" },
            { id: 2, text: "Mock Question 2" },
          ],
        };
        break;
      case "mindmap":
        generatedData = {
          nodes: [{ id: "start", label: "[Start]" }],
          edges: [],
        };
        break;
      default:
        return NextResponse.json(
          { error: "Unsupported generation mode" },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      data: generatedData,
      paramsConfigured: params || {},
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error during generation" },
      { status: 500 }
    );
  }
}
