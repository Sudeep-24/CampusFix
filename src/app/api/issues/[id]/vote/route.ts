import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { calculatePriority } from "@/lib/priority";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Sign in to support this report." }, { status: 401 });
    }

    const { id } = await context.params;
    const issue = await prisma.issue.findUnique({
      where: { id },
      include: { category: true, building: true },
    });

    if (!issue) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 });
    }

    const existingVote = await prisma.issueVote.findUnique({
      where: { issueId_userId: { issueId: id, userId: session.user.id } },
    });

    let hasVoted = false;
    if (existingVote) {
      await prisma.issueVote.delete({ where: { id: existingVote.id } });
      hasVoted = false;
    } else {
      await prisma.issueVote.create({
        data: { issueId: id, userId: session.user.id },
      });
      hasVoted = true;
    }

    const count = await prisma.issueVote.count({ where: { issueId: id } });
    const hoursUnresolved = Math.max(0, (Date.now() - issue.createdAt.getTime()) / 3600000);
    const prio = calculatePriority({
      urgency: issue.urgency,
      categorySlug: issue.category.slug,
      categoryImpactWeight: issue.category.impactWeight,
      supporterCount: count,
      hoursUnresolved,
      buildingType: issue.building.type,
      isImmediateDanger: issue.isImmediateDanger,
      reopenedCount: issue.reopenedCount,
    });

    await prisma.issue.update({
      where: { id },
      data: {
        supporterCount: count,
        priority: prio.level,
        priorityScore: prio.score,
        priorityReasons: prio.reasons,
      },
    });

    return NextResponse.json({ hasVoted, supporterCount: count, priority: prio.level });
  } catch (err) {
    console.error("Vote error:", err);
    return NextResponse.json({ error: "Failed to toggle support" }, { status: 500 });
  }
}
