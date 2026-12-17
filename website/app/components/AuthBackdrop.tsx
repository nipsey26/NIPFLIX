"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const backgrounds = [
  "https://archive.org/services/img/NightOfTheLivingDead1968ColorizedGeorgeA.Romero",
  "https://archive.org/services/img/carnival-of-souls-pnm",
  "https://archive.org/services/img/Safety_Last",
];

export default function AuthBackdrop() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % backgrounds.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {backgrounds.map((background, index) => (
        <Image
          key={background}
          src={background}
          alt=""
          fill
          priority={index === 0}
          sizes="100vw"
          className={`object-cover transition-opacity duration-[1800ms] ${
            active === index ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.92)_0%,rgba(0,0,0,.58)_42%,rgba(0,0,0,.72)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#050505_0%,transparent_45%,rgba(0,0,0,.32)_100%)]" />
    </div>
  );
}
