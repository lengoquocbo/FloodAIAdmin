"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Droplets, ShieldCheck, Eye, EyeOff, ArrowRight } from "lucide-react";
import { request } from "@/lib/client-api";
import { Notice } from "@/components/ui";
export default function Login() {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [visible, setVisible] = useState(false);
  const router = useRouter();
  async function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: data.get("email"),
          password: data.get("password"),
        }),
      });
      router.replace("/moderation");
      router.refresh();
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-layout">
      <section className="login-intro">
        <div className="brand">
          <span className="brand-mark">
            <Droplets />
          </span>
          <span>
            <strong>FloodAI</strong>
            <small>Không gian quản trị</small>
          </span>
        </div>
        <div>
          <div className="eyebrow">KẾT NỐI DỮ LIỆU · HỖ TRỢ CỘNG ĐỒNG</div>
          <h1>
            Thông tin đáng tin cậy
            <br />
            bắt đầu từ sự cẩn trọng.
          </h1>
          <p>
            Kiểm duyệt nội dung cộng đồng và quản lý dữ liệu trong cùng một
            không gian làm việc.
          </p>
          <div className="login-rule">
            <ShieldCheck />
            <span>
              Duyệt hiển thị không đồng nghĩa xác minh hiện tượng được báo cáo.
            </span>
          </div>
        </div>
        <small>FloodAI · Quản trị hệ thống</small>
      </section>
      <section className="login-form-wrap">
        <form className="login-form" onSubmit={submit}>
          <span className="eyebrow">CHÀO MỪNG TRỞ LẠI</span>
          <h2>Đăng nhập quản trị</h2>
          <p>Sử dụng tài khoản quản trị viên của FloodAI.</p>
          {error && <Notice tone="error">{error}</Notice>}
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="username"
              required
              maxLength={254}
              placeholder="Nhập email của bạn"
              disabled={busy}
            />
          </label>
          <label>
            Mật khẩu
            <span className="password-field">
              <input
                name="password"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                required
                maxLength={128}
                placeholder="Nhập mật khẩu"
                disabled={busy}
              />
              <button
                type="button"
                aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          <button className="primary" disabled={busy}>
            {busy ? "Đang đăng nhập…" : "Đăng nhập"}
            <ArrowRight size={18} />
          </button>
          <p className="small">
            Chỉ tài khoản có quyền quản trị được truy cập. Nếu chưa có quyền,
            liên hệ người quản lý dự án.
          </p>
        </form>
      </section>
    </main>
  );
}
