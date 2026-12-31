import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { buildingCreateSchema, buildingUpdateSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const body = await req.json();
  const parsed = buildingCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid building data" }, { status: 400 });
  }

  const building = await prisma.building.create({
    data: { ...parsed.data, isSample: false },
  });
  return NextResponse.json({ building }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const body = await req.json();
  const { id, ...rest } = body;
  if (!id) return NextResponse.json({ error: "Building ID required." }, { status: 400 });

  const parsed = buildingUpdateSchema.safeParse(rest);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid coordinates" }, { status: 400 });
  }

  const building = await prisma.building.update({
    where: { id },
    data: parsed.data,
  });
  return NextResponse.json({ building });
}
