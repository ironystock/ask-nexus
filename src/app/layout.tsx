import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { CivicAuthProvider } from "@civic/auth/nextjs"
import { Providers } from "./providers"
import { Header } from "@/components/layout/header"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Ask Nexus - AI Agent Platform",
  description: "Multi-purpose AI agent powered by Civic Nexus",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <CivicAuthProvider>
          <Providers>
            <div className="relative min-h-screen flex flex-col ambient-bg">
              <Header />
              <main className="flex-1">
                {children}
              </main>
            </div>
          </Providers>
        </CivicAuthProvider>
      </body>
    </html>
  )
}
