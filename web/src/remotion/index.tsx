import { loadFont as loadAnton } from '@remotion/google-fonts/Anton';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadPoppins } from '@remotion/google-fonts/Poppins';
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
const { fontFamily: MONO } = loadMono('normal', { weights: ['500', '700'], subsets: ['latin'] });

const LIME = '#c6ff3d';
const PINK = '#ff3d81';
const CYAN = '#3de8ff';
const YELLOW = '#ffd83d';
const INK = '#07070f';
const ACCENTS = [PINK, CYAN, LIME, YELLOW, CYAN, LIME, PINK];

/* har reel ka apna look: rang, peeche ka naksha, headline font */
const STYLES = {
  neon: { ink: INK, glow: '#5b2bff', accents: ACCENTS, pattern: 'grid', font: ANTON, weight: 400, scale: 1, hi: YELLOW },
  sunset: { ink: '#16070a', glow: '#ff2d55', accents: ['#ff8a3d', '#ffd166', '#ff5d8f'], pattern: 'dots', font: ANTON, weight: 400, scale: 1, hi: '#ff9f45' },
  ocean: { ink: '#03101c', glow: '#0066ff', accents: ['#3de8ff', '#6bffb8', '#9db8ff'], pattern: 'rays', font: POPPINS, weight: 800, scale: 0.76, hi: '#3de8ff' },
  matrix: { ink: '#040a06', glow: '#0a7a3b', accents: ['#39ff88', '#c6ff3d', '#e8fff0'], pattern: 'grid', font: MONO, weight: 700, scale: 0.68, hi: '#39ff88' },
};
type Look = (typeof STYLES)['neon'];
const LookContext = createContext<{ look: Look; accent: string }>({ look: STYLES.neon, accent: PINK });

