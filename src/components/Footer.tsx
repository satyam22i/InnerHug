"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Feather,
  Mail,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  X,
} from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  if (pathname === "/chat") {
    return null;
  }

  return (
    <footer className="relative z-20 w-full border-t border-white/10 bg-[#06040a]/80 backdrop-blur-2xl">
      <div className="max-w-[1400px] mx-auto px-6 py-16 flex flex-col md:flex-row items-center justify-between gap-10">
        <div className="flex flex-col items-center md:items-start space-y-3 text-center md:text-left">
          <Link href="/" className="flex items-center gap-2 mb-2 group">
            <Feather className="w-6 h-6 text-purple-400 group-hover:text-pink-400 transition-colors" />
            <span className="text-3xl font-serif font-bold text-white tracking-widest group-hover:text-purple-200 transition-colors">
              InnerHug
            </span>
          </Link>
          <p className="text-[15px] text-purple-200/60 font-light tracking-wide max-w-sm">
            Your safe space, anytime. A warm hug for your mind when you need it
            most.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center space-y-6">
          <div className="flex items-center gap-4">
            <motion.a
              whileHover={{ scale: 1.1, translateY: -2 }}
              href="https://www.instagram.com/innerhug.in?igsh=MWYwbTcxbXR0anJkdw==" target="blank"
              className="p-3 bg-white/10 rounded-full hover:bg-purple-500/40 text-purple-100 hover:text-white transition-all border border-white/10 hover:border-purple-400/60 shadow-md"
            >
              <Instagram className="w-5 h-5" />
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.1, translateY: -2 }}
              href="https://www.facebook.com/share/1J8WW1ZcTb/" target="blank"
              className="p-3 bg-white/10 rounded-full hover:bg-blue-500/40 text-purple-100 hover:text-white transition-all border border-white/10 hover:border-blue-400/60 shadow-md"
            >
              <Facebook className="w-5 h-5" />
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.1, translateY: -2 }}
              href="https://x.com/Inner_hug" target="blank"
              className="p-3 bg-white/10 rounded-full hover:bg-sky-500/40 text-purple-100 hover:text-white transition-all border border-white/10 hover:border-sky-400/60 shadow-md"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.1, translateY: -2 }}
              href="https://www.linkedin.com/company/innerhug-in" target="blank"
              className="p-3 bg-white/10 rounded-full hover:bg-blue-600/40 text-purple-100 hover:text-white transition-all border border-white/10 hover:border-blue-500/60 shadow-md"
            >
              <Linkedin className="w-5 h-5" />
            </motion.a>
          </div>
        </div>

        <div className="flex flex-col items-center md:items-end space-y-4">
          <nav className="flex flex-wrap justify-center md:justify-end gap-x-6 gap-y-2 text-sm text-purple-200/70">
            <Link
              href="/privacy-policy"
              className="hover:text-purple-300 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-conditions"
              className="hover:text-purple-300 transition-colors"
            >
              Terms & Conditions
            </Link>
            <Link
              href="/cookies"
              className="hover:text-purple-300 transition-colors"
            >
              Cookies
            </Link>
            <Link
              href="/refund-cancellation"
              className="hover:text-purple-300 transition-colors"
            >
              Refunds & Cancellations
            </Link>
            <Link
              href="/contact-us"
              className="hover:text-purple-300 transition-colors"
            >
              Contact Us
            </Link>
          </nav>
          <div className="text-[15px] text-purple-200/50 text-center md:text-right font-light tracking-wide mt-2">
            © {currentYear} InnerHug. <br className="hidden md:block" /> All
            rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
