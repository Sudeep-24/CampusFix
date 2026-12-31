import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findDuplicateIssues } from "@/lib/duplicates";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title = "", description = "", buildingId, categoryId, floor, locationDetail } = body;

    if (!title && !description && !buildingId) {
      return NextResponse.json({ matches: [] });
    }

    const candidates = await prisma.issue.findMany({
      where: {
        status: { not: "RESOLVED" },
        ...(buildingId ? { OR: [{ buildingId }, { categoryId }] } : {}),
      },
      include: {
        building: { select: { name: true } },
        category: { select: { name: true } },
      },
      take: 80,
      orderBy: { createdAt: "desc" },
    });

    const matches = findDuplicateIssues(
      { title, description, buildingId, categoryId, floor, locationDetail },
      candidates.map((c) => ({
        id: c.id,
        ticketNumber: c.ticketNumber,
        title: c.title,
        description: c.description,
        buildingId: c.buildingId,
        buildingName: c.building.name,
        categoryId: c.categoryId,
        categoryName: c.category.name,
        floor: c.floor,
        locationDetail: c.locationDetail,
        status: c.status,
        supporterCount: c.supporterCount,
        createdAt: c.createdAt.toISOString(),
      }))
    );

    return NextResponse.json({ matches });
  } catch (err) {
    console.error("Duplicate check error:", err);
    return NextResponse.json({ matches: [] });
  }
}
