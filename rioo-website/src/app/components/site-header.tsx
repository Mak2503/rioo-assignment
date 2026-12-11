import Image from "next/image";
import Link from "next/link";
import { type RefObject, useState } from "react";
import "./site-header.css";

const navigation = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Careers", href: "/careers" },
];

// The logo PNG uses the same canvas as the video. The bounds exclude black padding.
const logoCanvas = { width: 1280, height: 720 };
export const endFrameLogo = { left: 239, top: 206, width: 875, height: 330 };

export type HeaderRefs = {
  logoSlotRef: RefObject<HTMLDivElement | null>;
  logoRef: RefObject<HTMLAnchorElement | null>;
  logoImageRef: RefObject<HTMLImageElement | null>;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
  navRef: RefObject<HTMLUListElement | null>;
};

export default function SiteHeader({
  introActive,
  refs: { logoSlotRef, logoRef, logoImageRef, menuButtonRef, navRef },
}: {
  introActive: boolean;
  refs: HeaderRefs;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      className="site-header"
      inert={introActive}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !menuOpen) return;
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }}
    >
      <div
        className="header-logo-slot"
        ref={logoSlotRef}
        style={{ aspectRatio: `${endFrameLogo.width} / ${endFrameLogo.height}` }}
      >
        <Link href="/" className="header-logo" ref={logoRef}>
          <Image
            ref={logoImageRef}
            src="/logo.png"
            alt="RIOO"
            width={logoCanvas.width}
            height={logoCanvas.height}
            style={{
              top: `${(-endFrameLogo.top / endFrameLogo.height) * 100}%`,
              left: `${(-endFrameLogo.left / endFrameLogo.width) * 100}%`,
              width: `${(logoCanvas.width / endFrameLogo.width) * 100}%`,
            }}
            unoptimized
            loading="eager"
          />
        </Link>
      </div>
      <button
        ref={menuButtonRef}
        className="header-menu-button"
        type="button"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        aria-controls="header-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>
      <nav
        id="header-navigation"
        className="header-navigation"
        aria-label="Main navigation"
        data-open={menuOpen}
      >
        <ul className="header-nav" ref={navRef}>
          {navigation.map(({ label, href }) => (
            <li key={href}>
              <Link href={href} prefetch={false} onClick={() => setMenuOpen(false)}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
