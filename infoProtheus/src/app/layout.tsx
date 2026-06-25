import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import NavigationWrapper from "@/components/NavigationWrapper";
import { Metadata } from "next";
import { Providers } from "@/components/Providers";
import { auth } from "@/auth";

const geistSans = Geist({
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "InfoProtheus | Knowledge Base",
  description: "Sistema centralizado de informações e documentação para Protheus ERP.",
  icons: {
    icon: "/icon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html lang="pt-br">
      <body className={`${geistSans.className} ${geistMono.className}`}>
        <Providers>
          <NavigationWrapper session={session}>
            {children}
          </NavigationWrapper>
        </Providers>
      </body>
    </html>
  );
}
