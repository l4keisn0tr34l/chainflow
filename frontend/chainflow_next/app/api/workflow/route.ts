import { NextResponse } from "next/server";

// In-memory storage for demo purposes
// In production, this would use a database
const workflows = new Map<string, unknown>();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nodes, edges, name } = body;

    if (!nodes || !edges) {
      return NextResponse.json(
        { error: "Missing nodes or edges" },
        { status: 400 }
      );
    }

    const id = `workflow-${Date.now()}`;
    const workflow = {
      id,
      name: name || "Untitled Workflow",
      nodes,
      edges,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    workflows.set(id, workflow);

    return NextResponse.json(workflow, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create workflow" },
      { status: 500 }
    );
  }
}

export async function GET() {
  const allWorkflows = Array.from(workflows.values());
  return NextResponse.json(allWorkflows);
}
