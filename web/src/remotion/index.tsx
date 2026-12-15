import { loadFont as loadAnton } from '@remotion/google-fonts/Anton';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadPoppins } from '@remotion/google-fonts/Poppins';
import { loadFont as loadBungee } from '@remotion/google-fonts/Bungee';
import { loadFont as loadPlayfair } from '@remotion/google-fonts/PlayfairDisplay';
import { Audio } from '@remotion/media';
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import {
  AbsoluteFill,
  Composition,
  Img,
  Sequence,
  interpolate,
  random,
  registerRoot,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const FPS = 30;
const { fontFamily: ANTON } = loadAnton('normal', { weights: ['400'], subsets: ['latin'] });
const { fontFamily: POPPINS } = loadPoppins('normal', { weights: ['600', '800'], subsets: ['latin'] });
const { fontFamily: BUNGEE } = loadBungee('normal', { weights: ['400'], subsets: ['latin'] });
const { fontFamily: PLAYFAIR } = loadPlayfair('italic', { weights: ['800'], subsets: ['latin'] });
const { fontFamily: MONO } = loadMono('normal', { weights: ['500', '700'], subsets: ['latin'] });

const LIME = '#c6ff3d';
const PINK = '#ff3d81';
const CYAN = '#3de8ff';
const YELLOW = '#ffd83d';
const INK = '#07070f';
const ACCENTS = [PINK, CYAN, LIME, YELLOW, CYAN, LIME, PINK];

/* har reel ka apna look: sirf rang nahi; peeche ka design, card, headline, caption aur cut bhi alag */
type Look = {
  ink: string; fg: string; sub: string; track: string; glow: string; accents: string[];
  pattern: 'grid' | 'dots' | 'rays' | 'paper' | 'blobs' | 'scan' | 'rain' | 'rules';
  font: string; weight: number; scale: number; case: 'uppercase' | 'none'; hi: string;
  head: 'pop' | 'slide' | 'rise' | 'type'; cap: 'box' | 'under' | 'pill' | 'bar'; capFont: string;
  card: { bg: string; bw: number; bc: string; radius: number; shadow: 'glow' | 'hard' | 'soft' | 'none' };
  hs: (accent: string) => string; // headline textShadow
  step: number; moves: number[]; decor: 'none' | 'brackets' | 'scanlines' | 'grain';
};
const DARK = { fg: '#fff', sub: '#9aa3c7', track: '#ffffff1f' };
const LIGHT = { fg: '#14111f', sub: '#4d4a63', track: '#14111f26' };
const STYLES: Record<string, Look> = {
  neon: { ...DARK, ink: INK, glow: '#5b2bff', accents: ACCENTS, pattern: 'grid', font: ANTON, weight: 400, scale: 1, case: 'uppercase', hi: YELLOW, head: 'pop', cap: 'box', capFont: POPPINS, card: { bg: '#111220ee', bw: 3, bc: '#ffffff22', radius: 34, shadow: 'glow' }, hs: (a) => `6px 7px 0 #000, 0 0 40px ${a}66`, step: 1, moves: [0, 1, 2, 3, 4], decor: 'none' },
  sunset: { ...DARK, ink: '#16070a', glow: '#ff2d55', accents: ['#ff8a3d', '#ffd166', '#ff5d8f'], pattern: 'dots', font: ANTON, weight: 400, scale: 1, case: 'uppercase', hi: '#ff9f45', head: 'rise', cap: 'under', capFont: POPPINS, card: { bg: '#1d0c10f2', bw: 0, bc: 'transparent', radius: 56, shadow: 'soft' }, hs: (a) => `0 8px 0 #0008, 0 0 50px ${a}55`, step: 1, moves: [0, 2, 4], decor: 'grain' },
  ocean: { ...DARK, ink: '#03101c', glow: '#0066ff', accents: ['#3de8ff', '#6bffb8', '#9db8ff'], pattern: 'rays', font: POPPINS, weight: 800, scale: 0.76, case: 'uppercase', hi: '#3de8ff', head: 'slide', cap: 'pill', capFont: POPPINS, card: { bg: '#0b2236cc', bw: 2, bc: '#9fe9ff55', radius: 70, shadow: 'soft' }, hs: () => '0 6px 24px #000a', step: 1, moves: [0, 1, 2], decor: 'none' },
  matrix: { ...DARK, ink: '#040a06', glow: '#0a7a3b', accents: ['#39ff88', '#c6ff3d', '#e8fff0'], pattern: 'rain', font: MONO, weight: 700, scale: 0.66, case: 'uppercase', hi: '#39ff88', head: 'type', cap: 'bar', capFont: MONO, card: { bg: '#030c06f5', bw: 2, bc: '#39ff8888', radius: 6, shadow: 'none' }, hs: (a) => `0 0 24px ${a}99`, step: 1, moves: [0, 1], decor: 'scanlines' },
  brutal: { ...LIGHT, ink: '#f4efe3', glow: '#ff3d2e', accents: ['#ff3d2e', '#2a5bff', '#ff9f1c', '#00a878'], pattern: 'paper', font: ANTON, weight: 400, scale: 1.05, case: 'uppercase', hi: '#ff9f1c', head: 'pop', cap: 'box', capFont: POPPINS, card: { bg: '#14111f', bw: 8, bc: '#14111f', radius: 10, shadow: 'hard' }, hs: (a) => `5px 5px 0 ${a}`, step: 2, moves: [1, 2, 4], decor: 'none' },
  hud: { ...DARK, ink: '#02070d', glow: '#00a6c8', accents: ['#00e5ff', '#ffb000', '#ff4d4d'], pattern: 'scan', font: MONO, weight: 700, scale: 0.7, case: 'uppercase', hi: '#ffb000', head: 'type', cap: 'bar', capFont: MONO, card: { bg: '#03121cf2', bw: 2, bc: 'accent', radius: 4, shadow: 'none' }, hs: (a) => `0 0 22px ${a}aa`, step: 1, moves: [0, 1], decor: 'brackets' },
  sticker: { ...LIGHT, ink: '#ffe3f0', glow: '#ffffff', accents: ['#ff4f9a', '#5b4bff', '#00b8a9', '#ff9f1c'], pattern: 'blobs', font: BUNGEE, weight: 400, scale: 0.8, case: 'uppercase', hi: '#ffe14d', head: 'rise', cap: 'pill', capFont: POPPINS, card: { bg: '#1a1030', bw: 10, bc: '#ffffff', radius: 44, shadow: 'soft' }, hs: (a) => `4px 4px 0 #fff, 8px 8px 0 ${a}`, step: 2, moves: [0, 3, 4], decor: 'none' },
  editorial: { ...DARK, fg: '#f5f1e8', sub: '#a9a395', ink: '#0d0d0d', glow: '#ff4b2b', accents: ['#ff4b2b', '#f5f1e8', '#ffb199'], pattern: 'rules', font: PLAYFAIR, weight: 800, scale: 0.9, case: 'none', hi: '#ff4b2b', head: 'rise', cap: 'under', capFont: PLAYFAIR, card: { bg: '#0d0d0df5', bw: 2, bc: '#f5f1e8', radius: 0, shadow: 'none' }, hs: () => '0 4px 0 #000', step: 1, moves: [0, 2], decor: 'grain' },
};
const LookContext = createContext<{ look: Look; accent: string }>({ look: STYLES.neon, accent: PINK });

type Word = { text: string; start: number; end: number };
export type Cut = { image: string; w: number; h: number; kind?: string; at: number; note?: string };
export type Scene = {
  image?: string;
  asset?: string;
  w?: number;
  h?: number;
  kind?: string;
  visual: 'shot' | 'hook' | 'repo' | 'stars' | 'chat' | 'flow' | 'terminal' | 'stat' | 'verdict' | 'command' | 'gain' | 'comment' | 'cta';
  word?: string;
  stars?: number;
  step?: number;
  steps?: number;
  alert?: string;
  battery?: boolean;
  ask?: string;
  reply?: string;
  log?: string;
  meter?: string;
  nodes?: string[][];
  hint?: string;
  headline: string;
  start: number;
  end: number;
  before?: string[];
  after?: string[];
  number?: number;
  suffix?: string;
  note?: string;
  good?: string[];
  bad?: string[];
  cmd?: string;
  broll?: Cut[];
};
export type ReelProps = {
  style?: keyof typeof STYLES;
  tool: string;
  link: string;
  duration: number;
  shot: string | null;
  readme: string | null;
  music: boolean;
  scenes: Scene[];
  lines: Word[][];
};

const usePop = (delay = 0, damping = 11) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness: 170, mass: 0.7 } });
};

