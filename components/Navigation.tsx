"use client";

import { useState } from "react";

const links = [
  ["#time-studio", "Time Studio"],
  ["#anatomy", "Anatomy"],
  ["#craftsmanship", "Craft"],
];

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label="Velora home">VELORA<span>.</span></a>
      <button className="menu-toggle" type="button" aria-expanded={isOpen} aria-controls="primary-nav"
        onClick={() => setIsOpen(!isOpen)}>{isOpen ? "Close" : "Menu"}</button>
      <nav id="primary-nav" aria-label="Primary" data-open={isOpen}
        onKeyDown={(event) => {
          if (event.key === "Escape" && isOpen) {
            setIsOpen(false);
            document.querySelector<HTMLButtonElement>(".menu-toggle")?.focus();
          }
        }}>
        {links.map(([href, label]) => <a key={href} href={href} onClick={() => setIsOpen(false)}>{label}</a>)}
        <a className="nav-configure" href="#configure" onClick={() => setIsOpen(false)}>Atelier</a>
      </nav>
    </header>
  );
}