type Word = { text: string; start: number; end: number };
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
  return (
    <AbsoluteFill style={{ background: look.ink, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: -200,
          background: `radial-gradient(circle at ${50 + 28 * Math.sin(frame / 40)}% ${30 + 14 * Math.cos(frame / 55)}%, ${accent}55, transparent 42%),
            radial-gradient(circle at ${50 - 32 * Math.sin(frame / 50)}% 78%, ${look.glow}55, transparent 45%)`,
        }}
      />
      {look.pattern === 'grid' ? (
      <div
        style={{
          position: 'absolute',
          left: -540,
          right: -540,
          bottom: -200,
          height: 1100,
          backgroundImage: 'linear-gradient(#ffffff22 2px, transparent 2px), linear-gradient(90deg, #ffffff22 2px, transparent 2px)',
          backgroundSize: '110px 110px',
          backgroundPositionY: (frame * 4) % 110,
          transform: 'perspective(700px) rotateX(62deg)',
          maskImage: 'linear-gradient(transparent, #000 60%)',
        }}
      />
      ) : null}
      {look.pattern === 'dots' ? (
        <div style={{ position: 'absolute', inset: -80, backgroundImage: 'radial-gradient(#ffffff26 4px, transparent 5px)', backgroundSize: '64px 64px', transform: `translate(${(frame % 64)}px, ${(frame % 64)}px)` }} />
      ) : null}
      {look.pattern === 'rays' ? (
        <div style={{ position: 'absolute', left: -960, top: -540, width: 3000, height: 3000, background: 'repeating-conic-gradient(#ffffff0d 0deg 8deg, transparent 8deg 20deg)', transform: `rotate(${frame / 5}deg)` }} />
      ) : null}
      {new Array(36).fill(0).map((_, i) => {
        const speed = 2 + random(`s${i}`) * 5;
        const size = 4 + random(`z${i}`) * 10;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: random(`x${i}`) * 1080,
              top: 1920 - ((random(`y${i}`) * 2000 + frame * speed) % 2000),
              width: size,
              height: size,
              borderRadius: size,
              background: i % 3 === 0 ? accent : '#fff',
              opacity: 0.15 + random(`o${i}`) * 0.4,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- headline: har shabd uchhal kar aata hai ---------- */
const Headline = ({ text, accent, size = 120, top = 230 }: { text: string; accent: string; size?: number; top?: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(' ');
  const { look, accent: tone } = useContext(LookContext);
  if (look !== STYLES.neon) accent = tone;
  return (
    <div style={{ position: 'absolute', top, left: 50, right: 50, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 26, fontFamily: look.font, fontWeight: look.weight, fontSize: size * look.scale, lineHeight: 1.16, textTransform: 'uppercase' }}>
      {words.map((w, i) => {
        const p = spring({ frame: frame - i * 3, fps, config: { damping: 10, stiffness: 190, mass: 0.6 } });
        const hot = i === words.length - 1;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              transform: `scale(${interpolate(p, [0, 1], [2.4, 1])}) rotate(${(1 - p) * (i % 2 ? 9 : -9)}deg)`,
              opacity: Math.min(1, p * 1.6),
              color: hot ? accent : '#fff',
              textShadow: `6px 7px 0 #000, 0 0 40px ${accent}66`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Card = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <div style={{ position: 'absolute', background: '#111220ee', border: '3px solid #ffffff22', borderRadius: 34, boxShadow: '0 40px 100px #000c', overflow: 'hidden', ...style }}>
    {children}
  </div>
);

/* ---------- scenes ---------- */
const Hook = ({ s, tool }: { s: Scene; tool: string }) => {
  const frame = useCurrentFrame();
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
      <div style={{ position: 'absolute', top: 760, left: 140, width: 740, height: 300, border: '14px solid #fff', borderRadius: 50, padding: 18, transform: `scale(${p}) rotate(${low ? Math.sin(frame * 2) * 3 : 0}deg)` }}>
        <div style={{ width: `${level}%`, height: '100%', borderRadius: 24, background: low ? '#ff3b3b' : LIME }} />
        <div style={{ position: 'absolute', right: -58, top: 80, width: 40, height: 110, borderRadius: 14, background: '#fff' }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ANTON, fontSize: 130, color: '#fff', textShadow: '0 0 20px #000, 4px 4px 0 #000' }}>
          {Math.round(level)}%
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1130, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 46, color: low ? '#ff6b6b' : '#9aa3c7', opacity: low && frame % 14 < 7 ? 0.35 : 1 }}>
        {low ? `⚠ ${s.alert ?? ''}` : `${tool} ...`}
      </div>
      </>
      ) : (
        <div style={{ position: 'absolute', top: 820, left: 100, right: 100, padding: '70px 40px', borderRadius: 50, border: `10px solid ${PINK}`, background: '#3a1526', textAlign: 'center', fontFamily: ANTON, fontSize: 90, lineHeight: 1.3, transform: `scale(${p}) rotate(${Math.sin(frame / 3) * 2}deg)`, boxShadow: `0 0 90px ${PINK}88` }}>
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
        <circle cx={540} cy={540} r={R} fill="none" stroke="#ffffff18" strokeWidth={46} />
        <circle cx={540} cy={540} r={R} fill="none" stroke={YELLOW} strokeWidth={46} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - value / 100)} transform="rotate(-90 540 540)" />
      </svg>
      <div style={{ position: 'absolute', top: 780, width: '100%', textAlign: 'center', fontFamily: ANTON, fontSize: 260, lineHeight: 1.2, color: '#fff', textShadow: `10px 12px 0 #000`, transform: `scale(${1 + Math.max(0, p - 0.2) * 0.12})` }}>
        {value}
        {s.suffix}
      </div>
      <div style={{ position: 'absolute', top: 1330, width: '100%', textAlign: 'center', fontFamily: POPPINS, fontWeight: 600, fontSize: 40, color: '#cfd6f2' }}>{s.note}</div>
    </>
  );
};

const Row = ({ text, ok, delay }: { text: string; ok: boolean; delay: number }) => {
  const p = usePop(delay);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginBottom: 36, padding: '36px 40px', borderRadius: 30, background: ok ? '#123322' : '#3a1526', border: `4px solid ${ok ? LIME : PINK}`, transform: `translateX(${(1 - p) * (ok ? -1100 : 1100)}px)`, fontFamily: POPPINS, fontWeight: 800, fontSize: 48, color: '#fff' }}>
      <span style={{ fontSize: 70, color: ok ? LIME : PINK }}>{ok ? '✓' : '!'}</span>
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
      <div style={{ position: 'absolute', top: 640, left: 80, right: 80 }}>
        {rows.map((r, i) => (
          <Row key={r.t} text={r.t} ok={r.ok} delay={10 + i * 18} />
        ))}
      </div>
    </>
  );
};

