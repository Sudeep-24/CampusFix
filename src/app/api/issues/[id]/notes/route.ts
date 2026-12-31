import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { workNoteSchema } from "@/lib/validators";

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
    const parsed = workNoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid note" },
        { status: 400 }
      );
    }

    const note = await prisma.workNote.create({
      data: {
        issueId: id,
        authorId: session.user.id,
        content: parsed.data.content,
        isInternal: parsed.data.isInternal,
      },
      include: {
        author: { select: { id: true, name: true, role: true } },
      },
    });

    // Optional completion photo attached with the note
    if (body.photoUrl && typeof body.photoUrl === "string") {
      await prisma.issuePhoto.create({
        data: {
          issueId: id,
          url: body.photoUrl,
          publicId: body.photoPublicId ?? null,
          type: body.photoType === "ISSUE" ? "ISSUE" : "RESOLUTION",
          caption: body.photoCaption ?? "Work progress photo",
          uploadedBy: session.user.id,
        },
      });
    }

    return NextResponse.json({ note }, { status: 201 });
  } catch (err) {
    console.error("WorkNote POST error:", err);
    return NextResponse.json({ error: "Failed to save note" }, { status: 500 });
  }
}
