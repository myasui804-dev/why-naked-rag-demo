import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "なぜ「裸のRAG」では事故が起こるのか？ | ライブ実演デモ",
  description:
    "分断された業務規定の連鎖見落としによる誤答メカニズムと、オントロジー関係推論 × 決定論ハーネスによる解決アーキテクチャの1画面ライブ比較デモ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="dark h-full antialiased">
      <body className="min-h-full bg-[#060b14] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-100">
        {children}
      </body>
    </html>
  );
}
