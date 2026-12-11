import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RIOO - Films | Social | Labs | Design",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
