"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type KeyboardEvent, useEffect, useRef } from "react";
import FooterGlow from "./footer-glow";
import { navigationEntranceKeyframes, navigationEntranceOptions } from "./navigation-entrance";
import "./footer.css";

gsap.registerPlugin(ScrollTrigger);

const aboutUrl = "https://rioo.co.in/about-us-rioo/";
const contactUrl = "https://rioo.co.in/contact-us-rioo/";
const links = [
  { label: "Ask a Question", href: contactUrl },
  { label: "Share a Brief", href: "mailto:hello@rioo.co.in?subject=Project%20brief" },
  { label: "Work", href: "https://rioo.co.in/portfolio/" },
  { label: "Services", href: "https://rioo.co.in/services-rioo/" },
  { label: "About", href: aboutUrl },
  { label: "Careers", href: "mailto:hello@rioo.co.in?subject=Careers%20inquiry" },
];
const linkGroups = [
  {
    label: "Social",
    links: [
      { label: "Instagram", href: "https://www.instagram.com/rioo.inc/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/rioo-horizons/" },
      { label: "YouTube", href: "https://www.youtube.com/@rioo-films" },
      { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61550926024163" },
    ],
  },
  {
    label: "Legal",
    links: [{ label: "Privacy Policy", href: "https://rioo.co.in/privacy-policy/" }],
  },
];

function closeFooterMenu(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== "Escape" || !(event.target instanceof Element)) return;
  const menu = event.target.closest<HTMLDetailsElement>("details[open]");
  if (!menu) return;

  event.preventDefault();
  menu.open = false;
  menu.querySelector("summary")?.focus();
}

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const navigationRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const footer = footerRef.current;
    const headline = headlineRef.current;
    const navigation = navigationRef.current;
    const siteContent = footer?.parentElement;
    if (!footer || !headline || !navigation || !siteContent) return;

    const pill = siteContent.querySelector<HTMLElement>(".hero-pill");
    const measureNavigation = () => {
      const clearance = navigation.offsetHeight + 8;
      siteContent.style.setProperty("--footer-nav-clearance", `${clearance}px`);
      footer.style.setProperty("--footer-controls-height", `${clearance + (pill?.offsetHeight ?? 0) + 16}px`);
    };
    measureNavigation();
    const navigationResize = new ResizeObserver(() => {
      measureNavigation();
      ScrollTrigger.refresh();
    });
    navigationResize.observe(navigation);
    if (pill) navigationResize.observe(pill);

    const updateGlow = ({ progress }: ScrollTrigger) => {
      siteContent.style.setProperty("--footer-glow-progress", `${1 - (1 - progress) ** 2}`);
    };
    const glow = ScrollTrigger.create({
      trigger: footer,
      start: "top 108%",
      end: "top 50%",
      onUpdate: updateGlow,
      onRefresh: updateGlow,
    });

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const updateContent = ({ progress }: ScrollTrigger) => {
        footer.style.setProperty("--footer-content-progress", `${progress}`);
      };

      ScrollTrigger.create({
        trigger: headline,
        start: "top 94%",
        end: "clamp(top 37%)",
        onUpdate: updateContent,
        onRefresh: updateContent,
      });

      const navigationAnimations = Array.from(navigation.querySelectorAll(":scope > ul > li"), (item, index) => {
        const animation = item.animate(navigationEntranceKeyframes, navigationEntranceOptions(index));
        animation.pause();
        animation.onfinish = () => animation.cancel();
        return animation;
      });
      const navigationEntrance = ScrollTrigger.create({
        trigger: navigation,
        start: "top bottom-=12px",
        once: true,
        onEnter: () => navigationAnimations.forEach(animation => animation.play()),
      });
      const showNavigationImmediately = () => {
        navigationEntrance.kill();
        navigationAnimations.forEach(animation => animation.cancel());
      };
      navigation.addEventListener("focusin", showNavigationImmediately, { once: true });

      return () => {
        navigation.removeEventListener("focusin", showNavigationImmediately);
        showNavigationImmediately();
        footer.style.removeProperty("--footer-content-progress");
      };
    });

    return () => {
      navigationResize.disconnect();
      glow.kill();
      motion.revert();
      siteContent.style.removeProperty("--footer-glow-progress");
      siteContent.style.removeProperty("--footer-nav-clearance");
      footer.style.removeProperty("--footer-controls-height");
    };
  }, []);

  return (
    <footer id="contacts" className="site-footer" ref={footerRef}>
      <FooterGlow />

      <div className="footer-content">
        <h2 className="footer-headline" ref={headlineRef}>
          <span><span>Good work gets noticed.</span></span>{" "}
          <span><span>Great work gets remembered.</span></span>
        </h2>

        <nav className="footer-links footer-fade" aria-label="About and contact">
          <a href={aboutUrl}>About</a>
          <a href={contactUrl}>Get in touch</a>
        </nav>

        <hr className="footer-divider footer-fade" />

        <p className="footer-tagline footer-fade">A global driven creative agency based in India</p>
        <address className="footer-address footer-fade">
          First Floor, 1st Main Road, T Nanjundappa Rd, Bengaluru, Karnataka 560027
        </address>
      </div>

      <nav ref={navigationRef} className="footer-navigation" aria-label="Footer navigation" onKeyDown={closeFooterMenu}>
        <ul className="footer-navigation-list">
          {links.map(({ label, href }) => (
            <li key={label}><a href={href}>{label}</a></li>
          ))}
          {linkGroups.map(({ label, links }) => (
            <li className="footer-navigation-group" key={label}>
              <details name="footer-navigation">
                <summary>{label}</summary>
                <ul className="footer-navigation-submenu">
                  {links.map(({ label, href }) => (
                    <li key={label}><a href={href}>{label}</a></li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
