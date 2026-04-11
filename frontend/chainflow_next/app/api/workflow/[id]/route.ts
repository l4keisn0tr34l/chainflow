import { NextResponse } from "next/server";

// In-memory storage (shared with parent route in production would use DB)
const workflows = new Map<string, unknown>();

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const workflow = workflows.get(id);

  if (!workflow) {
    return NextResponse.json(
      { error: "Workflow not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(workflow);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = workflows.get(id);

  if (!existing) {
    return NextResponse.json(
      { error: "Workflow not found" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const { nodes, edges, name } = body;

    const updated = {
      ...(existing as Record<string, unknown>),
      nodes: nodes || (existing as Record<string, unknown>).nodes,
      edges: edges || (existing as Record<string, unknown>).edges,
      name: name || (existing as Record<string, unknown>).name,
      updatedAt: new Date().toISOString(),
    };

    workflows.set(id, updated);

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Failed to update workflow" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!workflows.has(id)) {
    return NextResponse.json(
      { error: "Workflow not found" },
      { status: 404 }
    );
  }

  workflows.delete(id);

  return NextResponse.json({ success: true });
}
