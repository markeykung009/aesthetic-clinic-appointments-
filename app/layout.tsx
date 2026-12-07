import type { Metadata } from "next";
import { Mitr } from "next/font/google";
import "./globals.css";

const mitr = Mitr({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-mitr",
});

export const metadata: Metadata = {
  title: "นัดหมาย | Clinic Desk",
  description: "ระบบจัดการนัดหมายคลินิก",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={mitr.variable}>
      <body>{children}</body>
    </html>
  );
}
