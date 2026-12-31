import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isCloudinaryConfigured } from "@/lib/cloudinary";

export async function GET() {
  try {
    const [campuses, buildings, categories, staff] = await Promise.all([
      prisma.campus.findMany({ orderBy: [{ isDefault: "desc" }, { name: "asc" }] }),
      prisma.building.findMany({ orderBy: { code: "asc" } }),
      prisma.category.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
      prisma.user.findMany({
        where: { role: { in: ["STAFF", "ADMIN"] }, isActive: true },
        select: { id: true, name: true, email: true, role: true, department: true },
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json({
      campuses,
      buildings,
      categories,
      staff,
      cloudinaryConfigured: isCloudinaryConfigured(),
    });
  } catch (err) {
    console.error("Meta GET error:", err);
    return NextResponse.json({ error: "Failed to load metadata" }, { status: 500 });
  }
}
