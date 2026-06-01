import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pine X Pocket OS | Run your service business from your pocket",
  description: "A simple mobile business assistant for solo service providers to manage jobs, customers, quotes, invoices, reminders, and daily admin.",
  metadataBase: new URL("https://pocket.pinexsystems.co.za"),
  openGraph: {
    title: "Pine X Pocket OS | Run your service business from your pocket",
    description: "A simple mobile business assistant for solo service providers to manage jobs, customers, quotes, invoices, reminders, and daily admin.",
    url: "https://pocket.pinexsystems.co.za",
    siteName: "Pine X Pocket OS",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Pine X Pocket OS | Run your service business from your pocket",
    description: "A simple mobile business assistant for solo service providers to manage jobs, customers, quotes, invoices, reminders, and daily admin."
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
