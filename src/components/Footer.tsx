"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Feather, Instagram, Facebook, Linkedin, Mail, ArrowUpRight } from "lucide-react";

const productLinks = [
  { label: "Home",      href: "/" },
  { label: "Blog",      href: "/blog" },
  { label: "Pricing",   href: "/pricing" },
  { label: "Community", href: "/community" },
];

const companyLinks = [
  { label: "Who We Are", href: "/about" },
  { label: "Contact Us", href: "/contact-us" },
];

const legalLinks = [
  { label: "Privacy Policy",        href: "/privacy-policy" },
  { label: "Terms & Conditions",    href: "/terms-conditions" },
  { label: "Cookie Policy",         href: "/cookies" },
  { label: "Refund & Cancellation", href: "/refund-cancellation" },
];

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/innerhug.in?igsh=MWYwbTcxbXR0anJkdw==",
    hover: "hover:bg-pink-500/25 hover:border-pink-400/40 hover:text-pink-300",
    icon: <Instagram className="w-4 h-4" />,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/1J8WW1ZcTb/",
    hover: "hover:bg-blue-600/25 hover:border-blue-400/40 hover:text-blue-300",
    icon: <Facebook className="w-4 h-4" />,
  },
  {
    label: "X",
    href: "https://x.com/Inner_hug",
    hover: "hover:bg-white/12 hover:border-white/25 hover:text-white",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/innerhug-in",
    hover: "hover:bg-blue-700/25 hover:border-blue-500/40 hover:text-blue-300",
    icon: <Linkedin className="w-4 h-4" />,
  },
];

export default function Footer() {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  if (pathname === "/chat" || pathname?.startsWith("/chat/")) return null;

  return (
    <footer className="relative z-20 w-full border-t border-white/[0.08] bg-[#06040b]">
      {/* Top gradient line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-8 sm:pb-10">

        {/* ── Brand row (always full width at top on mobile) ── */}
        <div className="flex flex-col items-center sm:items-start mb-10 sm:mb-0">
          {/* Shown only on mobile — centered brand block */}
          <div className="flex flex-col items-center text-center sm:hidden mb-8 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.4)]">
                <Feather className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-serif font-bold text-white tracking-wide">InnerHug</span>
            </Link>
            <p className="text-white/38 text-sm leading-relaxed max-w-[260px]">
              AI-powered emotional wellness — private, caring support available 24/7.
            </p>
            {/* Social icons — centered on mobile */}
            <div className="flex items-center gap-2 pt-1">
              {socialLinks.map(({ label, href, hover, icon }) => (
                <motion.a key={label} href={href} target="_blank" rel="noopener noreferrer"
                  aria-label={label} whileHover={{ y: -2 }}
                  className={`p-2.5 rounded-xl bg-white/[0.06] border border-white/[0.09] text-white/45 transition-all ${hover}`}>
                  {icon}
                </motion.a>
              ))}
            </div>
            <a href="mailto:support@innerhug.in"
              className="inline-flex items-center gap-1.5 text-white/30 hover:text-purple-300 text-xs transition-colors">
              <Mail className="w-3.5 h-3.5" /> support@innerhug.in
            </a>
          </div>
        </div>

        {/* ── Main grid: desktop 4-col, mobile 2-col links ── */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-8 sm:gap-10 pb-10 border-b border-white/[0.07]">

          {/* Brand column — hidden on mobile (shown above), visible sm+ */}
          <div className="hidden lg:flex flex-col space-y-5 col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.4)]">
                <Feather className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-serif font-bold text-white tracking-wide group-hover:text-purple-200 transition-colors">
                InnerHug
              </span>
            </Link>
            <p className="text-white/38 text-sm leading-relaxed max-w-[220px]">
              AI-powered emotional wellness — private, caring support available 24/7.
            </p>
            <div className="flex items-center gap-2">
              {socialLinks.map(({ label, href, hover, icon }) => (
                <motion.a key={label} href={href} target="_blank" rel="noopener noreferrer"
                  aria-label={label} whileHover={{ y: -2 }}
                  className={`p-2 rounded-xl bg-white/[0.06] border border-white/[0.09] text-white/45 transition-all ${hover}`}>
                  {icon}
                </motion.a>
              ))}
            </div>
            <a href="mailto:support@innerhug.in"
              className="inline-flex items-center gap-1.5 text-white/30 hover:text-purple-300 text-xs transition-colors">
              <Mail className="w-3.5 h-3.5" /> support@innerhug.in
            </a>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-white/28 text-[10px] font-black uppercase tracking-[0.15em] mb-4 sm:mb-5">Product</h4>
            <ul className="space-y-2.5 sm:space-y-3">
              {productLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link href={href}
                    className="text-white/52 hover:text-white text-sm transition-colors block leading-snug">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white/28 text-[10px] font-black uppercase tracking-[0.15em] mb-4 sm:mb-5">Company</h4>
            <ul className="space-y-2.5 sm:space-y-3">
              {companyLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link href={href}
                    className="text-white/52 hover:text-white text-sm transition-colors block leading-snug">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal — spans full width on mobile (2 cols grid → col-span-2) */}
          <div className="col-span-2 lg:col-span-1">
            <h4 className="text-white/28 text-[10px] font-black uppercase tracking-[0.15em] mb-4 sm:mb-5">Legal</h4>
            {/* On mobile: 2 column inline list */}
            <ul className="grid grid-cols-2 lg:grid-cols-1 gap-x-4 gap-y-2.5 sm:gap-y-3">
              {legalLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link href={href}
                    className="text-white/52 hover:text-white text-sm transition-colors block leading-snug">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <p className="text-white/22 text-xs text-center sm:text-left order-2 sm:order-1">
            © {currentYear} InnerHug Technologies. All rights reserved.
          </p>
          <div className="flex items-center gap-4 sm:gap-6 order-1 sm:order-2">
            <span className="flex items-center gap-1.5 text-white/20 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shrink-0" />
              All systems operational
            </span>
            <Link href="/about"
              className="flex items-center gap-1 text-white/25 hover:text-purple-300 text-xs transition-colors whitespace-nowrap">
              Who We Are <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
