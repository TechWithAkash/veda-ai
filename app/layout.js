import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

// confirmed from the Figma dev-mode inspector: Bricolage Grotesque, exact typeface in use
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export const metadata = {
  title: "VedaAI — AI Assessment Extraction & Answer Mapping",
  description: "Upload a question paper and a handwritten answer sheet to extract, map, and grade answers.",
  icons: {
    icon: "/vedai_logo.png",
    shortcut: "/vedai_logo.png",
    apple: "/vedai_logo.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${bricolage.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