const Sfx = ({ name, at = 0, volume = 0.6 }: { name: string; at?: number; volume?: number }) => (
  <Sequence from={at} layout="none">
    <Audio src={staticFile(`sfx/${name}.ogg`)} volume={volume} />
  </Sequence>
);

/* ---------- background ---------- */
const Background = ({ accent }: { accent: string }) => {
  const frame = useCurrentFrame();
  const { look } = useContext(LookContext);
  const flat = look.pattern === 'paper' || look.pattern === 'blobs';
  const A = look.accents;
  return (
    <AbsoluteFill style={{ background: look.pattern === 'blobs' ? 'linear-gradient(160deg, #ffe3f0, #e2e6ff)' : look.ink, overflow: 'hidden' }}>
      {!flat ? (
        <div style={{ position: 'absolute', inset: -200, background: `radial-gradient(circle at ${50 + 28 * Math.sin(frame / 40)}% ${30 + 14 * Math.cos(frame / 55)}%, ${accent}55, transparent 42%), radial-gradient(circle at ${50 - 32 * Math.sin(frame / 50)}% 78%, ${look.glow}55, transparent 45%)` }} />
      ) : null}
      {look.pattern === 'grid' ? (
        <div style={{ position: 'absolute', left: -540, right: -540, bottom: -200, height: 1100, backgroundImage: 'linear-gradient(#ffffff22 2px, transparent 2px), linear-gradient(90deg, #ffffff22 2px, transparent 2px)', backgroundSize: '110px 110px', backgroundPositionY: (frame * 4) % 110, transform: 'perspective(700px) rotateX(62deg)', maskImage: 'linear-gradient(transparent, #000 60%)' }} />
      ) : null}
      {look.pattern === 'dots' ? (
        <div style={{ position: 'absolute', inset: -80, backgroundImage: 'radial-gradient(#ffffff26 4px, transparent 5px)', backgroundSize: '64px 64px', transform: `translate(${frame % 64}px, ${frame % 64}px)` }} />
      ) : null}
      {look.pattern === 'rays' ? (
        <div style={{ position: 'absolute', left: -960, top: -540, width: 3000, height: 3000, background: 'repeating-conic-gradient(#ffffff0d 0deg 8deg, transparent 8deg 20deg)', transform: `rotate(${frame / 5}deg)` }} />
      ) : null}
      {look.pattern === 'paper' ? (
        <>
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(#14111f1c 3px, transparent 4px)', backgroundSize: '34px 34px' }} />
          <div style={{ position: 'absolute', width: 640, height: 640, borderRadius: 640, background: A[0], border: '8px solid #14111f', right: -330, top: -300 + 30 * Math.sin(frame / 30) }} />
          <div style={{ position: 'absolute', width: 420, height: 420, background: A[1], border: '8px solid #14111f', left: -190, top: 1620 + 20 * Math.cos(frame / 26), transform: `rotate(${20 + frame / 3}deg)` }} />
          <div style={{ position: 'absolute', width: 420, height: 360, background: A[2], right: -90 + 25 * Math.sin(frame / 35), top: 1640, clipPath: 'polygon(50% 0, 100% 100%, 0 100%)' }} />
        </>
      ) : null}
      {look.pattern === 'blobs' ? (
        <>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: 'absolute', width: 700, height: 700, borderRadius: 700, background: A[i], opacity: 0.45, filter: 'blur(40px)', left: 140 * i - 200 + 120 * Math.sin(frame / (40 + i * 9) + i), top: 300 + 520 * i + 90 * Math.cos(frame / (46 + i * 7)) }} />
          ))}
        </>
      ) : null}
      {look.pattern === 'scan' ? (
        <>
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(#00e5ff14 2px, transparent 2px), linear-gradient(90deg, #00e5ff14 2px, transparent 2px)', backgroundSize: '90px 90px' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: (frame * 9) % 2100 - 100, height: 170, background: 'linear-gradient(transparent, #00e5ff22, transparent)' }} />
        </>
      ) : null}
      {look.pattern === 'rain' ? (
        <>
          {new Array(18).fill(0).map((_, i) => (
            <div key={i} style={{ position: 'absolute', left: 20 + i * 60, top: ((frame * (4 + random(`r${i}`) * 6) + random(`rr${i}`) * 2400) % 2600) - 700, width: 40, fontFamily: MONO, fontSize: 38, lineHeight: 1.15, color: '#39ff88', opacity: 0.1 + random(`ro${i}`) * 0.22, textAlign: 'center', whiteSpace: 'pre', maskImage: 'linear-gradient(transparent, #000 40%)' }}>
              {new Array(20).fill(0).map((__, j) => ((i * 7 + j * 3 + Math.floor(frame / 5)) % 2 ? '1' : '0')).join('\n')}
            </div>
          ))}
        </>
      ) : null}
      {look.pattern === 'rules' ? (
        <>
          {[0.1, 0.3, 0.5, 0.7, 0.9].map((x) => (
            <div key={x} style={{ position: 'absolute', left: x * 1080, top: 0, bottom: 0, width: 2, background: '#f5f1e81a' }} />
          ))}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 1360 + 8 * Math.sin(frame / 30), height: 2, background: '#ff4b2b' }} />
        </>
      ) : null}
      {!flat ? new Array(36).fill(0).map((_, i) => {
        const speed = 2 + random(`s${i}`) * 5;
        const size = 4 + random(`z${i}`) * 10;
        return <div key={i} style={{ position: 'absolute', left: random(`x${i}`) * 1080, top: 1920 - ((random(`y${i}`) * 2000 + frame * speed) % 2000), width: size, height: size, borderRadius: size, background: i % 3 === 0 ? accent : look.fg, opacity: 0.15 + random(`o${i}`) * 0.4 }} />;
      }) : null}
    </AbsoluteFill>
  );
};

/* ---------- headline: har shabd uchhal kar aata hai ---------- */
const Headline = ({ text, accent, size = 120, top = 230 }: { text: string; accent: string; size?: number; top?: number }) => {
  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { look, accent: tone } = useContext(LookContext);
  const frame = Math.floor(rawFrame / look.step) * look.step;
  if (look !== STYLES.neon) accent = tone;
  const words = text.split(' ');
  const typed = Math.floor(Math.max(0, frame - 2) * 1.4);
  let used = 0;
  return (
    <div style={{ position: 'absolute', top, left: 50, right: 50, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 26, fontFamily: look.font, fontWeight: look.weight, fontStyle: look.font === PLAYFAIR ? 'italic' : 'normal', fontSize: size * look.scale, lineHeight: 1.16, textTransform: look.case }}>
      {words.map((w, i) => {
        const p = spring({ frame: frame - i * 3, fps, config: { damping: 10, stiffness: 190, mass: 0.6 } });
        const hot = i === words.length - 1;
        const start = used;
        used += w.length + 1;
        const shown = look.head === 'type' ? w.slice(0, Math.max(0, typed - start)) : w;
        const move =
          look.head === 'pop' ? `scale(${interpolate(p, [0, 1], [2.4, 1])}) rotate(${(1 - p) * (i % 2 ? 9 : -9)}deg)` :
          look.head === 'slide' ? `translateX(${(1 - p) * (i % 2 ? 420 : -420)}px)` :
          look.head === 'rise' ? `translateY(${(1 - p) * 130}px) scale(${interpolate(p, [0, 1], [0.85, 1])})` : 'none';
        return (
          <span key={i} style={{ display: 'inline-block', minWidth: look.head === 'type' ? 0 : undefined, transform: move, opacity: look.head === 'type' ? 1 : Math.min(1, p * 1.6), color: hot ? accent : look.fg, textShadow: look.hs(accent) }}>
            {shown}
            {look.head === 'type' && hot && typed < used + 6 ? <span style={{ opacity: rawFrame % 10 < 5 ? 1 : 0 }}>█</span> : null}
          </span>
        );
      })}
    </div>
  );
};

