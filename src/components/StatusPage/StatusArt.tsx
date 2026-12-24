import type { JSX, ReactNode } from "react";
import type { StatusKind } from "./copy";

// One picture for every status: a folded ribbon (you, as in the logo) runs from your device to the system and on to the
// page, and stops where the trouble is. Drawn on a grid 560 wide; colours are classes in display.css, so both themes,
// forced colours and print follow the tokens.
const Y = 88;

/** A folded ribbon from x1 to x2: the half before the fold is lit, the half after it is in shade. */
function Band({ x1, x2, y = Y }: { x1: number; x2: number; y?: number }): JSX.Element {
  const m = (x1 + x2) / 2;
  return (
    <g>
      <path className="x-sa-lit" d={`M${x1} ${y - 11}L${m} ${y + 1}V${y + 23}L${x1} ${y + 11}Z`} />
      <path className="x-sa-shade" d={`M${m} ${y + 1}L${x2} ${y - 11}V${y + 11}L${m} ${y + 23}Z`} />
    </g>
  );
}

/** The part of the way that was not reached. */
function Ghost({ x1, x2 }: { x1: number; x2: number }): JSX.Element {
  const m = (x1 + x2) / 2;
  return <path className="x-sa-ghost" d={`M${x1} ${Y - 11}L${m} ${Y + 1}L${x2} ${Y - 11}V${Y + 11}L${m} ${Y + 23}L${x1} ${Y + 11}Z`} />;
}

function Device(): JSX.Element {
  return (
    <g>
      <rect className="x-sa-paper" x="24" y="44" width="116" height="80" rx="6" />
      <path className="x-sa-fold" d="M82 44h52a6 6 0 0 1 6 6v68a6 6 0 0 1-6 6H82Z" />
      <path className="x-sa-paper" d="M12 132h140l-8 10H20Z" />
      <path className="x-sa-ink" d="M38 62h28M38 74h18" />
    </g>
  );
}

function Slab({ y, bad }: { y: number; bad?: boolean }): JSX.Element {
  return (
    <g>
      <rect className="x-sa-paper" x="224" y={y} width="112" height="28" rx="4" />
      <path className="x-sa-fold" d={`M280 ${y}h52a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4h-52Z`} />
      <path className="x-sa-ink" d={`M238 ${y + 14}h24`} />
      <circle className={bad ? "x-sa-spot" : "x-sa-dot"} cx="320" cy={y + 14} r="4" />
    </g>
  );
}

function System({ off, broken }: { off?: boolean; broken?: boolean }): JSX.Element {
  if (off) return <path className="x-sa-ghost" d="M224 42h112v28H224ZM224 74h112v28H224ZM224 106h112v28H224Z" />;
  return (
    <g>
      <Slab y={42} />
      {broken ? (
        <g transform="rotate(9 280 88) translate(10 2)">
          <Slab y={74} bad />
        </g>
      ) : (
        <Slab y={74} />
      )}
      <Slab y={106} />
    </g>
  );
}

function Page({ off }: { off?: boolean }): JSX.Element {
  const sheet = "M424 32h72l24 24v88h-96Z";
  if (off) return <path className="x-sa-ghost" d={sheet} />;
  return (
    <g>
      <path className="x-sa-paper" d={sheet} />
      <path className="x-sa-fold" d="M496 32l24 24h-24Z" />
      <path className="x-sa-ink" d="M440 60h36M440 78h60M440 96h60M440 114h40" />
    </g>
  );
}

