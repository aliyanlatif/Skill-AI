import { NextResponse } from "next/server";

// Proxy to backend API or return dummy data
export async function GET() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (apiUrl) {
      // Proxy to backend
      const response = await fetch(`${apiUrl}/tech-stacks`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        return NextResponse.json(data);
      }
    }

    // Fallback to dummy data
    const TECH_STACKS = [
      { id: 1, name: "JavaScript", is_active: true },
      { id: 2, name: "TypeScript", is_active: true },
      { id: 3, name: "React", is_active: true },
      { id: 4, name: "Next.js", is_active: true },
      { id: 5, name: "Node.js", is_active: true },
      { id: 6, name: "Python", is_active: true },
      { id: 7, name: "Java", is_active: true },
      { id: 8, name: "Go", is_active: true },
      { id: 9, name: "Rust", is_active: true },
      { id: 10, name: "Vue.js", is_active: true },
      { id: 11, name: "Angular", is_active: true },
      { id: 12, name: "Docker", is_active: true },
      { id: 13, name: "Kubernetes", is_active: true },
      { id: 14, name: "AWS", is_active: true },
      { id: 15, name: "Azure", is_active: true },
      { id: 16, name: "MongoDB", is_active: true },
      { id: 17, name: "PostgreSQL", is_active: true },
      { id: 18, name: "Redis", is_active: true },
    ];
    return NextResponse.json(TECH_STACKS);
  } catch (error) {
    // Fallback to dummy data on error
    const TECH_STACKS = [
      { id: 1, name: "JavaScript", is_active: true },
      { id: 2, name: "TypeScript", is_active: true },
      { id: 3, name: "React", is_active: true },
    ];
    return NextResponse.json(TECH_STACKS);
  }
}
