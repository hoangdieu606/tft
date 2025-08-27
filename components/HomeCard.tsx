import Image from "next/image";
import { Link } from "@/i18n/navigation";

interface HomeCardProps {
  title: string;
  description: string;
  image: string;
  alt: string;
  bgColor: string;
  href?: string;
  priority?: boolean;
}

function HomeCard({
  image,
  alt,
  title,
  description,
  bgColor,
  href,
  priority = false,
}: HomeCardProps) {
  const content = (
    <>
      <Image
        src={image}
        width={360}
        height={360}
        className="w-full h-auto"
        alt={alt}
        priority={priority}
      />
      <h2 className="md:text-lg px-2 md:px-4">{title}</h2>
      <p className="text-xs md:text-base p-2 md:p-4 pt-0">{description}</p>
    </>
  );

  const className = `flex flex-col gap-2 w-50 min-h-68 md:w-[288px] md:min-h-[360px] rounded-lg overflow-hidden ${bgColor} shrink-0`;

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }
  return <div className={className}>{content}</div>;
}

export default HomeCard;
