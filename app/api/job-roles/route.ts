import { NextResponse } from "next/server";

// Proxy to backend API or return dummy data
export async function GET() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (apiUrl) {
      // Proxy to backend
      const response = await fetch(`${apiUrl}/user/job-roles`, {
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
    const JOB_ROLES = ["Junior", "mid-level", "senior", "lead"];
    return NextResponse.json(JOB_ROLES);
  } catch (error) {
    // Fallback to dummy data on error
    const JOB_ROLES = ["Junior", "mid-level", "senior", "lead"];
    return NextResponse.json(JOB_ROLES);
  }
}
