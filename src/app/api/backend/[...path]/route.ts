import { NextRequest, NextResponse } from "next/server";
import { sessionUser, upstream } from "@/lib/server-api";
import { allowedBackend, sameOrigin } from "@/lib/policy";
async function handle(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const path = (await context.params).path.join("/");
  if (!allowedBackend(request.method, path))
    return NextResponse.json(
      { message: "Thao tác chưa được hỗ trợ." },
      { status: 404 },
    );
  if (request.method !== "GET" && !sameOrigin(request))
    return NextResponse.json(
      { message: "Nguồn yêu cầu không hợp lệ." },
      { status: 403 },
    );
  try {
    const session = await sessionUser();
    if (!session)
      return NextResponse.json(
        { message: "Phiên quản trị không hợp lệ." },
        { status: 401 },
      );
    const body = request.method === "GET" ? undefined : await request.text();
    if (body && body.length > 20000)
      return NextResponse.json(
        { message: "Nội dung quá dài." },
        { status: 413 },
      );
    const response = await upstream(
      path + request.nextUrl.search,
      session.token,
      {
        method: request.method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body,
      },
    );
    if (response.status === 204)
      return new NextResponse(null, {
        status: 204,
        headers: { "Cache-Control": "no-store" },
      });
    if (!response.ok)
      return NextResponse.json(
        {
          message:
            response.status === 400
              ? "Thông tin chưa hợp lệ. Kiểm tra trường bắt buộc và định dạng."
              : "Không thực hiện được yêu cầu.",
        },
        { status: response.status },
      );
    const type = response.headers.get("Content-Type") || "application/json";
    if (!type.startsWith("application/json") && !type.startsWith("image/"))
      return NextResponse.json(
        { message: "Phản hồi không hợp lệ." },
        { status: 502 },
      );
    return new NextResponse(await response.arrayBuffer(), {
      status: response.status,
      headers: {
        "Content-Type": type,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Không kết nối được backend." },
      { status: 502 },
    );
  }
}
export const GET = handle;
export const POST = handle;
export const PUT = handle;

export const PATCH = handle;
export const DELETE = handle;
