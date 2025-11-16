import { NextResponse } from "next/server";
import { AppError } from "./AppError";

// route handlers wrap their body in try/catch and pass whatever they caught
// here, instead of each one hand-rolling its own status-code mapping
export function handleApiError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.statusCode },
    );
  }
  console.error(error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
