import type {Character} from './Figure';
import {INK, Line, Mirror, Part} from './ink';

// A 19th-century suit: coat, waistcoat, shirt and tie in any colors. `braid` trims the lapels, `bow` is a bow tie.

export type SuitColors = {coat: string; light: string; lapel: string; waistcoat: string; shirt: string; tie: string; tieLight: string; braid?: string; bow?: boolean};

const FrontBody: React.FC<{c: SuitColors}> = ({c}) => (
  <>
    {/* Shadow inside the coat, so its opening never shows the background. */}
    <path d="M-60 660 H60 V770 H-60 Z" fill={INK} />
    <Part
      id="coat"
      d="M0 338 L-70 344 C-112 350 -130 368 -134 400 C-140 500 -142 620 -154 764 C-110 786 -62 790 -24 780 C-14 740 -4 704 8 668 C16 704 28 744 38 780 C74 790 114 786 154 764 C142 620 140 500 134 400 C130 368 112 350 70 344 Z"
      fill={c.coat} light={c.light}
    >
      <Line d="M4 566 C6 600 8 632 8 668" w={5} />
      <Line d="M-118 660 L-62 668" w={5} />
      <Line d="M118 660 L70 668" w={5} />
      <Line d="M-6 594 C-34 600 -58 610 -74 624" />
      <Line d="M-8 612 C-28 618 -44 628 -54 640" w={3} />
      <Line d="M24 596 C50 600 72 608 88 620" />
    </Part>
    <Part id="waistcoat" d="M-62 338 L62 338 C58 420 34 504 4 566 C-28 504 -56 420 -62 338 Z" fill={c.waistcoat} ink={7}>
      <circle cx={4} cy={524} r={5} fill={INK} />
      <circle cx={4} cy={546} r={4} fill={INK} />
    </Part>
    <Part id="shirt" d="M-48 338 L48 338 C42 400 24 460 3 500 C-20 460 -42 400 -48 338 Z" fill={c.shirt} shade={0.4} ink={6} />
    {c.bow ? null : (
      <Part id="tie" d="M-13 418 L15 418 L25 474 L4 506 L-19 474 Z" fill={c.tie} light={c.tieLight} ink={6}>
        <Line d="M2 432 C-3 452 -3 468 2 486" w={3} />
      </Part>
    )}
    <Part id="tie_knot" d={c.bow ? 'M0 404 L-44 386 L-44 430 L0 412 L46 430 L46 386 Z' : 'M-20 394 L22 394 L14 422 L-12 422 Z'} fill={c.tie} light={c.tieLight} ink={6} />
    {/* High stand-up collar with a gap at the front, as in the photo. */}
    <Part id="collar_R" d="M-58 332 L2 332 L-2 384 L-22 408 C-38 406 -50 400 -58 392 Z" fill={c.shirt} shade={0.35} ink={6} />
    <Part id="collar_L" d="M58 332 L2 332 L4 384 L24 408 C40 406 52 400 58 392 Z" fill={c.shirt} shade={0.15} ink={6} />
    <Lapel id="lapel_R" c={c} />
    <Mirror><Lapel id="lapel_L" c={c} /></Mirror>
    <circle cx={12} cy={596} r={8} fill={c.light} stroke={INK} strokeWidth={5} />
    <circle cx={14} cy={632} r={8} fill={c.light} stroke={INK} strokeWidth={5} />
  </>
);

/** Notched lapel: the collar piece ends in a step above the lapel point. Braid runs along the edge. */
const Lapel: React.FC<{id: string; c: SuitColors}> = ({id, c}) => (
  <Part id={id} d="M-60 342 L-91 392 L-74 407 L-101 421 C-84 486 -42 540 -2 572 C-32 504 -56 424 -60 342 Z" fill={c.lapel} light={c.light} ink={7}>
    {c.braid ? <Line d="M-62 358 L-80 391 L-61 406 L-88 425 C-74 478 -42 524 -8 556" w={5} color={c.braid} /> : null}
  </Part>
);

const BackBody: React.FC<{c: SuitColors}> = ({c}) => (
  <>
    <Part
      id="coat"
      d="M0 336 L-70 344 C-112 350 -130 368 -134 400 C-140 500 -142 620 -154 764 C-100 788 -40 790 0 786 C40 790 100 788 154 764 C142 620 140 500 134 400 C130 368 112 350 70 344 Z"
      fill={c.coat} light={c.light}
    >
      <Line d="M0 392 C-3 480 3 560 0 640" />
      <Line d="M0 640 C-5 690 -5 740 -8 790" w={7} />
      <Line d="M-128 408 C-92 440 -82 520 -86 600" w={3} />
      <Line d="M128 408 C92 440 82 520 86 600" w={3} />
      <Line d="M-118 578 C-92 590 -66 592 -44 586" />
      <Line d="M118 578 C92 590 66 592 44 586" />
    </Part>
    <Part id="shirt_collar" d="M-60 330 H60 L62 372 C24 382 -24 382 -62 372 Z" fill={c.shirt} shade={0.4} ink={7} />
    <Part id="coat_collar" d="M-78 360 C-28 376 28 376 78 360 L86 390 C30 410 -30 410 -86 390 Z" fill={c.lapel} light={c.light} ink={7} />
  </>
);

const SideBody: React.FC<{c: SuitColors}> = ({c}) => (
  <>
    <Part
      id="coat"
      d="M-34 338 C-78 356 -98 398 -100 452 C-100 560 -106 664 -114 762 C-60 788 62 790 122 764 C112 660 106 560 104 460 C102 398 88 358 50 340 Z"
      fill={c.coat} light={c.light}
    >
      <Line d="M-70 566 C-74 630 -78 700 -80 776" />
      <Line d="M-58 664 L-12 670" w={5} />
      <Line d="M98 560 C82 574 64 580 48 578" />
    </Part>
    <Part id="shirt" d="M-70 340 L-20 340 C-40 392 -64 444 -92 478 C-96 430 -92 380 -70 340 Z" fill={c.shirt} shade={0.4} ink={6} />
    <Part id="tie" d="M-90 396 L-68 400 C-74 430 -82 456 -97 478 C-102 448 -100 420 -90 396 Z" fill={c.tie} light={c.tieLight} ink={6} />
    <Part id="collar" d="M-84 330 L44 330 L40 362 C4 384 -40 396 -78 398 C-84 378 -86 352 -84 330 Z" fill={c.shirt} shade={0.35} ink={7} />
    <Part id="lapel" d="M40 356 C10 380 -16 388 -32 390 L-16 410 L-34 420 C-44 486 -70 536 -100 572 C-98 536 -97 506 -93 478 C-72 446 -62 420 -54 396 C-20 390 14 376 40 356 Z" fill={c.lapel} light={c.light} ink={7}>
      {c.braid ? <Line d="M-36 396 L-28 410 L-46 420 C-54 480 -74 520 -94 548" w={5} color={c.braid} /> : null}
    </Part>
  </>
);

/** Coat, waistcoat, shirt and tie in any colors. */
export const suit = (c: SuitColors): Character['Body'] => ({view}) => (view === 'front' ? <FrontBody c={c} /> : view === 'side' ? <SideBody c={c} /> : <BackBody c={c} />);
