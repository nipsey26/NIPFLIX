"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const backgrounds = [
  "https://archive.org/services/img/NightOfTheLivingDead1968ColorizedGeorgeA.Romero",
  "https://archive.org/services/img/carnival-of-souls-pnm",
  "https://archive.org/services/img/safety-last-1923-tmdb22596",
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
    <div className="absolute inset-0 bg-[#090909]" aria-hidden="true">
      {backgrounds.map((background, index) => (
        <Image
          key={background}
          src={background}
          alt=""
          fill
          preload={index === 0}
          sizes="100vw"
          className={`object-cover transition-opacity duration-[1800ms] ease-in-out ${
            active === index ? "opacity-55" : "opacity-0"
          }`}
        />
      ))}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.86)_0%,rgba(0,0,0,.4)_48%,rgba(0,0,0,.7)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#070707_0%,rgba(7,7,7,.35)_50%,rgba(7,7,7,.4)_100%)]" />
    </div>
  );
}