const Card = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => {
  const { look, accent } = useContext(LookContext);
  const c = look.card;
  const shadow = c.shadow === 'hard' ? `16px 16px 0 ${accent}` : c.shadow === 'soft' ? '0 30px 80px #0009' : c.shadow === 'glow' ? '0 40px 100px #000c' : 'none';
  return (
    <div style={{ position: 'absolute', color: '#fff', background: c.bg, border: `${c.bw}px solid ${c.bc === 'accent' ? accent : c.bc}`, borderRadius: c.radius, boxShadow: shadow, overflow: 'hidden', ...style }}>
      {children}
    </div>
  );
};

/* ---------- scenes ---------- */
const Hook = ({ s, tool }: { s: Scene; tool: string }) => {
  const frame = useCurrentFrame();
  const { look } = useContext(LookContext);
  const level = interpolate(frame, [6, 48], [100, 4], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const low = level < 35;
  const p = usePop(4);
  return (
    <>
      <Sfx name="impact" volume={0.9} />
      <Sfx name="riser" at={8} volume={0.35} />
      <Sfx name="glitch" at={44} volume={0.7} />
      <Headline text={s.headline} accent={PINK} size={158} top={250} />
      {s.battery ? (
      <>
      <div style={{ position: 'absolute', top: 760, left: 140, width: 740, height: 300, border: `14px solid ${look.fg}`, borderRadius: 50, padding: 18, transform: `scale(${p}) rotate(${low ? Math.sin(frame * 2) * 3 : 0}deg)` }}>
        <div style={{ width: `${level}%`, height: '100%', borderRadius: 24, background: low ? '#ff3b3b' : LIME }} />
        <div style={{ position: 'absolute', right: -58, top: 80, width: 40, height: 110, borderRadius: 14, background: look.fg }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ANTON, fontSize: 130, color: '#fff', textShadow: '0 0 20px #000, 4px 4px 0 #000' }}>
          {Math.round(level)}%
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1130, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 46, color: low ? '#ff6b6b' : look.sub, opacity: low && frame % 14 < 7 ? 0.35 : 1 }}>
        {low ? `⚠ ${s.alert ?? ''}` : `${tool} ...`}
      </div>
      </>
      ) : (
        <div style={{ position: 'absolute', top: 820, left: 100, right: 100, padding: '70px 40px', borderRadius: 50, border: `10px solid ${PINK}`, background: '#3a1526', textAlign: 'center', color: '#fff', fontFamily: ANTON, fontSize: 90, lineHeight: 1.3, transform: `scale(${p}) rotate(${Math.sin(frame / 3) * 2}deg)`, boxShadow: `0 0 90px ${PINK}88` }}>
          ⚠ {s.alert}
        </div>
      )}
    </>
  );
};

const Repo = ({ s, link, shot, readme, frames }: { s: Scene; link: string; shot: string | null; readme: string | null; frames: number }) => {
  const frame = useCurrentFrame();
  const p = usePop(6, 14);
  const half = Math.floor(frames / 2);
  const image = readme && frame >= half ? readme : (shot ?? readme);
  return (
    <>
      <Sfx name="whoosh" />
      <Sfx name="pop" at={8} />
      <Headline text={s.headline} accent={CYAN} />
      <div style={{ position: 'absolute', inset: 0, perspective: 1600 }}>
        <Card style={{ top: 590, left: 90, width: 900, height: 760, transform: `translateY(${(1 - p) * 900}px) rotateY(${interpolate(frame, [0, frames], [-22, 14])}deg) rotateX(${interpolate(p, [0, 1], [35, 6])}deg) scale(${interpolate(frame, [0, frames], [0.94, 1.05])})` }}>
          <div style={{ height: 76, background: '#1c1e33', display: 'flex', alignItems: 'center', gap: 16, padding: '0 28px', fontFamily: MONO, fontSize: 30, color: '#aab4d0' }}>
            {[PINK, YELLOW, LIME].map((c) => (
              <span key={c} style={{ width: 22, height: 22, borderRadius: 22, background: c }} />
            ))}
            <span style={{ marginLeft: 12 }}>{link.replace('https://', '')}</span>
          </div>
          <div style={{ overflow: 'hidden', height: 760 - 76 }}>
            {image ? <Img src={staticFile(image)} style={{ width: '100%', transform: `translateY(${image === readme ? interpolate(frame, [half, frames], [0, -40], { extrapolateLeft: 'clamp' }) : interpolate(frame, [0, frames], [0, -220])}px)` }} /> : null}
          </div>
          <AbsoluteFill style={{ background: '#fff', opacity: interpolate(frame, [half, half + 5], [0.15, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * (frame >= half ? 1 : 0) }} />
        </Card>
      </div>
    </>
  );
};

const Terminal = ({ s, tool }: { s: Scene; tool: string }) => {
  const frame = useCurrentFrame();
  const before = s.before ?? [];
  const after = s.after ?? [];
  const cut = 62;
  const done = frame >= cut;
  const p = usePop(cut);
  return (
    <>
      <Sfx name="whoosh" />
      {before.map((_, i) => (
        <Sfx key={i} name="tick" at={10 + i * 5} volume={0.35} />
      ))}
      <Sfx name="whoosh" at={cut - 4} />
      <Sfx name="impact" at={cut + 2} volume={0.5} />
      <Headline text={s.headline} accent={LIME} size={108} />
      <Card style={{ top: 610, left: 60, right: 60, height: 720, padding: 40, fontFamily: MONO, fontSize: 32, lineHeight: 1.75, borderColor: done ? LIME : '#ffffff22' }}>
        <div style={{ color: done ? LIME : PINK, fontWeight: 700, fontSize: 40 }}>{done ? `${tool} ke saath` : `Bina ${tool}`}</div>
        {done ? (
          <div style={{ transform: `scale(${p})`, transformOrigin: 'left top', color: '#eafff0', fontSize: 44, lineHeight: 2 }}>
            {after.map((l) => (
              <div key={l}>
                <span style={{ color: /fail|error/i.test(l) ? '#ff5a5a' : LIME }}>{/fail|error/i.test(l) ? '✗' : '✓'}</span> {l}
              </div>
            ))}
          </div>
        ) : (
          before.map((l, i) => (
            <div key={i} style={{ color: '#8b93b8', opacity: frame > 10 + i * 5 ? 1 : 0, whiteSpace: 'nowrap' }}>
              {l}
            </div>
          ))
        )}
        <div style={{ position: 'absolute', bottom: 24, right: 34, fontSize: 30, color: '#9aa3c7' }}>sirf example</div>
      </Card>
    </>
  );
};

const Stat = ({ s }: { s: Scene }) => {
  const frame = useCurrentFrame();
  const { look } = useContext(LookContext);
  const value = Math.round(interpolate(frame, [6, 36], [0, s.number ?? 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const p = usePop(36, 8);
  const R = 340;
  const len = 2 * Math.PI * R;
  return (
    <>
      <Sfx name="riser" volume={0.5} />
      <Sfx name="impact" at={36} volume={0.9} />
      <Sfx name="ding" at={38} volume={0.5} />
      <Headline text={s.headline} accent={YELLOW} />
      <svg width={1080} height={1080} style={{ position: 'absolute', top: 420 }}>
        <circle cx={540} cy={540} r={R} fill="none" stroke={look.track} strokeWidth={46} />
        <circle cx={540} cy={540} r={R} fill="none" stroke={YELLOW} strokeWidth={46} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - value / 100)} transform="rotate(-90 540 540)" />
      </svg>
      <div style={{ position: 'absolute', top: 780, width: '100%', textAlign: 'center', fontFamily: ANTON, fontSize: 260, lineHeight: 1.2, color: look.fg, textShadow: `10px 12px 0 #000`, transform: `scale(${1 + Math.max(0, p - 0.2) * 0.12})` }}>
        {value}
        {s.suffix}
      </div>
      <div style={{ position: 'absolute', top: 1330, width: '100%', textAlign: 'center', fontFamily: POPPINS, fontWeight: 600, fontSize: 40, color: look.sub }}>{s.note}</div>
    </>
  );
};

const Row = ({ text, ok, delay }: { text: string; ok: boolean; delay: number }) => {
  const p = usePop(delay);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 20, padding: '22px 34px', borderRadius: 26, background: ok ? '#123322' : '#3a1526', border: `4px solid ${ok ? LIME : PINK}`, transform: `translateX(${(1 - p) * (ok ? -1100 : 1100)}px)`, fontFamily: POPPINS, fontWeight: 800, fontSize: 40, color: '#fff' }}>
      <span style={{ fontSize: 56, color: ok ? LIME : PINK }}>{ok ? '✓' : '!'}</span>
      {text}
    </div>
  );
};

