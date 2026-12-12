import React from 'react';

interface StarSpec {
    top: string;
    left: string;
    size: string;
    color: string;
    dur: string;
    delay: string;
    glow: boolean;
}

function createSeededRandom(seed: number) {
    let state = seed >>> 0;
    return () => {
        state = (1664525 * state + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

const STAR_COLORS = ['#ffffff', '#e0f2fe', '#bae6fd', '#3bc1c6', '#86efac', '#c4b5fd'];

const TWINKLE_STARS: StarSpec[] = (() => {
    const rand = createSeededRandom(20261212);
    return Array.from({ length: 110 }, (_, idx) => {
        const sizePx = idx % 9 === 0 ? 3 : idx % 3 === 0 ? 2 : 1.4;
        return {
            top: `${(rand() * 96).toFixed(2)}%`,
            left: `${(rand() * 98).toFixed(2)}%`,
            size: `${sizePx}px`,
            color: STAR_COLORS[idx % STAR_COLORS.length],
            dur: `${(3.8 + rand() * 5.2).toFixed(2)}s`,
            delay: `${(-rand() * 6).toFixed(2)}s`,
            glow: sizePx >= 2,
        };
    });
})();

const SHOOTING_STARS = [
    { top: '12%', left: '16%', width: '88px', dur: '13s', delay: '-2s' },
    { top: '24%', left: '52%', width: '105px', dur: '17s', delay: '-9s' },
    { top: '8%', left: '68%', width: '76px', dur: '21s', delay: '-15s' },
];

export default function HeroGalaxyBackground() {
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {/* Deep-black night sky with Milky Way galaxy nebula */}
            <div
                className="absolute inset-0"
                style={{
                    background: [
                        'radial-gradient(ellipse 68% 48% at 72% 28%, rgba(59, 193, 198, 0.14) 0%, rgba(15, 23, 42, 0.08) 45%, transparent 72%)',
                        'radial-gradient(ellipse 58% 42% at 22% 76%, rgba(57, 169, 73, 0.11) 0%, transparent 68%)',
                        'radial-gradient(ellipse 90% 34% at 50% 44%, rgba(99, 102, 241, 0.11) 0%, rgba(30, 41, 59, 0.06) 52%, transparent 78%)',
                        'linear-gradient(160deg, #010207 0%, #030612 52%, #020309 100%)',
                    ].join(', '),
                }}
            />

            {/* Slowly Drifting Diagonal Milky Way Stardust Band */}
            <div
                className="oltag-nebula-drift absolute -inset-x-24 top-1/4 h-72 blur-3xl"
                style={{
                    background:
                        'linear-gradient(90deg, transparent 5%, rgba(56, 189, 248, 0.09) 28%, rgba(139, 92, 246, 0.12) 54%, rgba(59, 193, 198, 0.11) 76%, transparent 96%)',
                }}
            />

            {/* Planet 1: Realistic Rotating Ringed Gas Giant + Orbiting Moon (upper-right sky) */}
            <div
                className="oltag-planet right-[5%] top-[7%] sm:right-[9%] sm:top-[9%]"
                style={
                    {
                        '--planet-dur': '14s',
                        '--planet-delay': '-3s',
                        '--planet-x': '-10px',
                        '--planet-y': '-16px',
                        '--planet-rot': '2deg',
                    } as React.CSSProperties
                }
            >
                <div className="relative h-24 w-24 sm:h-28 sm:w-28">
                    {/* Atmospheric outer corona */}
                    <div className="absolute -inset-3 rounded-full bg-cyan-400/15 blur-xl" />

                    {/* Back half of dual planetary rings */}
                    <div
                        className="absolute left-1/2 top-1/2 h-11 w-44 -translate-x-1/2 -translate-y-1/2 -rotate-[21deg] rounded-[50%] border-[3px] border-cyan-200/25 sm:h-12 sm:w-52"
                        style={{
                            boxShadow:
                                'inset 0 0 14px rgba(103, 232, 249, 0.25), 0 0 16px rgba(59, 193, 198, 0.15)',
                        }}
                    />
                    <div className="absolute left-1/2 top-1/2 h-8 w-36 -translate-x-1/2 -translate-y-1/2 -rotate-[21deg] rounded-[50%] border border-teal-100/25 sm:h-9 sm:w-44" />

                    {/* 3D Rotating Sphere with Atmospheric Cloud Bands & Terminator Shadow */}
                    <div
                        className="relative z-10 h-full w-full overflow-hidden rounded-full"
                        style={{
                            backgroundColor: '#041224',
                            boxShadow: '0 0 32px rgba(59, 193, 198, 0.3)',
                        }}
                    >
                        {/* Rotating banded gas atmosphere (200% width seamless repeat) */}
                        <div
                            className="oltag-planet-surface -rotate-[12deg] scale-125"
                            style={
                                {
                                    '--spin-dur': '24s',
                                    backgroundImage: [
                                        'repeating-linear-gradient(0deg, rgba(165, 243, 252, 0.24) 0px, rgba(56, 189, 248, 0.14) 8px, rgba(14, 116, 144, 0.38) 15px, rgba(8, 47, 73, 0.45) 22px, rgba(59, 193, 198, 0.22) 28px)',
                                        'radial-gradient(ellipse 22% 14% at 22% 38%, rgba(224, 242, 254, 0.45) 0%, transparent 70%)',
                                        'radial-gradient(ellipse 22% 14% at 72% 38%, rgba(224, 242, 254, 0.45) 0%, transparent 70%)',
                                        'radial-gradient(ellipse 18% 12% at 42% 64%, rgba(134, 239, 172, 0.28) 0%, transparent 70%)',
                                        'radial-gradient(ellipse 18% 12% at 92% 64%, rgba(134, 239, 172, 0.28) 0%, transparent 70%)',
                                    ].join(', '),
                                } as React.CSSProperties
                            }
                        />
                        {/* 3D spherical lighting & curved shadow terminator */}
                        <div
                            className="absolute inset-0 rounded-full"
                            style={{
                                background:
                                    'radial-gradient(circle at 28% 26%, rgba(224, 242, 254, 0.35) 0%, rgba(14, 116, 144, 0.12) 38%, rgba(2, 6, 23, 0.72) 72%, rgba(1, 3, 10, 0.96) 100%)',
                                boxShadow:
                                    'inset 3px 3px 12px rgba(165, 243, 252, 0.45), inset -14px -14px 24px rgba(1, 3, 12, 0.92)',
                            }}
                        />
                    </div>

                    {/* Front luminous ring arc passing over the sphere */}
                    <div
                        className="absolute left-1/2 top-1/2 z-20 h-11 w-44 -translate-x-1/2 -translate-y-1/2 -rotate-[21deg] rounded-[50%] border-b-[3px] border-cyan-100/65 sm:h-12 sm:w-52"
                        style={{ clipPath: 'inset(48% 0 0 0)' }}
                    />
                    <div
                        className="absolute left-1/2 top-1/2 z-20 h-8 w-36 -translate-x-1/2 -translate-y-1/2 -rotate-[21deg] rounded-[50%] border-b border-teal-200/50 sm:h-9 sm:w-44"
                        style={{ clipPath: 'inset(48% 0 0 0)' }}
                    />

                    {/* Orbiting Moon circling Planet 1 */}
                    <div
                        className="oltag-moon-orbit -ml-1.5 -mt-1.5 h-3 w-3 rounded-full"
                        style={
                            {
                                '--orbit-rx': '78px',
                                '--orbit-ry': '20px',
                                '--orbit-dur': '11s',
                                '--orbit-delay': '-2s',
                                background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #bae6fd 45%, #0f172a 95%)',
                                boxShadow: '0 0 10px rgba(186, 230, 253, 0.85)',
                            } as React.CSSProperties
                        }
                    />
                </div>
            </div>

            {/* Planet 2: Rotating Emerald/Ocean Living Exoplanet + Moonlet (upper-left sky) */}
            <div
                className="oltag-planet left-[3%] top-[9%] hidden sm:block lg:left-[4%] lg:top-[11%]"
                style={
                    {
                        '--planet-dur': '17s',
                        '--planet-delay': '-7s',
                        '--planet-x': '8px',
                        '--planet-y': '-13px',
                        '--planet-rot': '-2deg',
                    } as React.CSSProperties
                }
            >
                <div className="relative h-16 w-16">
                    <div className="absolute -inset-2.5 rounded-full bg-emerald-400/15 blur-lg" />
                    <div
                        className="relative z-10 h-full w-full overflow-hidden rounded-full opacity-90"
                        style={{
                            backgroundColor: '#051a24',
                            boxShadow: '0 0 24px rgba(57, 169, 73, 0.24)',
                        }}
                    >
                        {/* Rotating ocean & swirling cloud continents */}
                        <div
                            className="oltag-planet-surface rotate-[14deg] scale-125"
                            style={
                                {
                                    '--spin-dur': '20s',
                                    backgroundImage: [
                                        'radial-gradient(ellipse 20% 24% at 18% 42%, rgba(57, 169, 73, 0.55) 0%, transparent 72%)',
                                        'radial-gradient(ellipse 20% 24% at 68% 42%, rgba(57, 169, 73, 0.55) 0%, transparent 72%)',
                                        'radial-gradient(ellipse 16% 18% at 38% 66%, rgba(59, 193, 198, 0.5) 0%, transparent 72%)',
                                        'radial-gradient(ellipse 16% 18% at 88% 66%, rgba(59, 193, 198, 0.5) 0%, transparent 72%)',
                                        'repeating-linear-gradient(6deg, rgba(134, 239, 172, 0.14) 0px, rgba(16, 185, 129, 0.22) 9px, rgba(15, 23, 42, 0.45) 18px)',
                                    ].join(', '),
                                } as React.CSSProperties
                            }
                        />
                        {/* 3D Crescent terminator lighting */}
                        <div
                            className="absolute inset-0 rounded-full"
                            style={{
                                background:
                                    'radial-gradient(circle at 74% 28%, rgba(167, 243, 208, 0.35) 0%, rgba(16, 185, 129, 0.1) 36%, rgba(2, 6, 23, 0.78) 74%, rgba(1, 3, 10, 0.96) 100%)',
                                boxShadow:
                                    'inset -2px 2px 10px rgba(134, 239, 172, 0.45), inset 10px -12px 20px rgba(2, 6, 23, 0.9)',
                            }}
                        />
                    </div>

                    {/* Tiny Orbiting Moonlet */}
                    <div
                        className="oltag-moon-orbit -ml-1 -mt-1 h-2 w-2 rounded-full"
                        style={
                            {
                                '--orbit-rx': '46px',
                                '--orbit-ry': '12px',
                                '--orbit-dur': '8.5s',
                                '--orbit-delay': '-4s',
                                background: 'radial-gradient(circle at 35% 30%, #ecfdf5 0%, #6ee7b7 55%, #064e3b 100%)',
                                boxShadow: '0 0 8px rgba(110, 231, 183, 0.8)',
                            } as React.CSSProperties
                        }
                    />
                </div>
            </div>

            {/* Planet 3: Rotating Warm Amber/Mars Terrestrial Planet (lower-right horizon) */}
            <div
                className="oltag-planet bottom-[15%] right-[4%] lg:bottom-[17%] lg:right-[3%]"
                style={
                    {
                        '--planet-dur': '13s',
                        '--planet-delay': '-5s',
                        '--planet-x': '-8px',
                        '--planet-y': '12px',
                        '--planet-rot': '1.6deg',
                    } as React.CSSProperties
                }
            >
                <div className="relative h-12 w-12 sm:h-14 sm:w-14">
                    <div className="absolute -inset-2 rounded-full bg-amber-500/15 blur-md" />
                    <div
                        className="relative h-full w-full overflow-hidden rounded-full opacity-90"
                        style={{
                            backgroundColor: '#271006',
                            boxShadow: '0 0 22px rgba(245, 158, 11, 0.24)',
                        }}
                    >
                        <div
                            className="oltag-planet-surface -rotate-[8deg] scale-125"
                            style={
                                {
                                    '--spin-dur': '30s',
                                    backgroundImage: [
                                        'repeating-linear-gradient(0deg, rgba(253, 230, 138, 0.22) 0px, rgba(245, 158, 11, 0.34) 7px, rgba(154, 52, 18, 0.45) 14px, rgba(67, 20, 7, 0.5) 20px)',
                                        'radial-gradient(circle at 24% 48%, rgba(254, 215, 170, 0.38) 0%, transparent 32%)',
                                        'radial-gradient(circle at 74% 48%, rgba(254, 215, 170, 0.38) 0%, transparent 32%)',
                                    ].join(', '),
                                } as React.CSSProperties
                            }
                        />
                        <div
                            className="absolute inset-0 rounded-full"
                            style={{
                                background:
                                    'radial-gradient(circle at 28% 28%, rgba(254, 243, 199, 0.35) 0%, rgba(245, 158, 11, 0.12) 40%, rgba(9, 13, 22, 0.85) 82%, #05070d 100%)',
                                boxShadow:
                                    'inset 2px 2px 8px rgba(253, 230, 138, 0.4), inset -9px -9px 16px rgba(0, 0, 0, 0.88)',
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Planet 4: Cratered Violet/Silver Moon (upper-center galaxy band) */}
            <div
                className="oltag-planet left-[47%] top-[6.5%]"
                style={
                    {
                        '--planet-dur': '15s',
                        '--planet-delay': '-10s',
                        '--planet-x': '7px',
                        '--planet-y': '-9px',
                        '--planet-rot': '1.2deg',
                    } as React.CSSProperties
                }
            >
                <div className="relative h-7 w-7 overflow-hidden rounded-full opacity-85" style={{ boxShadow: '0 0 16px rgba(139, 92, 246, 0.34)' }}>
                    <div
                        className="oltag-planet-surface"
                        style={
                            {
                                '--spin-dur': '34s',
                                backgroundColor: '#2e1065',
                                backgroundImage: [
                                    'radial-gradient(circle at 22% 40%, rgba(221, 214, 254, 0.45) 0%, transparent 28%)',
                                    'radial-gradient(circle at 72% 40%, rgba(221, 214, 254, 0.45) 0%, transparent 28%)',
                                    'radial-gradient(circle at 42% 68%, rgba(167, 139, 250, 0.35) 0%, transparent 25%)',
                                    'radial-gradient(circle at 92% 68%, rgba(167, 139, 250, 0.35) 0%, transparent 25%)',
                                ].join(', '),
                            } as React.CSSProperties
                        }
                    />
                    <div
                        className="absolute inset-0 rounded-full"
                        style={{
                            background:
                                'radial-gradient(circle at 30% 28%, rgba(245, 243, 255, 0.45) 0%, rgba(139, 92, 246, 0.15) 45%, rgba(3, 7, 18, 0.92) 92%)',
                        }}
                    />
                </div>
            </div>

            {/* Dense Twinkling Background Stars */}
            {TWINKLE_STARS.map((s, idx) => (
                <span
                    key={`twinkle-${idx}`}
                    className="oltag-star"
                    style={
                        {
                            top: s.top,
                            left: s.left,
                            width: s.size,
                            height: s.size,
                            backgroundColor: s.color,
                            boxShadow: s.glow ? `0 0 7px ${s.color}` : 'none',
                            '--dur': s.dur,
                            '--delay': s.delay,
                        } as React.CSSProperties
                    }
                />
            ))}

            {/* Slow-Motion Shooting Stars */}
            {SHOOTING_STARS.map((st, idx) => (
                <span
                    key={`shoot-${idx}`}
                    className="oltag-shooting-star"
                    style={
                        {
                            top: st.top,
                            left: st.left,
                            width: st.width,
                            '--shoot-dur': st.dur,
                            '--shoot-delay': st.delay,
                        } as React.CSSProperties
                    }
                />
            ))}
        </div>
    );
}
