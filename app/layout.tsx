import type { Metadata } from 'next'
import { Sarabun, Prompt } from 'next/font/google'
import './globals.css'

const sarabun = Sarabun({
  subsets: ['thai', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sarabun',
})

const prompt = Prompt({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-prompt',
})

export const metadata: Metadata = {
  title: 'ระบบสารบรรณอิเล็กทรอนิกส์ (e-Saraban) - Next.js & Prisma',
  description: 'Royal Blue Civic Digital Office',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="th" className={`${sarabun.variable} ${prompt.variable}`}>
      <body className="font-sans bg-[#f8fafc] text-slate-800 antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  )
}
