import Script from 'next/script';
import './globals.css';

export const metadata = { title: 'Chung tay kết nối, đưa Việt Nam học vươn xa' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@1,500;1,700;1,800&display=swap" rel="stylesheet" />
      </head>
      <body>
        {children}
        <Script src="/qrcode.js" strategy="beforeInteractive" />
      </body>
    </html>
  );
}
