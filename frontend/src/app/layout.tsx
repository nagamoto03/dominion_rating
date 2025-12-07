import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Glicko-2 Calculator",
  description: "Glicko-2レーティングシステムの計算ツール",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="font-sans antialiased bg-grid-pattern">
        <div className="min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
