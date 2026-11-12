import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DSU Digital Outpass Management System | Dhanalakshmi Srinivasan University',
  description: 'Official Digital Outpass & Gate Clearance Portal for Dhanalakshmi Srinivasan University students, faculty, wardens and campus security.',
  icons: {
    icon: '/images/dsu-logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/images/dsu-logo.png" />
      </head>
      <body className="min-h-screen bg-[#FAF8F5] text-[#2D1810] antialiased">
        {children}
      </body>
    </html>
  );
}

