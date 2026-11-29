import { NextResponse } from "next/server";
import { sessionUser } from "@/lib/server-api";
export async function GET() {
  try {
    const session = await sessionUser();
    return session
      ? NextResponse.json(
          { user: session.user },
          { headers: { "Cache-Control": "no-store" } },
        )
      : NextResponse.json(
          { message: "Vui lòng đăng nhập bằng tài khoản quản trị." },
          { status: 401 },
        );
  } catch {
    return NextResponse.json(
      { message: "Không kết nối được backend." },
      { status: 502 },
    );
  }
}
