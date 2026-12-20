import "@fontsource-variable/pretendard/dynamic-subset.css";
import "./globals.css";
export const metadata = { title: "Jobolio | Career workspace" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
