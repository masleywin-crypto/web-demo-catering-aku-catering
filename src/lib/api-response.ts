import { NextResponse } from "next/server";
import type { ApiResponse } from "./types";

export function apiSuccess<T>(
  data: T,
  message = "Berhasil",
  status = 200
): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      errorCode: null,
    },
    { status }
  );
}

export function apiError(
  message: string,
  errorCode = "INTERNAL_ERROR",
  status = 500
): NextResponse<ApiResponse<null>> {
  return NextResponse.json(
    {
      success: false,
      message,
      data: null,
      errorCode,
    },
    { status }
  );
}
