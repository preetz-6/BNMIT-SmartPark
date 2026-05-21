import "./globals.css";

export const metadata = {
  title: "BNMIT SmartPark — Campus Parking Reimagined",
  description: "Premium campus parking management for BNM Institute of Technology. AI plate recognition, real-time security dashboards, and hybrid SQL+NoSQL architecture.",
  keywords: "BNMIT, parking, campus, AI, vehicle reporting, college parking, Bangalore",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0A1628",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body>{children}</body>
    </html>
  );
}
