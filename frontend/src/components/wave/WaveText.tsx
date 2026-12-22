import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function makeWavePath(viewBoxWidth: number) {
  const segments = Math.max(4, Math.ceil((viewBoxWidth + 300) / 600));
  let path = "M -300 300";

  for (let segment = 0; segment < segments; segment += 1) {
    const startX = -300 + segment * 600;
    const controlY = segment % 2 === 0 ? 180 : 420;
    path += ` C ${startX + 200} ${controlY}, ${startX + 400} ${controlY}, ${startX + 600} 300`;
  }

  return path;
}



type RowProps = {
  word: string;
  repeat: number;
  duration: number;
  reverse?: boolean;
  y?: number;
};

function WaveRow({ word, repeat, duration, reverse = false, y = 0 }: RowProps) {
  const groupRef = useRef<SVGGElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const pathRef = useRef<SVGTextPathElement>(null);

  const content = Array.from({ length: repeat }, () => `${word}\u00A0`).join("");

  const txtsize = 110;

  useGSAP(
    (_ctx, contextSafe) => {
      const start = contextSafe!(() => {
        const unit = textRef.current!.getComputedTextLength() / repeat;
        gsap.fromTo(
          pathRef.current,
          { attr: { startOffset: reverse ? -unit : 0 } },
          {
            attr: { startOffset: reverse ? 0 : -unit },
            duration,
            ease: "none",
            repeat: -1,
          },
        );
      });
      document.fonts.ready.then(start);
    },
    { scope: groupRef, dependencies: [word, repeat, duration, reverse] },
  );

  return (
    <g ref={groupRef} transform={`translate(0 ${y})`}>
      <text ref={textRef} fill="#fff" fontSize={txtsize} filter="url(#grit)" className="font-jersey">
        <textPath ref={pathRef} href="#wave">
          {content}
        </textPath>
      </text>
    </g>
  );
}

interface WaveMarqueeProps {
  toptext: string;
  bottomtext: string;
  durationtop: number;
  durationbottom: number;
  counttop: number;
  countbottom: number;
}

export default function WaveMarquee({
  toptext,
  bottomtext,
  durationtop,
  durationbottom,
  counttop,
  countbottom,
}: WaveMarqueeProps) {

    const [viewportWidth, setViewportWidth] = useState(0);

    useEffect(() => {
      const updateWidth = () => setViewportWidth(window.innerWidth);
      updateWidth();
      window.addEventListener("resize", updateWidth);
      return () => window.removeEventListener("resize", updateWidth);
    }, []);

    const viewBoxWidth = Math.max(1440, viewportWidth * 1.6);
    const wavePath = makeWavePath(viewBoxWidth);
    const ys = 110;

  return (
    <section className="pointer-events-none absolute inset-x-0 top-0 w-full overflow-hidden">
      <svg
        className="block h-auto w-full"
        viewBox={`0 0 ${viewBoxWidth} 600`}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <path id="wave" d={wavePath} fill="none" />
          <filter id="grit">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" />
          </filter>
        </defs>

        <WaveRow word={toptext} repeat={counttop} reverse duration={durationtop} />
        <WaveRow word={bottomtext} repeat={countbottom} duration={durationbottom} reverse y={ys} />
      </svg>
    </section>
  );
}
