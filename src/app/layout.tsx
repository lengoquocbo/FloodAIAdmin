import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "FloodAI · Quản trị",
  description: "Không gian quản trị FloodAI",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
