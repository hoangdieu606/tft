import parse from "html-react-parser";

interface PowerCardProps {
  name: string;
  desc: string;
}

export default function PowerCard({ name, desc }: PowerCardProps) {
  return (
    <div className="py-2 px-4 bg-slate-950 rounded-lg w-60 flex flex-col gap-2 border border-slate-600">
      <span className="font-black">{name}</span>
      <span className="font-normal text-sm">{parse(desc)}</span>
    </div>
  );
}
