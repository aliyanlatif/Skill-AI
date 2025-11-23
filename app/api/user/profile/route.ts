import { NextResponse } from "next/server";
import { getServerAuthSession } from "@/lib/auth";

// Dummy tech stacks
const TECH_STACKS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "Java",
  "Go",
  "Rust",
  "Vue.js",
  "Angular",
  "Docker",
  "Kubernetes",
  "AWS",
  "Azure",
  "MongoDB",
  "PostgreSQL",
  "Redis",
];

export async function GET() {
  try {
    const session = await getServerAuthSession();

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get profile from localStorage (simulated via client-side)
    // For server-side, we'll return empty/default data
    // The client will check localStorage and merge with this
    const defaultProfile = {
      name: "",
      current_role: "",
      current_stacks: [],
      target_stacks: [],
    };

    return NextResponse.json(defaultProfile);
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerAuthSession();

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, current_role, current_stacks, target_stacks } = body;

    // Validate required fields
    if (!name || !current_role) {
      return NextResponse.json(
        { error: "Name and current role are required" },
        { status: 400 }
      );
    }

    const profile = {
      name,
      current_role,
      current_stacks: current_stacks || [],
      target_stacks: target_stacks || [],
    };

    // In a real app, this would save to a database
    // For now, we'll return the profile and the client will save to localStorage
    return NextResponse.json({ success: true, profile });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

