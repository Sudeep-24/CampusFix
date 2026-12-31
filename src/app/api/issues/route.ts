import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { createIssueSchema } from "@/lib/validators";
import { calculatePriority } from "@/lib/priority";
import { generateTicketNumber } from "@/lib/utils";
import type { IssueStatus, PriorityLevel, Prisma } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const status = searchParams.get("status") as IssueStatus | null;
    const priority = searchParams.get("priority") as PriorityLevel | null;
    const buildingId = searchParams.get("buildingId");
    const categoryId = searchParams.get("categoryId");
    const mine = searchParams.get("mine") === "true";
    const assignedToMe = searchParams.get("assignedToMe") === "true";

    const session = mine || assignedToMe ? await auth() : null;

    const where: Prisma.IssueWhereInput = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (buildingId) where.buildingId = buildingId;
    if (categoryId) where.categoryId = categoryId;

    if (mine && session?.user?.id) {
      where.reporterId = session.user.id;
    }

    if (assignedToMe && session?.user?.id) {
      where.assignments = {
        some: { staffId: session.user.id, isActive: true },
      };
    }

    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { ticketNumber: { contains: q, mode: "insensitive" } },
        { locationDetail: { contains: q, mode: "insensitive" } },
        { building: { name: { contains: q, mode: "insensitive" } } },
        { category: { name: { contains: q, mode: "insensitive" } } },
      ];
    }

    const issues = await prisma.issue.findMany({
      where,
      include: {
        building: { select: { id: true, code: true, name: true, type: true, latitude: true, longitude: true } },
        category: { select: { id: true, slug: true, name: true, color: true, icon: true } },
        reporter: { select: { id: true, name: true, email: true, role: true } },
        photos: { select: { id: true, url: true, type: true, caption: true } },
        assignments: {
          where: { isActive: true },
          include: { staff: { select: { id: true, name: true, department: true } } },
          take: 1,
        },
        _count: { select: { votes: true, workNotes: true } },
      },
      orderBy: [{ priorityScore: "desc" }, { createdAt: "desc" }],
      take: 100,
    });

    return NextResponse.json({ issues });
  } catch (err) {
    console.error("Issues GET error:", err);
    return NextResponse.json({ error: "Failed to load issues" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in to submit a live campus report." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = createIssueSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid issue data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const [building, category] = await Promise.all([
      prisma.building.findUnique({ where: { id: data.buildingId } }),
      prisma.category.findUnique({ where: { id: data.categoryId } }),
    ]);

    if (!building || !category) {
      return NextResponse.json(
        { error: "Selected building or category not found." },
        { status: 400 }
      );
    }

    const prio = calculatePriority({
      urgency: data.urgency,
      categorySlug: category.slug,
      categoryImpactWeight: category.impactWeight,
      supporterCount: 1,
      hoursUnresolved: 0,
      buildingType: building.type,
      isImmediateDanger: data.isImmediateDanger,
    });

    const ticketNumber = generateTicketNumber();

    const issue = await prisma.issue.create({
      data: {
        ticketNumber,
        title: data.title,
        description: data.description,
        originalLanguage: data.originalLanguage,
        campusId: data.campusId ?? building.campusId,
        buildingId: building.id,
        categoryId: category.id,
        reporterId: session.user.id,
        floor: data.floor ?? null,
        locationDetail: data.locationDetail ?? null,
        latitude: data.latitude ?? building.latitude,
        longitude: data.longitude ?? building.longitude,
        status: "SUBMITTED",
        urgency: data.urgency,
        priority: prio.level,
        priorityScore: prio.score,
        priorityReasons: prio.reasons,
        supporterCount: 1,
        isImmediateDanger: data.isImmediateDanger,
        photos: data.photos?.length
          ? {
              create: data.photos.map((p) => ({
                url: p.url,
                publicId: p.publicId ?? null,
                caption: p.caption ?? null,
                type: "ISSUE",
                uploadedBy: session.user.id,
              })),
            }
          : undefined,
        votes: {
          create: {
            userId: session.user.id,
          },
        },
        statusHistory: {
          create: {
            changedById: session.user.id,
            fromStatus: null,
            toStatus: "SUBMITTED",
            note: "Issue submitted via Campus Fix.",
          },
        },
      },
      include: {
        building: true,
        category: true,
        photos: true,
      },
    });

    // Notify admins of high/critical issues
    if (prio.level === "HIGH" || prio.level === "CRITICAL") {
      const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
      if (admins.length > 0) {
        await prisma.notification.createMany({
          data: admins.map((a) => ({
            userId: a.id,
            issueId: issue.id,
            type: "GENERAL",
            title: `${prio.level} priority report: ${ticketNumber}`,
            message: `${issue.title} (${building.code})`,
          })),
        });
      }
    }

    return NextResponse.json({ issue }, { status: 201 });
  } catch (err) {
    console.error("Issues POST error:", err);
    return NextResponse.json({ error: "Failed to create issue" }, { status: 500 });
  }
}
