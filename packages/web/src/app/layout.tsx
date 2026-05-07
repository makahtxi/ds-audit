import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DS Audit",
  description: "Design system token conformance audit",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="max-w-5xl mx-auto">
            <a href="/" className="text-lg font-semibold tracking-tight hover:text-gray-600 transition-colors">
              DS Audit
            </a>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
