import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "FindCustomer · 寻找客户平台",
  description: "通过招聘、外包、二手交易等多渠道数据源发现潜在客源",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="min-h-screen">
          <header className="border-b bg-white">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
              <Link href="/" className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
                  🎯
                </span>
                <span className="text-lg font-bold">FindCustomer</span>
                <span className="hidden text-sm text-gray-400 sm:inline">
                  寻找客户平台
                </span>
              </Link>
              <nav className="flex items-center gap-4 text-sm">
                <Link href="/" className="text-gray-600 hover:text-brand">
                  线索看板
                </Link>
                <Link href="/sources" className="text-gray-600 hover:text-brand">
                  数据源
                </Link>
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
          <footer className="mx-auto max-w-6xl px-4 py-8 text-center text-xs text-gray-400">
            数据源示例数据仅供演示 · 接入真实数据请遵守各平台协议与个人信息保护相关法律法规
          </footer>
        </div>
      </body>
    </html>
  );
}
