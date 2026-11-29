import { NextRequest, NextResponse } from "next/server";
import { upstream } from "@/lib/server-api";
import { sameOrigin, SESSION_COOKIE } from "@/lib/policy";
export async function POST(request: NextRequest) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { message: "Nguồn yêu cầu không hợp lệ." },
      { status: 403 },
    );
  try {
    const body = await request.json();
    if (
      typeof body.email !== "string" ||
      typeof body.password !== "string" ||
      body.email.length > 254 ||
      body.password.length > 128
    )
      return NextResponse.json(
        { message: "Kiểm tra email và mật khẩu." },
        { status: 400 },
      );
    const response = await upstream("auth/login", undefined, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: body.email.trim(),
        password: body.password,
      }),
    });
    if (!response.ok)
      return NextResponse.json(
        {
          message:
            "Đăng nhập không thành công. Kiểm tra tài khoản và mật khẩu.",
        },
        { status: response.status },
      );
    const result = await response.json();
    if (result.user?.role !== "ADMIN" || result.user?.status !== "ACTIVE") {
      if (typeof result.accessToken === "string")
        await upstream("auth/logout", result.accessToken, {
          method: "POST",
        }).catch(() => null);
      return NextResponse.json(
        { message: "Chỉ tài khoản quản trị viên được truy cập." },
        { status: 403 },
      );
    }
    const expires = new Date(result.expiresAt);
    if (
      typeof result.accessToken !== "string" ||
      !Number.isFinite(expires.getTime()) ||
      expires.getTime() <= Date.now()
    )
      return NextResponse.json(
        { message: "Phản hồi đăng nhập không hợp lệ." },
        { status: 502 },
      );
    const output = NextResponse.json({ user: result.user });
    output.headers.set("Cache-Control", "no-store");
    output.cookies.set(SESSION_COOKIE, result.accessToken, {
      httpOnly: true,
      sameSite: "strict",
      secure:
        request.nextUrl.protocol === "https:" ||
        process.env.COOKIE_SECURE === "true",
      path: "/",
      expires,
    });
    return output;
  } catch {
    return NextResponse.json(
      { message: "Không kết nối được backend. Kiểm tra server và thử lại." },
      { status: 502 },
    );
  }
}
