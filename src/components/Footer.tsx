import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Heart, MessageSquare, Twitter, Youtube } from 'lucide-react';
import { DevArenaLogo } from './DevArenaLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#414141] bg-[#1E1E1E] text-[#B8B8B8] mt-auto transition-colors">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          {/* Column 1 – Branding */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center group">
              <DevArenaLogo
                variant="dark"
                size="md"
                showWordmark
                showTagline
                tagline="Compete. Code. Conquer."
              />
            </Link>
            <p className="text-xs text-[#B8B8B8] leading-relaxed max-w-sm">
              <strong className="text-white">Your Ultimate Developer Playground.</strong>{' '}
              The next-generation competitive programming arena, online multi-language compiler, structured engineering courses, and technical interview preparation platform.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-[#252525] border border-[#414141] hover:border-[#FF8C32] hover:text-[#FF8C32] flex items-center justify-center transition"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-[#252525] border border-[#414141] hover:border-[#FF8C32] hover:text-[#FF8C32] flex items-center justify-center transition"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://discord.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-[#252525] border border-[#414141] hover:border-[#FF8C32] hover:text-[#FF8C32] flex items-center justify-center transition"
                aria-label="Discord"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-[#252525] border border-[#414141] hover:border-[#FF8C32] hover:text-[#FF8C32] flex items-center justify-center transition"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2 – Platform */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider border-l-2 border-[#FF8C32] pl-2">
              Platform
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/problems" className="hover:text-[#FF8C32] transition">
                  Problems
                </Link>
              </li>
              <li>
                <Link to="/contests" className="hover:text-[#FF8C32] transition">
                  Contests
                </Link>
              </li>
              <li>
                <Link to="/compiler" className="hover:text-[#FF8C32] transition">
                  Compiler
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-[#FF8C32] transition">
                  Courses
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-[#FF8C32] transition">
                  Leaderboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 – Resources */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider border-l-2 border-[#FF8C32] pl-2">
              Resources
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/blogs" className="hover:text-[#FF8C32] transition">
                  Documentation & Blogs
                </Link>
              </li>
              <li>
                <Link to="/discuss" className="hover:text-[#FF8C32] transition">
                  Discussion
                </Link>
              </li>
              <li>
                <Link to="/doubts" className="hover:text-[#FF8C32] transition">
                  Help Center
                </Link>
              </li>
              <li>
                <a href="mailto:support@devarena.dev" className="hover:text-[#FF8C32] transition">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4 – Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider border-l-2 border-[#FF8C32] pl-2">
              Legal
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#privacy" className="hover:text-[#FF8C32] transition">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#terms" className="hover:text-[#FF8C32] transition">
                  Terms and Conditions
                </a>
              </li>
              <li>
                <a href="#cookies" className="hover:text-[#FF8C32] transition">
                  Cookie Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-[#414141] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span>© 2026 DevArena. All rights reserved.</span>
            <span className="hidden sm:inline text-[#414141]">•</span>
            <span className="hidden sm:inline text-[#B8B8B8]">Compete. Code. Conquer.</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1">
              Engineered with <Heart className="w-3 h-3 text-[#FF8C32] fill-[#FF8C32]" /> for developers worldwide
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
