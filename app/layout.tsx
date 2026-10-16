import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "jobolio — 근거 있는 커리어 문서",
  description: "검증된 경력 원본에서 공고 맞춤 문서를 만드세요.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
