import parse from "html-react-parser";
import Image from "next/image";

interface PowerCardProps {
  name: string;
  desc: string;
}

export default function PowerCard({ name, desc }: PowerCardProps) {
  return (
    <div className="py-2 px-4 bg-slate-950 rounded-lg w-60 flex flex-col gap-2 border border-slate-600">
      <div className="flex gap-3 items-center">
        <Image src="/assets/images/powerup-icon.png" alt="powerup icon" width={24} height={24} className="w-6 h-6 rounded-sm" />
        <span className="font-black">{name}</span>
      </div>
      <span className="font-normal text-sm">{parse(desc)}</span>
    </div>
  );
}
