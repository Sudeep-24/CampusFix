import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { feedbackSchema } from "@/lib/validators";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid feedback" },
        { status: 400 }
      );
    }

    const feedback = await prisma.resolutionFeedback.upsert({
      where: { issueId_userId: { issueId: id, userId: session.user.id } },
      update: {
        rating: parsed.data.rating,
        comment: parsed.data.comment ?? null,
        resolved: parsed.data.resolved,
      },
      create: {
        issueId: id,
        userId: session.user.id,
        rating: parsed.data.rating,
        comment: parsed.data.comment ?? null,
        resolved: parsed.data.resolved,
      },
    });

    return NextResponse.json({ feedback }, { status: 201 });
  } catch (err) {
    console.error("Feedback POST error:", err);
    return NextResponse.json({ error: "Failed to submit feedback" }, { status: 500 });
  }
}
