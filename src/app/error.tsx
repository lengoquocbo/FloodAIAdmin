"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="auth-wait">
      <h1>Chưa mở được trang</h1>
      <p>Vui lòng thử lại. Dữ liệu không được thay bằng bản mẫu.</p>
      <button onClick={reset}>Thử lại</button>
    </main>
  );
}
