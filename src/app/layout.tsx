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
      <body className="antialiased text-slate-900 bg-slate-50/50">
        <div className="min-h-screen flex flex-col justify-between">
          <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
              <Link href="/" className="flex items-center gap-2.5 group">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white text-base shadow-sm group-hover:scale-105 transition-transform">
                  🎯
                </span>
                <div className="flex flex-col">
                  <span className="text-base font-black tracking-tight text-slate-900">FindCustomer</span>
                  <span className="text-[10px] font-semibold text-slate-400 -mt-1 hidden sm:inline">
                    寻找客户平台
                  </span>
                </div>
              </Link>
              <nav className="flex items-center gap-6 text-sm font-semibold">
                <Link href="/" className="text-slate-600 hover:text-brand transition-colors">
                  线索看板
                </Link>
                <Link href="/playbooks" className="text-slate-600 hover:text-brand transition-colors">
                  话术库
                </Link>
                <Link href="/sources" className="text-slate-600 hover:text-brand transition-colors">
                  数据源配置
                </Link>
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-6xl w-full px-6 py-8 flex-1">{children}</main>
          <footer className="border-t border-slate-100 bg-white py-8 text-center text-xs text-slate-400">
            <div className="mx-auto max-w-6xl px-6 space-y-1">
              <p>数据源示例数据仅供演示 · 接入真实数据请遵守各平台协议与个人信息保护相关法律法规</p>
              <p>© {new Date().getFullYear()} FindCustomer Platform. Powered by Next.js & Neon.</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
