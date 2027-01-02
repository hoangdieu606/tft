"use client";

import { useState } from "react";
import clsx from "clsx";
import Image from "next/image";

interface HexagonProps {
  iconSize: number;
  imageSrc: string;
  name: string;
  className?: string;
  classNameImage?: string;
}

export default function Hexagon({
  iconSize,
  imageSrc,
  name,
  className,
  classNameImage,
}: HexagonProps) {
  const [failed, setFailed] = useState<string>();
  return (
    <div
      className={clsx(
        "flex justify-center items-center [clip-path:polygon(50%_0%,_95%_25%,_95%_75%,_50%_100%,_5%_75%,_5%_25%)] h-full aspect-square",
        className,
      )}
      style={{
        background: "var(--border-color-cost, var(--color-green-900))",
      }}
    >
      {imageSrc && (
        <Image
          src={failed === imageSrc ? "/assets/images/icon-unknown.png" : imageSrc}
          onError={() => setFailed(imageSrc)}
          alt={name || "icon"}
          width={iconSize}
          height={iconSize}
          className={clsx(
            "[clip-path:polygon(50%_0%,_95%_25%,_95%_75%,_50%_100%,_5%_75%,_5%_25%)] w-[80%] h-[80%] aspect-square",
            classNameImage,
          )}
        />
      )}
    </div>
  );
}
