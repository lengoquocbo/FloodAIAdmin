import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { upstream } from "@/lib/server-api";
import { SESSION_COOKIE, sameOrigin } from "@/lib/policy";
export async function POST(request: NextRequest) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { message: "Nguồn yêu cầu không hợp lệ." },
      { status: 403 },
    );
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  try {
    if (token) {
      const result = await upstream("auth/logout", token, { method: "POST" });
      if (!result.ok && result.status !== 401) throw new Error("Logout failed");
    }
  } catch {
    return NextResponse.json(
      { message: "Chưa thu hồi được phiên trên backend. Vui lòng thử lại." },
      { status: 502 },
    );
  }
  const output = new NextResponse(null, { status: 204 });
  output.cookies.delete(SESSION_COOKIE);
  return output;
}
