"use client";

import { useEffect, useRef, useState } from "react";
import { Icon, Wordmark } from "./art";
import { site } from "@/lib/site";

const nav = [
  ["trang-chu", "Trang chủ"],
  ["mau-thiep", "Mẫu thiệp"],
  ["tinh-nang", "Tính năng"],
  ["quy-trinh", "Quy trình"],
  ["cau-hoi", "Câu hỏi thường gặp"],
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(nav[0][0]);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  useEffect(() => {
    const sections = nav.map(([id]) => document.getElementById(id)!);
    function update() {
      for (let i = sections.length - 1; i >= 0; i--) {
        if (sections[i].getBoundingClientRect().top <= 120) {
          setActive(nav[i][0]);
          break;
        }
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="header" ref={header} onKeyDown={(event) => {
      if (open && event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }} onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <div className="wrap header-inner" onClick={(event) => {
        if ((event.target as Element).closest("a")) setOpen(false);
      }}>
        <Wordmark />
        <button className="menu-toggle" ref={toggle} aria-controls="navigation" aria-expanded={open}
          aria-label={open ? "Đóng menu" : "Mở menu"} onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} />
        </button>
        <nav id="navigation" aria-label="Chính" className={open ? "is-open" : ""}>
          {nav.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={id === active ? "location" : undefined}>{label}</a>
          ))}
        </nav>
        <a className="button header-action" href={site.studio}>
          Tạo thiệp <Icon name="external" />
        </a>
      </div>
    </header>
  );
}
