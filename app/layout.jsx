import { Inter_Tight, Urbanist } from "next/font/google";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-primary",
  display: "swap",
});

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-secondary",
  display: "swap",
});

export const metadata = {
  title: "HomeSplit — shared home, clear spending",
  description: "A calmer way to keep track of your household expenses.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${interTight.variable} ${urbanist.variable} dark`}>
      <body>{children}</body>
    </html>
  );
}