const Command = ({ s }: { s: Scene }) => {
  const frame = useCurrentFrame();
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
              {n > 1 ? <div style={{ width: (s.steps ?? 2) > 2 ? 90 : 220, height: 14, background: s.step! >= n ? LIME : '#ffffff22' }} /> : null}
              <div style={{ width: 140, height: 140, borderRadius: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.step! >= n ? LIME : '#ffffff18', color: s.step! >= n ? INK : '#8a93b5', boxShadow: s.step === n ? `0 0 70px ${LIME}` : 'none' }}>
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
      <div style={{ position: 'absolute', top: 1270, width: '100%', textAlign: 'center', fontFamily: POPPINS, fontWeight: 800, fontSize: 48, color: '#cfd6f2' }}>GitHub stars</div>
    </>
  );
};

/* ---------- chat: problem kahani ki tarah ---------- */
const Bubble = ({ delay, mine, children }: { delay: number; mine?: boolean; children: ReactNode }) => {
  const p = usePop(delay);
  return (
    <div style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: 780, padding: '30px 40px', borderRadius: 40, background: mine ? '#5b2bff' : '#1b1d30', border: '3px solid #ffffff22', fontFamily: POPPINS, fontWeight: 600, fontSize: 46, transform: `scale(${p})`, transformOrigin: mine ? 'right bottom' : 'left bottom', opacity: Math.min(1, p * 2) }}>
      {children}
    </div>
  );
};

const Chat = ({ s }: { s: Scene }) => {
  const frame = useCurrentFrame();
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
        <div style={{ height: 44, borderRadius: 44, background: '#ffffff1f', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${tokens}%`, background: `linear-gradient(90deg, ${LIME}, ${YELLOW}, #ff3b3b)` }} />
        </div>
        <div style={{ textAlign: 'right', marginTop: 12, fontFamily: MONO, fontSize: 30, color: '#9aa3c7' }}>sirf example</div>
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
  const on = frame >= delay;
  const p = usePop(delay, 7);
  return (
    <div style={{ width: 280, textAlign: 'center', fontFamily: POPPINS, fontWeight: 800, fontSize: 46 }}>
      <div style={{ width: 230, height: 230, margin: '0 auto 24px', borderRadius: 230, background: on ? color : '#ffffff14', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 0.7 + 0.3 * p : 1})`, boxShadow: on ? `0 0 90px ${color}` : 'none' }}>
        <Icon name={icon} size={120} color="#fff" />
      </div>
      {label}
    </div>
  );
};

const Cta = ({ s, link }: { s: Scene; link: string }) => {
  const p = usePop(8);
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
      <div style={{ position: 'absolute', top: 1160, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 44, color: '#dbe2ff', opacity: p }}>{link.replace('https://', '')}</div>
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
  return (
    <div style={{ position: 'absolute', top: 1420, left: 40, right: 40, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 14px', fontFamily: POPPINS, fontWeight: 800, fontSize: 76, lineHeight: 1.25 }}>
      {line.map((w, i) => {
        const on = t >= w.start && t < w.end;
        return (
          <span key={`${index}-${i}`} style={{ padding: '0 16px', borderRadius: 18, background: on ? look.hi : 'transparent', color: on ? INK : '#fff', textShadow: on ? 'none' : '0 5px 0 #000, 0 0 22px #000', transform: `scale(${on ? 1.12 : 1}) rotate(${on ? -2 : 0}deg)`, display: 'inline-block' }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- har cut par zoom, jhatka aur flash ---------- */
const Punch = ({ children, frames, accent, kind }: { children: ReactNode; frames: number; accent: string; kind: number }) => {
  const frame = useCurrentFrame();
  const left = interpolate(frame, [0, 9], [1, 0], { extrapolateRight: 'clamp' }) ** 2;
  const move = [`scale(1)`, `translateX(${left * 700}px)`, `translateY(${left * 600}px)`, `rotate(${left * 14}deg)`, `translateX(${-left * 700}px)`][kind % 5];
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
    <AbsoluteFill style={{ color: '#fff' }}>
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
            </Punch>
            </LookContext.Provider>
          </Sequence>
        );
      })}
      <Captions lines={lines} />
      <div style={{ position: 'absolute', top: 100, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <span style={{ padding: '8px 34px', borderRadius: 60, background: '#fff', color: INK, fontFamily: POPPINS, fontWeight: 800, fontSize: 36 }}>{tool}</span>
      </div>
      <div style={{ position: 'absolute', top: 0, left: 0, height: 14, background: LIME, width: `${(frame / durationInFrames) * 100}%` }} />
      <div style={{ position: 'absolute', top: 1640, width: '100%', textAlign: 'center', fontFamily: POPPINS, fontSize: 30, color: '#8a93b5' }}>AI voice</div>
    </AbsoluteFill>
    </LookContext.Provider>
  );
};

const Root = () => (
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
);

registerRoot(Root);
