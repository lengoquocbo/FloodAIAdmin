import Link from "next/link";
export default function NotFound() {
  return (
    <main className="auth-wait">
      <h1>Không tìm thấy trang</h1>
      <Link href="/moderation">Về hàng chờ kiểm duyệt</Link>
    </main>
  );
}
