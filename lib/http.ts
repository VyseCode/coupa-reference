import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { DomainError } from "@/services/procurement";
export function apiError(error: unknown) {
  if (error instanceof ZodError)
    return NextResponse.json(
      {
        error: "Please check the request fields.",
        issues: error.issues.map((issue) => ({
          path: issue.path,
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  if (error instanceof DomainError)
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  )
    return NextResponse.json(
      { error: "That identifier is already in use." },
      { status: 409 },
    );
  console.error("API request failed", error);
  return NextResponse.json(
    {
      error:
        "The request could not be completed. Check the local database connection and try again.",
    },
    { status: 500 },
  );
}
export const invalidResource = () =>
  NextResponse.json({ error: "Unknown workspace resource." }, { status: 404 });
