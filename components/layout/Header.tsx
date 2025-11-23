"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import UserMenu from "@/components/layout/UserMenu";

const navigation = [
  { name: "Dashboard", href: "/dashboard" },
  { name: "Learning Path", href: "/learning-path" },
  { name: "Content Generator", href: "/content-generator" },
  { name: "Quiz", href: "/quiz" },
  { name: "Micro-Missions", href: "/micro-missions" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="bg-[#1e3a5f] border-b border-[#2a4a6f]">
      <div className="flex w-full h-16">
        {/* Left Sign Out Button */}
        <div className="flex-[1] flex items-center justify-center"></div>

        {/* Center Logo + Navigation */}
        <div className="flex-[9] flex items-center justify-between px-2">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-[#14b8a6] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">SP</span>
            </div>
            <span className="text-xl font-semibold bg-gradient-to-r from-[#14b8a6] to-[#02d9d9] bg-clip-text text-transparent">
              SkillPilot AI
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-gradient-to-r from-[#14b8a6] to-[#099] text-white"
                      : "text-gray-300 hover:text-white hover:bg-[#2a4a6f]"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right User Menu */}
        <div className="flex-[1] flex items-center justify-center">
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
