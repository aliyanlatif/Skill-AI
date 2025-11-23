import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center space-x-3">
      <div className="w-10 h-10 bg-[#14b8a6] rounded-lg flex items-center justify-center">
        <span className="text-white font-bold text-lg">SP</span>
      </div>
      <span className="text-xl font-semibold bg-gradient-to-r from-[#14b8a6] to-[#1e3a5f] bg-clip-text text-transparent">
        SkillPilot AI
      </span>
    </Link>
  );
}