const SCENES: Record<StatusKind, () => ReactNode> = {
  offline: () => (
    <>
      <System off />
      <Ghost x1={336} x2={424} />
      <Page off />
      <Device />
      <path className="x-sa-lit" d="M140 77L158 82V104L140 99Z" />
      <path className="x-sa-spot" d="M156 76h12a6 6 0 0 1 6 6v3h11v5h-11v9h11v5h-11v3a6 6 0 0 1-6 6h-12Z" />
      <path className="x-sa-shade" d="M212 81L224 77V99L212 103Z" />
      <path className="x-sa-paper" d="M196 74h10a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6h-10Z" />
    </>
  ),
  "401": () => (
    <>
      <Ghost x1={336} x2={424} />
      <Page off />
      <Device />
      <Band x1={140} x2={224} />
      <System />
      <rect className="x-sa-card" x="286" y="92" width="74" height="52" rx="5" />
      <circle className="x-sa-spot" cx="305" cy="111" r="7" />
      <path className="x-sa-spot" d="M293 134a12 12 0 0 1 24 0Z" />
      <path className="x-sa-ink" d="M326 112h22M326 124h14" />
    </>
  ),
  "403": () => (
    <>
      <Device />
      <Band x1={140} x2={224} />
      <System />
      <Page />
      <Band x1={336} x2={424} />
      <path className="x-sa-shackle" d="M456 92V78a16 16 0 0 1 32 0v14" />
      <rect className="x-sa-card" x="444" y="90" width="56" height="44" rx="5" />
      <circle className="x-sa-spot" cx="472" cy="108" r="6" />
      <path className="x-sa-spot" d="M469 110h6l2 14h-10Z" />
    </>
  ),
  "404": () => (
    <>
      <Device />
      <Band x1={140} x2={224} />
      <System />
      <Page off />
      <Band x1={336} x2={424} />
      <path className="x-sa-lit" d="M424 77L452 85V107L424 99Z" />
      <path className="x-sa-shade" d="M452 85L474 112L458 130L452 107Z" />
      <path className="x-sa-lit" d="M474 112L468 150L452 156L458 130Z" />
    </>
  ),
  "429": () => (
    <>
      <Ghost x1={336} x2={424} />
      <Page off />
      <Device />
      <Band x1={150} x2={214} y={48} />
      <Band x1={140} x2={204} />
      <Band x1={150} x2={214} y={122} />
      <System />
      <rect className="x-sa-card" x="256" y="64" width="48" height="48" rx="24" />
      <path className="x-sa-spot" d="M270 77h7v22h-7ZM283 77h7v22h-7Z" />
    </>
  ),
  "500": () => (
    <>
      <Ghost x1={336} x2={424} />
      <Page off />
      <Device />
      <Band x1={140} x2={224} />
      <System broken />
      <path className="x-sa-hand" d="M350 66l12-12M356 78h16M344 58l4-15" />
    </>
  ),
  "503": () => (
    <>
      <Ghost x1={336} x2={424} />
      <Page off />
      <Device />
      <Band x1={140} x2={224} />
      <System />
      <path className="x-sa-leg" d="M232 86L222 152M232 86L242 152M328 86L318 152M328 86L338 152" />
      <rect className="x-sa-card" x="212" y="94" width="136" height="24" rx="3" />
      <path className="x-sa-spot" d="M222 118l14-24h16l-14 24ZM254 118l14-24h16l-14 24ZM286 118l14-24h16l-14 24ZM318 118l14-24h14v4l-12 20Z" />
    </>
  ),
  "504": () => (
    <>
      <Ghost x1={336} x2={424} />
      <Page off />
      <Device />
      <Band x1={140} x2={224} />
      <System />
      <path className="x-sa-lit" d="M336 77L368 86V108L336 99Z" />
      <circle className="x-sa-card" cx="336" cy="118" r="28" />
      <path className="x-sa-hand" d="M336 102v16l12 8" />
    </>
  ),
};

/** The way from you to the page, broken where this status breaks it. Decorative: the title and the hint say the same. */
export function StatusArt({ kind }: { kind: StatusKind }): JSX.Element {
  return (
    <svg className="x-status-art" viewBox="8 16 528 146" aria-hidden="true" focusable="false">
      <path className="x-sa-ground" d="M0 158H560" />
      {SCENES[kind]()}
    </svg>
  );
}
