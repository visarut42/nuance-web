import type { Metadata } from "next";
import { Playpen_Sans, Prompt } from "next/font/google";
import "./globals.css";
import { ChatProvider } from "@/context/ChatContext";
import NuanceChat from "@/components/NuanceChat";

const playpen = Playpen_Sans({
  subsets: ["latin"],
  variable: "--font-playpen",
  display: "swap",
});

const prompt = Prompt({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin", "thai"],
  variable: "--font-prompt",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nuance Platform",
  description: "Connect through Soul & Art",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body
        suppressHydrationWarning
        className={`${playpen.variable} ${prompt.variable} font-sans antialiased`}
      >
        <ChatProvider>
          {children}
          <NuanceChat />
        </ChatProvider>
      </body>
    </html>
  );
}
