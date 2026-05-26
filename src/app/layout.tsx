import type { Metadata } from 'next';
import { Noto_Serif_SC } from 'next/font/google';
import './globals.css';

const notoSerif = Noto_Serif_SC({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-content',
  display: 'swap',
});

export const metadata: Metadata = {
  title: '灵魂对话',
  description: '一个拥有数字灵魂的意识空间',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="dark">
      <body
        className={`${notoSerif.variable} font-ui antialiased min-h-screen`}
        style={{ fontFamily: 'var(--font-ui)' }}
      >
        {children}
      </body>
    </html>
  );
}
