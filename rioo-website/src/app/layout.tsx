import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "RIOO - Films | Social | Labs | Design",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <Script id="reset-home-scroll-on-reload" strategy="beforeInteractive">
          {`
            if (location.pathname === "/" && performance.getEntriesByType("navigation")[0]?.type === "reload") {
              const previousRestoration = history.scrollRestoration;
              history.scrollRestoration = "manual";
              window.scrollTo(0, 0);

              window.addEventListener("pageshow", () => {
                requestAnimationFrame(() => {
                  window.scrollTo(0, 0);
                  history.scrollRestoration = previousRestoration;
                });
              }, { once: true });
            }
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}