const Verdict = ({ s }: { s: Scene }) => {
  const rows = [...(s.good ?? []).map((t) => ({ t, ok: true })), ...(s.bad ?? []).map((t) => ({ t, ok: false }))];
  return (
    <>
      {rows.map((_, i) => (
        <Sfx key={i} name="pop" at={10 + i * 18} volume={0.7} />
      ))}
      <Headline text={s.headline} accent={CYAN} />
      <div style={{ position: 'absolute', top: 400, left: 70, right: 70 }}>
        {rows.map((r, i) => (
          <Row key={r.t} text={r.t} ok={r.ok} delay={10 + i * 18} />
        ))}
      </div>
    </>
  );
};

const Command = ({ s }: { s: Scene }) => {
  const frame = useCurrentFrame();
  const { look } = useContext(LookContext);
  const cmd = s.cmd ?? '';
  const chars = Math.floor(interpolate(frame, [4, 4 + cmd.length * 0.8], [0, cmd.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const p = usePop(2);
  const done = Math.round(5 + cmd.length * 0.8);
  const q = usePop(done + 4);
  return (
    <>
      <Sfx name="whoosh" />
      <Sfx name="pop" at={done + 4} volume={0.7} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Sfx key={i} name="click" at={5 + i * 3} volume={0.4} />
      ))}
      <Sfx name="ding" at={Math.round(5 + cmd.length * 0.8)} volume={0.5} />
      <Headline text={s.headline} accent={LIME} />
      {s.step ? (
        <div style={{ position: 'absolute', top: 500, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: ANTON, fontSize: 70 }}>
          {Array.from({ length: s.steps ?? 2 }, (_, i) => i + 1).map((n) => (
            <div key={n} style={{ display: 'flex', alignItems: 'center' }}>
              {n > 1 ? <div style={{ width: (s.steps ?? 2) > 2 ? 90 : 220, height: 14, background: s.step! >= n ? LIME : look.track }} /> : null}
              <div style={{ width: 140, height: 140, borderRadius: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.step! >= n ? LIME : look.track, color: s.step! >= n ? INK : look.sub, boxShadow: s.step === n ? `0 0 70px ${LIME}` : 'none' }}>
                {s.step! > n ? '✓' : n}
              </div>
            </div>
          ))}
        </div>
      ) : null}
      <Card style={{ top: 760, left: 60, right: 60, padding: '70px 50px', fontFamily: MONO, fontWeight: 700, fontSize: 48, color: LIME, transform: `scale(${p})`, borderColor: LIME }}>
        &gt; {cmd.slice(0, chars)}
        <span style={{ opacity: frame % 16 < 8 ? 1 : 0 }}>█</span>
      </Card>
      {s.hint ? (
        <div style={{ position: 'absolute', top: 1110, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${q})` }}>
          <span style={{ padding: '24px 46px', borderRadius: 70, background: '#5b2bff', fontFamily: POPPINS, fontWeight: 800, fontSize: 46, boxShadow: '0 20px 60px #0009' }}>{s.hint}</span>
        </div>
      ) : null}
    </>
  );
};

/* ---------- research ki asli tasveer ---------- */
const Shot = ({ s, frames }: { s: Scene; frames: number }) => {
  const frame = useCurrentFrame();
  const { accent } = useContext(LookContext);
  const p = usePop(4, 14);
  const q = usePop(16);
  const width = 960;
  const full = (width * (s.h ?? 1)) / (s.w ?? 1);
  const height = Math.min(820, full);
  const fixed = s.kind === 'repo' || s.kind === 'site'; // upar ka hissa hi kaam ka hai
  const scroll = fixed ? 0 : interpolate(frame, [18, Math.max(30, frames - 6)], [0, height - full], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const zoom = full > height && !fixed ? 1 : interpolate(frame, [0, frames], [1, 1.07]);
  const reveal = s.kind === 'code' ? interpolate(frame, [8, 34], [100, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  const top = 850 - height / 2;
  return (
    <>
      <Sfx name="whoosh" />
      <Sfx name="pop" at={16} volume={0.7} />
      {s.kind === 'code' ? [0, 1, 2, 3, 4, 5].map((i) => <Sfx key={i} name="click" at={9 + i * 4} volume={0.4} />) : null}
      <Headline text={s.headline} accent={CYAN} size={104} />
      <Card style={{ top, left: 60, width, height, borderColor: accent, borderRadius: 30, transform: `scale(${p * zoom}) rotate(${(1 - p) * 6}deg)`, boxShadow: `0 40px 120px #000c, 0 0 70px ${accent}55` }}>
        {s.image ? <Img src={staticFile(s.image)} style={{ width: '100%', display: 'block', transform: `translateY(${scroll}px)`, clipPath: `inset(0 ${reveal}% 0 0)` }} /> : null}
      </Card>
      {s.note ? (
        <div style={{ position: 'absolute', top: Math.min(1280, top + height + 50), width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${q})` }}>
          <span style={{ maxWidth: 940, textAlign: 'center', padding: '20px 44px', borderRadius: 60, background: accent, color: INK, fontFamily: POPPINS, fontWeight: 800, fontSize: 44 }}>{s.note}</span>
        </div>
      ) : null}
    </>
  );
};

/* ---------- B-roll: asli research tasveer, scene ke upar quick cut (har cut ka 'at' scene ke andar sec me) ---------- */
const BrollCut = ({ c, frames }: { c: Cut; frames: number }) => {
  const frame = useCurrentFrame();
  const { accent } = useContext(LookContext);
  const p = usePop(0, 15);
  const q = usePop(8);
  const width = 960;
  const full = (width * c.h) / c.w;
  const height = Math.min(860, full);
  const fixed = c.kind === 'repo' || c.kind === 'site';
  const scroll = fixed ? 0 : interpolate(frame, [8, Math.max(20, frames - 4)], [0, height - full], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const zoom = full > height && !fixed ? 1 : interpolate(frame, [0, frames], [1, 1.06]);
  const top = 360 + (880 - height) / 2;
  return (
    <>
      <Sfx name="whoosh" volume={0.35} />
      <AbsoluteFill style={{ top: 340, height: 1040, bottom: 'auto', background: '#0a0612f0', opacity: Math.min(1, p * 2) }} />
      <Card style={{ top, left: 60, width, height, borderColor: accent, borderRadius: 30, transform: `scale(${p * zoom}) rotate(${(1 - p) * -4}deg)`, boxShadow: `0 30px 90px #000c, 0 0 60px ${accent}55` }}>
        <Img src={staticFile(c.image)} style={{ width: '100%', display: 'block', transform: `translateY(${scroll}px)` }} />
      </Card>
      {c.note ? (
        <div style={{ position: 'absolute', top: Math.min(1290, top + height + 24), width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${q})` }}>
          <span style={{ maxWidth: 940, textAlign: 'center', padding: '14px 36px', borderRadius: 50, background: accent, color: INK, fontFamily: POPPINS, fontWeight: 800, fontSize: 38 }}>{c.note}</span>
        </div>
      ) : null}
    </>
  );
};

const Broll = ({ cuts, frames }: { cuts: Cut[]; frames: number }) => (
  <>
    {cuts.map((c, i) => {
      const from = Math.round(c.at * FPS);
      const to = i + 1 < cuts.length ? Math.round(cuts[i + 1].at * FPS) : frames;
      return (
        <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
          <BrollCut c={c} frames={Math.max(1, to - from)} />
        </Sequence>
      );
    })}
  </>
);

/* ---------- chhote icons ---------- */
const Icon = ({ name, size, color }: { name: 'star' | 'heart' | 'save' | 'follow' | 'comment'; size: number; color: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    {name === 'star' ? <path d="M12 1.8l3.1 6.4 7 1-5.1 4.9 1.2 7-6.2-3.3-6.2 3.3 1.2-7L1.9 9.2l7-1z" /> : null}
    {name === 'heart' ? <path d="M12 21C5.5 16.3 2 12.8 2 8.6 2 5.6 4.3 3.4 7.2 3.4c2 0 3.8 1.1 4.8 2.9 1-1.8 2.8-2.9 4.8-2.9 2.9 0 5.2 2.2 5.2 5.2 0 4.2-3.5 7.7-10 12.4z" /> : null}
    {name === 'save' ? <path d="M5 2h14v20l-7-5-7 5z" /> : null}
    {name === 'follow' ? <path d="M9 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm-8 10c0-4.4 3.6-8 8-8s8 3.6 8 8zM18 7h2v3h3v2h-3v3h-2v-3h-3v-2h3z" /> : null}
    {name === 'comment' ? <path d="M3 3h18v14H10l-6 5v-5H3z" /> : null}
  </svg>
);

/* ---------- stars: tool kya hai + GitHub stars ---------- */
const Stars = ({ s, tool }: { s: Scene; tool: string }) => {
  const frame = useCurrentFrame();
  const { look } = useContext(LookContext);
  const total = s.stars ?? 0;
  const value = Math.round(interpolate(frame, [20, 75], [0, total], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const p = usePop(4);
  return (
    <>
      <Sfx name="whoosh" />
      <Sfx name="riser" at={20} volume={0.4} />
      <Sfx name="ding" at={76} volume={0.7} />
      <Headline text={s.headline} accent={CYAN} />
      <div style={{ position: 'absolute', top: 540, left: 340, width: 400, height: 400, borderRadius: 96, background: `linear-gradient(140deg, ${CYAN}, #5b2bff)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ANTON, fontSize: Math.min(170, 640 / Math.max(1, tool.length)), transform: `scale(${p}) rotate(${(1 - p) * -30}deg)`, boxShadow: `0 40px 120px ${CYAN}66` }}>
        {tool}
      </div>
      {new Array(14).fill(0).map((_, i) => {
        const t = interpolate(frame, [20 + i * 4, 60 + i * 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={i} style={{ position: 'absolute', left: 80 + random(`sx${i}`) * 880, top: 1300 - t * (500 + random(`sy${i}`) * 600), opacity: Math.sin(t * Math.PI), transform: `rotate(${frame * 3 + i * 40}deg)` }}>
            <Icon name="star" size={34 + random(`ss${i}`) * 40} color={YELLOW} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', top: 1030, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, fontFamily: ANTON, fontSize: 170 }}>
        <Icon name="star" size={140} color={YELLOW} />
        {value.toLocaleString('en-IN')}
      </div>
      <div style={{ position: 'absolute', top: 1270, width: '100%', textAlign: 'center', fontFamily: POPPINS, fontWeight: 800, fontSize: 48, color: look.sub }}>GitHub stars</div>
    </>
  );
};

/* ---------- chat: problem kahani ki tarah ---------- */
const Bubble = ({ delay, mine, children }: { delay: number; mine?: boolean; children: ReactNode }) => {
  const p = usePop(delay);
  return (
    <div style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: 780, padding: '30px 40px', color: '#fff', borderRadius: 40, background: mine ? '#5b2bff' : '#1b1d30', border: '3px solid #ffffff22', fontFamily: POPPINS, fontWeight: 600, fontSize: 46, transform: `scale(${p})`, transformOrigin: mine ? 'right bottom' : 'left bottom', opacity: Math.min(1, p * 2) }}>
      {children}
    </div>
  );
};

const Chat = ({ s }: { s: Scene }) => {
  const frame = useCurrentFrame();
  const { look } = useContext(LookContext);
  const tokens = Math.round(interpolate(frame, [45, 120], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  return (
    <>
      <Sfx name="pop" at={6} />
      <Sfx name="pop" at={28} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <Sfx key={i} name="tick" at={48 + i * 6} volume={0.4} />
      ))}
      <Sfx name="glitch" at={104} volume={0.5} />
      <Headline text={s.headline} accent={PINK} />
      <div style={{ position: 'absolute', top: 540, left: 60, right: 60, height: 500, display: 'flex', flexDirection: 'column', gap: 30 }}>
        <Bubble delay={6} mine>{s.ask}</Bubble>
        <Bubble delay={28}>
          {s.reply}
          <div style={{ marginTop: 14, height: 220, overflow: 'hidden', fontFamily: MONO, fontSize: 28, lineHeight: 1.6, color: '#8b93b8' }}>
            <div style={{ transform: `translateY(${-Math.max(0, frame - 45) * 5}px)` }}>
              {new Array(30).fill(0).map((_, i) => (
                <div key={i}>{(s.log ?? '').replace('#', String(i + 1))}</div>
              ))}
            </div>
          </div>
        </Bubble>
      </div>
      <div style={{ position: 'absolute', top: 1130, left: 90, right: 90 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: POPPINS, fontWeight: 800, fontSize: 42, marginBottom: 16 }}>
          <span>{s.meter}</span>
          <span style={{ color: tokens > 70 ? '#ff5a5a' : LIME }}>{tokens}%</span>
        </div>
        <div style={{ height: 44, borderRadius: 44, background: look.track, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${tokens}%`, background: `linear-gradient(90deg, ${LIME}, ${YELLOW}, #ff3b3b)` }} />
        </div>
        <div style={{ textAlign: 'right', marginTop: 12, fontFamily: MONO, fontSize: 30, color: look.sub }}>sirf example</div>
      </div>
    </>
  );
};

/* ---------- flow: solution, RTK beech me chowkidaar ---------- */
const Flow = ({ s, tool }: { s: Scene; tool: string }) => {
  const frame = useCurrentFrame();
  const nodes = [0, 1, 2].map((i) => ({
    label: s.nodes?.[i]?.[0] ?? (i === 1 ? tool : ''),
    sub: s.nodes?.[i]?.[1] ?? '',
    y: [480, 775, 1070][i],
    color: [PINK, LIME, CYAN][i],
  }));
  return (
    <>
      <Sfx name="whoosh" />
      {nodes.map((_, i) => (
        <Sfx key={i} name="pop" at={4 + i * 12} />
      ))}
      <Sfx name="impact" at={52} volume={0.5} />
      <Headline text={s.headline} accent={LIME} />
      {new Array(24).fill(0).map((_, i) => {
        const t = ((frame + i * 7) % 60) / 60;
        const keep = i % 4 === 0;
        const y = 550 + t * 590;
        const past = y > 840;
        const drift = past && !keep ? (y - 840) * (i % 2 ? 2.2 : -2.2) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 540 - 60 + (past && keep ? 0 : ((i * 53) % 150) - 75) + drift, top: y, width: 120, height: 20, borderRadius: 20, background: past && keep ? LIME : past ? '#ff5a5a' : '#ffffffaa', opacity: past && !keep ? Math.max(0, 1 - (y - 840) / 170) : 0.9 }} />
        );
      })}
      {nodes.map((n, i) => (
        <FlowNode key={n.y} {...n} delay={4 + i * 12} />
      ))}
    </>
  );
};

const FlowNode = ({ label, sub, y, color, delay }: { label: string; sub: string; y: number; color: string; delay: number }) => {
  const p = usePop(delay);
  return (
    <div style={{ position: 'absolute', top: y, left: 230, width: 620, padding: '22px 0', textAlign: 'center', borderRadius: 36, background: '#111220', border: `5px solid ${color}`, boxShadow: `0 0 60px ${color}55`, transform: `scale(${p})` }}>
      <div style={{ fontFamily: ANTON, fontSize: 80, color, lineHeight: 1.2 }}>{label}</div>
      <div style={{ fontFamily: POPPINS, fontWeight: 600, fontSize: 34, color: '#cfd6f2' }}>{sub}</div>
    </div>
  );
};

/* ---------- gain: repo ke demo wali bachat ---------- */
const Gain = ({ s }: { s: Scene }) => {
  const frame = useCurrentFrame();
  const rows = [
    { name: 'cargo test', pct: 94.2 },
    { name: 'ls', pct: 82.3 },
  ];
  const total = interpolate(frame, [10, 55], [0, 93.3], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      <Sfx name="whoosh" />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} name="click" at={4 + i * 3} volume={0.4} />
      ))}
      <Sfx name="ding" at={56} volume={0.7} />
      <Headline text={s.headline} accent={YELLOW} />
      <Card style={{ top: 560, left: 60, right: 60, padding: 46, fontFamily: MONO, borderColor: LIME }}>
        <div style={{ fontSize: 44, color: LIME, fontWeight: 700 }}>&gt; rtk gain</div>
        <div style={{ fontFamily: ANTON, fontSize: 190, textAlign: 'center', lineHeight: 1.3 }}>{total.toFixed(1)}%</div>
        <div style={{ textAlign: 'center', fontSize: 32, color: '#aab4d0', marginBottom: 30 }}>tokens bache (3.4K)</div>
        {rows.map((r, i) => (
          <div key={r.name} style={{ marginBottom: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34 }}>
              <span>{r.name}</span>
              <span>{r.pct}%</span>
            </div>
            <div style={{ height: 26, borderRadius: 26, background: '#ffffff1f', marginTop: 8 }}>
              <div style={{ height: '100%', borderRadius: 26, background: i ? CYAN : LIME, width: `${interpolate(frame, [20 + i * 10, 60 + i * 10], [0, r.pct], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}%` }} />
            </div>
          </div>
        ))}
        <div style={{ fontSize: 30, color: '#9aa3c7', textAlign: 'right' }}>RTK repo ka demo</div>
      </Card>
    </>
  );
};

/* ---------- comment karo, DM me link ---------- */
const CommentScene = ({ s }: { s: Scene }) => {
  const frame = useCurrentFrame();
  const word = s.word ?? '';
  const typed = word.slice(0, Math.floor(interpolate(frame, [14, 34], [0, word.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })));
  const sheet = usePop(4, 16);
  const dm = usePop(62, 10);
  return (
    <>
      <Sfx name="whoosh" />
      {word.split('').map((_, i) => (
        <Sfx key={i} name="click" at={16 + i * 6} volume={0.6} />
      ))}
      <Sfx name="pop" at={42} />
      <Sfx name="ding" at={62} volume={0.8} />
      <Headline text={s.headline} accent={PINK} />
      <Card style={{ top: 560, left: 60, right: 60, height: 420, padding: 40, transform: `scale(${sheet})`, fontFamily: POPPINS }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontWeight: 800, fontSize: 40 }}>
          <Icon name="comment" size={54} color="#fff" /> Comments
        </div>
        {frame > 42 ? (
          <div style={{ marginTop: 34, fontSize: 46, fontWeight: 600 }}>
            <span style={{ color: CYAN }}>tum</span> {word}
          </div>
        ) : null}
        <div style={{ position: 'absolute', bottom: 36, left: 40, right: 40, padding: '24px 36px', borderRadius: 60, background: '#ffffff14', fontWeight: 800, fontSize: 52, color: typed && frame <= 42 ? YELLOW : '#8a93b5' }}>
          {frame > 42 ? 'Add a comment...' : typed || 'Add a comment...'}
        </div>
      </Card>
      <div style={{ position: 'absolute', top: 1040, left: 150, right: 90, padding: '30px 40px', borderRadius: 40, background: 'linear-gradient(120deg, #5b2bff, #ff3d81)', fontFamily: POPPINS, transform: `scale(${dm})`, transformOrigin: 'left top', boxShadow: '0 30px 80px #000a' }}>
        <div style={{ fontWeight: 600, fontSize: 30, opacity: 0.85 }}>Naya DM</div>
        <div style={{ fontWeight: 800, fontSize: 44 }}>Ye lo {word} ka link aur commands</div>
      </div>
    </>
  );
};

const Action = ({ icon, label, delay, color }: { icon: 'heart' | 'save' | 'follow'; label: string; delay: number; color: string }) => {
  const frame = useCurrentFrame();
  const { look } = useContext(LookContext);
  const on = frame >= delay;
  const p = usePop(delay, 7);
  return (
    <div style={{ width: 280, textAlign: 'center', fontFamily: POPPINS, fontWeight: 800, fontSize: 46 }}>
      <div style={{ width: 230, height: 230, margin: '0 auto 24px', borderRadius: 230, background: on ? color : look.track, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 0.7 + 0.3 * p : 1})`, boxShadow: on ? `0 0 90px ${color}` : 'none' }}>
        <Icon name={icon} size={120} color="#fff" />
      </div>
      {label}
    </div>
  );
};

const Cta = ({ s, link }: { s: Scene; link: string }) => {
  const p = usePop(8);
  const { look } = useContext(LookContext);
  return (
    <>
      <Sfx name="whoosh" />
      <Sfx name="pop" at={12} volume={0.9} />
      <Sfx name="pop" at={30} volume={0.9} />
      <Sfx name="ding" at={48} volume={0.8} />
      <Headline text={s.headline} accent={PINK} size={130} top={270} />
      <div style={{ position: 'absolute', top: 700, left: 90, right: 90, display: 'flex', justifyContent: 'space-between' }}>
        <Action icon="save" label="Save" delay={12} color="#ffb020" />
        <Action icon="heart" label="Like" delay={30} color="#ff3d5a" />
        <Action icon="follow" label="Follow" delay={48} color="#5b2bff" />
      </div>
      <div style={{ position: 'absolute', top: 1160, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 44, color: look.fg, opacity: p }}>{link.replace('https://', '')}</div>
    </>
  );
};

/* ---------- captions: 3 shabd, bola ja raha shabd highlight ---------- */
const Captions = ({ lines }: { lines: Word[][] }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const { look } = useContext(LookContext);
  const index = lines.findIndex((l, i) => t < (lines[i + 1]?.[0].start ?? l[l.length - 1].end + 1));
  const line = lines[index];
  if (!line) return null;
  const dark = look.cap === 'pill' || look.cap === 'bar';
  const wrap: CSSProperties = {
    position: 'absolute', top: 1420, left: look.cap === 'bar' ? 0 : 40, right: look.cap === 'bar' ? 0 : 40, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 14px',
    fontFamily: look.capFont, fontStyle: look.capFont === PLAYFAIR ? 'italic' : 'normal', fontWeight: 800, fontSize: look.cap === 'bar' ? 64 : 76, lineHeight: 1.25,
    ...(look.cap === 'pill' ? { margin: '0 auto', width: 'fit-content', maxWidth: 1000, padding: '14px 40px', borderRadius: 80, background: '#0b0b14dd' } : {}),
    ...(look.cap === 'bar' ? { padding: '22px 40px', background: '#000d', borderTop: `4px solid ${look.hi}` } : {}),
  };
  return (
    <div style={wrap}>
      {line.map((w, i) => {
        const on = t >= w.start && t < w.end;
        const base = dark ? '#fff' : look.fg;
        const style: CSSProperties =
          look.cap === 'box' ? { padding: '0 16px', borderRadius: 18, background: on ? look.hi : 'transparent', color: on ? INK : base, textShadow: on || look.fg !== '#fff' ? 'none' : '0 5px 0 #000, 0 0 22px #000', transform: `scale(${on ? 1.12 : 1}) rotate(${on ? -2 : 0}deg)` } :
          look.cap === 'under' ? { padding: '0 8px', color: on ? look.hi : base, textShadow: '0 5px 0 #000a, 0 0 22px #000a', borderBottom: `10px solid ${on ? look.hi : 'transparent'}`, transform: `translateY(${on ? -8 : 0}px)` } :
          look.cap === 'pill' ? { padding: '0 6px', color: on ? look.hi : base, transform: `scale(${on ? 1.08 : 1})` } :
          { padding: '0 10px', background: on ? look.hi : 'transparent', color: on ? INK : base };
        return (
          <span key={`${index}-${i}`} style={{ display: 'inline-block', ...style }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- har cut par zoom, jhatka aur flash ---------- */
const Punch = ({ children, frames, accent, kind }: { children: ReactNode; frames: number; accent: string; kind: number }) => {
  const { look } = useContext(LookContext);
  const frame = Math.floor(useCurrentFrame() / look.step) * look.step;
  kind = look.moves[kind % look.moves.length];
  const left = interpolate(frame, [0, 9], [1, 0], { extrapolateRight: 'clamp' }) ** 2;
  const move = [`scale(1)`, `translateX(${left * 700}px)`, `translateY(${left * 600}px)`, `rotate(${left * 14}deg)`, `translateX(${-left * 700}px)`][kind];
  const enter = interpolate(frame, [0, 7], [1.35, 1], { extrapolateRight: 'clamp' });
  const drift = interpolate(frame, [0, frames], [1, 1.06]);
  const shake = interpolate(frame, [0, 10], [22, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${Math.sin(frame * 5) * shake}px, ${Math.cos(frame * 7) * shake}px) scale(${enter * drift}) ${move}`, filter: `blur(${interpolate(frame, [0, 6], [14, 0], { extrapolateRight: 'clamp' })}px)` }}>
        {children}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: accent, opacity: interpolate(frame, [0, 5], [0.7, 0], { extrapolateRight: 'clamp' }) }} />
    </AbsoluteFill>
  );
};

const Reel = ({ style, tool, link, shot, readme, music, scenes, lines }: ReelProps) => {
  const look = STYLES[style ?? 'neon'] ?? STYLES.neon;
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const now = scenes.findLastIndex((s) => frame >= Math.round(s.start * FPS));
  return (
    <LookContext.Provider value={{ look, accent: look.accents[Math.max(0, now) % look.accents.length] }}>
    <AbsoluteFill style={{ color: look.fg }}>
      <Background accent={look.accents[Math.max(0, now) % look.accents.length]} />
      <Audio src={staticFile('voice.wav')} />
      {music ? (
        <Audio src={staticFile('music.mp3')} loop volume={(f) => interpolate(f, [0, 10, durationInFrames - 30, durationInFrames], [0, 0.13, 0.13, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
      ) : null}
      {scenes.map((s, i) => {
        const from = Math.round(s.start * FPS);
        const frames = Math.max(1, (i + 1 < scenes.length ? Math.round(scenes[i + 1].start * FPS) : durationInFrames) - from);
        const accent = look.accents[i % look.accents.length];
        return (
          <Sequence key={i} from={from} durationInFrames={frames}>
            <LookContext.Provider value={{ look, accent }}>
            <Punch frames={frames} accent={accent} kind={i}>
              {s.visual === 'shot' ? <Shot s={s} frames={frames} /> : null}
              {s.visual === 'hook' ? <Hook s={s} tool={tool} /> : null}
              {s.visual === 'stars' ? <Stars s={s} tool={tool} /> : null}
              {s.visual === 'chat' ? <Chat s={s} /> : null}
              {s.visual === 'flow' ? <Flow s={s} tool={tool} /> : null}
              {s.visual === 'gain' ? <Gain s={s} /> : null}
              {s.visual === 'comment' ? <CommentScene s={s} /> : null}
              {s.visual === 'repo' ? <Repo s={s} link={link} shot={shot} readme={readme} frames={frames} /> : null}
              {s.visual === 'terminal' ? <Terminal s={s} tool={tool} /> : null}
              {s.visual === 'stat' ? <Stat s={s} /> : null}
              {s.visual === 'verdict' ? <Verdict s={s} /> : null}
              {s.visual === 'command' ? <Command s={s} /> : null}
              {s.visual === 'cta' ? <Cta s={s} link={link} /> : null}
              {s.broll ? <Broll cuts={s.broll} frames={frames} /> : null}
            </Punch>
            </LookContext.Provider>
          </Sequence>
        );
      })}
      {look.decor === 'brackets' ? (
        <>
          {[{ left: 36, top: 36 }, { right: 36, top: 36 }, { left: 36, bottom: 36 }, { right: 36, bottom: 36 }].map((pos, i) => (
            <div key={i} style={{ position: 'absolute', width: 90, height: 90, ...pos, borderColor: look.accents[0], borderStyle: 'solid', borderWidth: `${'top' in pos ? 6 : 0}px ${'right' in pos ? 6 : 0}px ${'bottom' in pos ? 6 : 0}px ${'left' in pos ? 6 : 0}px` }} />
          ))}
        </>
      ) : null}
      {look.decor === 'scanlines' ? <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(#0000 0 3px, #0006 3px 4px)', pointerEvents: 'none' }} /> : null}
      {look.decor === 'grain' ? (
        <AbsoluteFill style={{ opacity: 0.14, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
          <svg width="1080" height="1920"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(frame / 2) % 7} /></filter><rect width="1080" height="1920" filter="url(#g)" /></svg>
        </AbsoluteFill>
      ) : null}
      <Captions lines={lines} />
      <div style={{ position: 'absolute', top: 0, left: 0, height: 14, background: LIME, width: `${(frame / durationInFrames) * 100}%` }} />
    </AbsoluteFill>
    </LookContext.Provider>
  );
};

/* ---------- thumbnail: asli screenshot, flat rang, chhapai jaisi bunavat; AI wala chamak nahi ---------- */
const lum = (hex: string) => {
  const c = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

export type ThumbProps = { style?: string; tool: string; hook: string; badge?: string; tag?: string; layout: 'a' | 'b' | 'c'; image: string; w: number; h: number };

const Thumb = ({ style, tool, hook, badge, tag, layout, image, w, h }: ThumbProps) => {
  const look = STYLES[style ?? 'neon'] ?? STYLES.neon;
  const bg = layout === 'c' ? look.ink : look.accents[0];
  const dark = lum(bg) < 0.55;
  const ink = dark ? '#fff' : '#111';
  const pop = layout === 'c' ? look.accents[0] : look.accents[1] ?? '#fff';
  const words = hook.toUpperCase().split(' ').filter(Boolean).slice(0, 3);
  const longest = Math.max(3, ...words.map((x) => x.length));
  const size = Math.min(layout === 'b' ? 250 : 220, Math.floor(920 / (0.5 * longest)), Math.floor(560 / (0.98 * Math.max(1, words.length))));
  const textH = Math.round(words.length * size * 0.98);
  const cardW = layout === 'b' ? 860 : 960;
  const cardH = layout === 'a' ? 740 : layout === 'b' ? 560 : Math.min(620, Math.max(220, Math.round((960 * h) / w) + 40));
  const shownH = Math.min(cardH, Math.round((cardW * h) / w));
  const img = image ? <Img src={staticFile(image)} style={{ width: '100%', display: 'block' }} /> : null;
  const text = (
    <div style={{ fontFamily: ANTON, fontSize: size, lineHeight: 0.98, textTransform: 'uppercase', color: layout === 'c' ? pop : ink }}>
      {words.map((x, i) => (
        <div key={i} style={{ display: 'block', width: 'fit-content' }}>
          <span style={i === words.length - 1 && layout !== 'c' ? { background: pop, color: lum(pop) < 0.55 ? '#fff' : '#111', padding: '0 18px', display: 'inline-block', transform: 'rotate(-1.5deg)' } : {}}>{x}</span>
        </div>
      ))}
    </div>
  );
  const card = (
    <div style={{ position: 'absolute', left: (1080 - cardW) / 2, top: layout === 'a' ? 270 : layout === 'b' ? 1000 : 330 + textH + 70, width: cardW, height: shownH, background: '#111', border: `8px solid ${layout === 'c' ? pop : '#111'}`, boxShadow: layout === 'c' ? 'none' : '16px 16px 0 #111', transform: `rotate(${layout === 'a' ? -2.5 : layout === 'b' ? 3 : 0}deg)`, overflow: 'hidden' }}>
      {img}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: bg, color: ink }}>
      {layout === 'a' ? (
        <>
          {card}
          <div style={{ position: 'absolute', left: 70, top: 1070 }}>{text}</div>
        </>
      ) : null}
      {layout === 'b' ? (
        <>
          <div style={{ position: 'absolute', left: 70, top: 260 }}>{text}</div>
          {card}
        </>
      ) : null}
      {layout === 'c' ? (
        <>
          <div style={{ position: 'absolute', left: 70, top: 330 }}>{text}</div>
          {card}
          {tag ? (
            <div style={{ position: 'absolute', left: 70, top: 330 + textH + 70 + shownH + 90, padding: '26px 54px', background: pop, color: '#111', fontFamily: POPPINS, fontWeight: 800, fontSize: 62, borderRadius: 18, transform: 'rotate(-2deg)' }}>{tag}</div>
          ) : null}
        </>
      ) : null}
      {badge ? (
        <div style={{ position: 'absolute', right: 40, top: layout === 'a' ? 270 + shownH - 150 : layout === 'b' ? 1000 + shownH - 170 : 250, width: 230, height: 250, borderRadius: 250, background: layout === 'c' ? pop : '#111', color: layout === 'c' ? '#111' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: ANTON, fontSize: 56, lineHeight: 1.05, transform: 'rotate(10deg)', border: layout === 'c' ? '6px solid #111' : `6px solid ${pop}`, padding: 20 }}>
          {badge}
        </div>
      ) : null}
      <div style={{ position: 'absolute', ...(layout === 'b' ? { left: 70 } : { right: 70 }), bottom: 250, fontFamily: POPPINS, fontWeight: 800, fontSize: 44, padding: '10px 30px', borderRadius: 60, background: layout === 'c' ? '#fff' : '#111', color: layout === 'c' ? '#111' : '#fff' }}>{tool}</div>
      <AbsoluteFill style={{ opacity: 0.1, mixBlendMode: 'multiply', pointerEvents: 'none' }}>
        <svg width="1080" height="1920"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" /></filter><rect width="1080" height="1920" filter="url(#n)" /></svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export type MovieBeat = { image: string; key: string; label: string; color: string; start: number; end: number; words: { text: string; start: number }[] };
export type MovieProps = { duration: number; music: boolean; series: string; beats: MovieBeat[] };

const Embers = ({ color, seed }: { color: string; seed: number }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 34 }, (_, k) => {
        const r = (n: number) => random(`e${seed}-${k}-${n}`);
        const speed = 0.5 + r(1) * 1.6;
        const y = 2000 - ((frame * speed * 2.2 + r(2) * 2000) % 2100);
        const x = r(3) * 1080 + Math.sin((frame + k * 20) / 24) * 26;
        const size = 3 + r(4) * 7;
        return <div key={k} style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: color, opacity: 0.12 + r(5) * 0.4, filter: `blur(${r(6) * 2}px)`, boxShadow: `0 0 ${size * 3}px ${color}` }} />;
      })}
    </AbsoluteFill>
  );
};

const MovieBeatView = ({ b, i, total, series }: { b: MovieBeat; i: number; total: number; series: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = Math.max(1, Math.round((b.end - b.start) * fps));
  const t = frame / len;
  const dir = i % 2 === 0 ? 1 : -1;
  const punch = interpolate(frame, [0, 10], [1.28, 1], { extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3) });
  const scale = interpolate(t, [0, 1], [1.08, 1.2]) * punch;
  const shake = frame < 9 ? (random(`s${i}-${frame}`) - 0.5) * 26 * (1 - frame / 9) : 0;
  const x = interpolate(t, [0, 1], [-22 * dir, 22 * dir]) + shake;
  const y = interpolate(t, [0, 1], [14, -18]) + (frame < 9 ? (random(`t${i}-${frame}`) - 0.5) * 22 * (1 - frame / 9) : 0);
  const pop = spring({ frame: frame - 1, fps, config: { damping: 9, stiffness: 190, mass: 0.7 } });
  const flash = interpolate(frame, [0, 5], [0.55, 0], { extrapolateRight: 'clamp' });
  const blur = interpolate(frame, [0, 8], [10, 0], { extrapolateRight: 'clamp' });
  const shown = b.words.filter((w) => frame >= Math.round((w.start - b.start) * fps));
  const last = shown.length - 1;
  const lastStart = last >= 0 ? Math.round((shown[last].start - b.start) * fps) : 0;
  const wordPop = spring({ frame: frame - lastStart, fps, config: { damping: 10, stiffness: 260, mass: 0.5 } });
  const glow = 0.55 + 0.35 * Math.sin(frame / 7);
  return (
    <AbsoluteFill style={{ background: '#050806' }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${scale})`, filter: `blur(${blur}px) saturate(1.15) contrast(1.08)` }}>
        {b.image ? <Img src={staticFile(b.image)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, #0000 35%, #000b 100%)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, #000e 0%, #0007 30%, #0000 50%, #0008 82%, #000f 100%)' }} />
      <Embers color={b.color} seed={i} />
      <div style={{ position: 'absolute', top: 70, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', fontFamily: POPPINS, fontWeight: 800, fontSize: 24, letterSpacing: 4, color: '#ffffffaa' }}>
        <span>{series} <span style={{ color: b.color }}>· {b.label}</span></span>
        <span>{String(i + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}</span>
      </div>
      <div style={{ position: 'absolute', top: 150, left: 50, right: 50, textAlign: 'center' }}>
        <div style={{ fontFamily: ANTON, fontSize: b.key.length > 14 ? 132 : 180, lineHeight: 1.0, color: b.color, textTransform: 'uppercase', transform: `scale(${0.55 + 0.45 * pop}) rotate(${(1 - pop) * -3}deg)`, opacity: Math.min(1, pop * 1.4), textShadow: `0 0 ${30 + 30 * glow}px ${b.color}, 0 0 90px ${b.color}77, 0 8px 0 #000b`, WebkitTextStroke: '2px #00000055' }}>{b.key}</div>
        <div style={{ marginTop: 28, fontFamily: POPPINS, fontWeight: 600, fontSize: 58, lineHeight: 1.25, color: '#fff', textShadow: '0 3px 16px #000, 0 0 3px #000' }}>
          {shown.map((w, k) => (
            <span key={k} style={{ display: 'inline-block', marginRight: 14, color: k === last ? b.color : '#fff', transform: k === last ? `scale(${0.8 + 0.3 * wordPop}) translateY(${(1 - wordPop) * 14}px)` : 'none', opacity: k === last ? Math.min(1, wordPop * 1.5) : 0.94 }}>{w.text}</span>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, bottom: 90, display: 'flex', gap: 8 }}>
        {Array.from({ length: total }, (_, k) => (
          <div key={k} style={{ flex: 1, height: 6, borderRadius: 3, background: k < i ? b.color : k === i ? `linear-gradient(90deg, ${b.color} ${t * 100}%, #ffffff33 ${t * 100}%)` : '#ffffff33' }} />
        ))}
      </div>
      <AbsoluteFill style={{ background: b.color, opacity: flash * 0.5, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};

const Movie = ({ music, series, beats }: MovieProps) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Audio src={staticFile('voice.wav')} />
      {music ? <Audio src={staticFile('music.mp3')} loop volume={(f) => interpolate(f, [0, 20, durationInFrames - 40, durationInFrames], [0, 0.16, 0.16, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} /> : null}
      {beats.map((b, i) => {
        const from = Math.round(b.start * FPS);
        const to = i + 1 < beats.length ? Math.round(beats[i + 1].start * FPS) : durationInFrames;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
            <MovieBeatView b={{ ...b, end: to / FPS }} i={i} total={beats.length} series={series} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.1, mixBlendMode: 'overlay' }}>
        <svg width="1080" height="1920"><filter id="mn"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" /></filter><rect width="1080" height="1920" filter="url(#mn)" /></svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Root = () => (
  <>
  <Composition
    id="Reel"
    component={Reel}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={FPS}
    defaultProps={{ tool: '', link: '', duration: 1, shot: null, readme: null, music: false, scenes: [], lines: [] } as ReelProps}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(props.duration * FPS) })}
  />
  <Composition
    id="Movie"
    component={Movie}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={FPS}
    defaultProps={{ duration: 1, music: false, series: '', beats: [] } as MovieProps & { duration: number }}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil((props as MovieProps).duration * FPS) })}
  />
  <Composition id="Thumb" component={Thumb} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{ tool: '', hook: '', layout: 'a', image: '', w: 1, h: 1 } as ThumbProps} />
  </>
);

registerRoot(Root);
