/** The carton as a line drawing, with sizes or with its artwork. Traced from `cut-hero-carton-v1.webp`: 649 × 890 box. Used on How it works and the homepage slider. */
const P = { front: '106,7 642,17 650,855 102,891', side: '0,15 106,7 102,891 2,857', lip: '0,15 46,0 98,0 106,7', pinkFront: '106,471 648,629 650,855 102,891', pinkSide: '1,329 104,465 102,891 2,857' };
const NAVY = '#0A1433';

export function Drawing({ art }: { art: boolean }) {
  return (
    <svg viewBox="0 0 649 890" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible [&_.ln]:[stroke-width:1.5px] sm:[&_.ln]:[stroke-width:2px]">
      {art && <><polygon points={P.front} fill="#F3EFE8" /><polygon points={P.side} fill="#E2DCD2" /><polygon points={P.pinkFront} fill="#E9CDC6" /><polygon points={P.pinkSide} fill="#D9B9B1" /><polygon points={P.lip} fill="#CFC8BC" /></>}
      <g fill="none" stroke={NAVY} strokeLinejoin="round" strokeLinecap="round">
        <polygon className="ln" vectorEffect="non-scaling-stroke" points={P.front} />
        <polyline className="ln" vectorEffect="non-scaling-stroke" points="106,7 0,15 2,857 102,891" />
        <polyline className="ln" vectorEffect="non-scaling-stroke" points="0,15 46,0 98,0 106,7" />
        {art && <polyline vectorEffect="non-scaling-stroke" strokeWidth="1.2" points="1,329 104,465 648,629" />}
        {!art && <path vectorEffect="non-scaling-stroke" strokeWidth="1.2" d="M102 958H650M102 942v32M650 942v32M-52 15V857M-68 15h32M-68 857h32" />}
      </g>
      {!art && (
        <g fill={NAVY} fontWeight="600" textAnchor="middle" className="text-[82px] sm:text-[52px] lg:text-[42px]">
          <text x="376" y="972" dy="1.15em">108 mm</text>
          <text transform="translate(-66 436) rotate(-90)" dy="-.45em">158 mm</text>
        </g>
      )}
    </svg>
  );
}
