import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { updateIssueSchema } from "@/lib/validators";
import type { NotificationType } from "@prisma/client";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await auth();

    const issue = await prisma.issue.findUnique({
      where: { id },
      include: {
        campus: true,
        building: true,
        category: true,
        reporter: { select: { id: true, name: true, email: true, role: true, department: true } },
        photos: { orderBy: { createdAt: "asc" } },
        assignments: {
          include: {
            staff: { select: { id: true, name: true, email: true, department: true } },
            assignedBy: { select: { id: true, name: true } },
          },
          orderBy: { assignedAt: "desc" },
        },
        statusHistory: {
          include: { changedBy: { select: { id: true, name: true, role: true } } },
          orderBy: { createdAt: "desc" },
        },
        workNotes: {
          include: { author: { select: { id: true, name: true, role: true } } },
          orderBy: { createdAt: "desc" },
        },
        feedbacks: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: "desc" },
        },
        votes: session?.user?.id
          ? { where: { userId: session.user.id }, select: { id: true } }
          : false,
      },
    });

    if (!issue) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 });
    }

    const hasVoted = Array.isArray(issue.votes) && issue.votes.length > 0;
    return NextResponse.json({ issue: { ...issue, hasVoted } });
  } catch (err) {
    console.error("Issue GET error:", err);
    return NextResponse.json({ error: "Failed to load issue" }, { status: 500 });
  }
}

export async function PATCH(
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
    const parsed = updateIssueSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update" },
        { status: 400 }
      );
    }

    const existing = await prisma.issue.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 });
    }

    const role = session.user.role;
    if (role === "STUDENT" && parsed.data.status !== "REOPENED") {
      return NextResponse.json(
        { error: "Only staff or administrators can update issue progress." },
        { status: 403 }
      );
    }

    const updates: {
      status?: typeof existing.status;
      priority?: typeof existing.priority;
      resolvedAt?: Date | null;
      verifiedAt?: Date | null;
      reopenedCount?: number;
    } = {};

    if (parsed.data.status) {
      updates.status = parsed.data.status;
      if (parsed.data.status === "RESOLVED") {
        updates.resolvedAt = new Date();
        updates.verifiedAt = new Date();
      } else if (parsed.data.status === "REOPENED") {
        updates.resolvedAt = null;
        updates.verifiedAt = null;
        updates.reopenedCount = existing.reopenedCount + 1;
      }
    }

    if (parsed.data.priority && role === "ADMIN") {
      updates.priority = parsed.data.priority;
    }

    const updated = await prisma.issue.update({
      where: { id },
      data: updates,
      include: { building: true, category: true },
    });

    if (parsed.data.status && parsed.data.status !== existing.status) {
      await prisma.statusHistory.create({
        data: {
          issueId: id,
          changedById: session.user.id,
          fromStatus: existing.status,
          toStatus: parsed.data.status,
          note: parsed.data.note ?? `Status changed to ${parsed.data.status.replaceAll("_", " ")}.`,
        },
      });

      let notifType: NotificationType = "STATUS_CHANGE";
      if (parsed.data.status === "AWAITING_VERIFICATION") notifType = "RESOLUTION_SUBMITTED";
      if (parsed.data.status === "RESOLVED") notifType = "RESOLVED";
      if (parsed.data.status === "REOPENED") notifType = "REOPENED";

      await prisma.notification.create({
        data: {
          userId: existing.reporterId,
          issueId: id,
          type: notifType,
          title: `${existing.ticketNumber}: ${parsed.data.status.replaceAll("_", " ")}`,
          message: parsed.data.note ?? `${existing.title} moved to ${parsed.data.status.replaceAll("_", " ")}.`,
        },
      });
    }

    if (parsed.data.assignToStaffId && role === "ADMIN") {
      await prisma.assignment.updateMany({
        where: { issueId: id, isActive: true },
        data: { isActive: false },
      });

      await prisma.assignment.create({
        data: {
          issueId: id,
          staffId: parsed.data.assignToStaffId,
          assignedById: session.user.id,
          note: parsed.data.note ?? "Assigned by administrator.",
          isActive: true,
        },
      });

      if (!parsed.data.status && existing.status === "SUBMITTED") {
        await prisma.issue.update({ where: { id }, data: { status: "ASSIGNED" } });
        await prisma.statusHistory.create({
          data: {
            issueId: id,
            changedById: session.user.id,
            fromStatus: existing.status,
            toStatus: "ASSIGNED",
            note: "Staff member assigned.",
          },
        });
      }

      await prisma.notification.create({
        data: {
          userId: parsed.data.assignToStaffId,
          issueId: id,
          type: "ASSIGNMENT",
          title: `New assignment: ${existing.ticketNumber}`,
          message: `You were assigned to "${existing.title}".`,
        },
      });
    }

    return NextResponse.json({ issue: updated });
  } catch (err) {
    console.error("Issue PATCH error:", err);
    return NextResponse.json({ error: "Failed to update issue" }, { status: 500 });
  }
}
