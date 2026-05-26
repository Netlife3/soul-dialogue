export default function CosmicDeepField() {
  /* 星云巨体 — 超大模糊光团，几乎不移动 */
  const nebulas = [
    { x: '55%', y: '15%', w: 600, h: 450, color: 'rgba(210,155,65,0.04)', blur: 180, dur: 45, delay: 0 },
    { x: '10%', y: '55%', w: 500, h: 400, color: 'rgba(130,100,210,0.03)', blur: 160, dur: 50, delay: -12 },
    { x: '70%', y: '60%', w: 450, h: 380, color: 'rgba(70,160,200,0.03)', blur: 170, dur: 48, delay: -25 },
    { x: '30%', y: '8%', w: 400, h: 350, color: 'rgba(200,105,140,0.02)', blur: 150, dur: 52, delay: -8 },
  ];

  /* 光流 — 倾斜光丝 + 水平雾 */
  const streams = [
    { x: '25%', y: '-5%', w: 1, h: 280, color: 'rgba(210,180,140,0.04)', blur: 80, dur: 28, delay: 0 },
    { x: '50%', y: '-5%', w: 1, h: 240, color: 'rgba(210,180,140,0.03)', blur: 70, dur: 32, delay: -9 },
    { x: '68%', y: '-5%', w: 2, h: 200, color: 'rgba(140,110,210,0.03)', blur: 75, dur: 30, delay: -16 },
    { x: '15%', y: '-5%', w: 1, h: 260, color: 'rgba(80,160,200,0.03)', blur: 80, dur: 34, delay: -6 },
    { x: '80%', y: '30%', w: 400, h: 1, color: 'rgba(210,180,140,0.02)', blur: 60, dur: 36, delay: -20 },
  ];

  /* 意识粒子 — 30+ 个体积光点 */
  const motes = Array.from({ length: 32 }, (_, i) => {
    const hues = [
      'rgba(210,180,140,0.25)',
      'rgba(180,150,200,0.20)',
      'rgba(140,180,210,0.20)',
      'rgba(210,155,140,0.20)',
      'rgba(180,200,160,0.18)',
    ];
    return {
      x: `${Math.random() * 100}%`,
      y: `${Math.random() * 100}%`,
      size: Math.random() * 3 + 1,
      color: hues[Math.floor(Math.random() * hues.length)],
      dur: `${Math.random() * 12 + 10}s`,
      delay: `${Math.random() * 12}s`,
      blur: Math.random() > 0.6 ? `${Math.random() * 3}px` : '0px',
    };
  });

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {/* Layer -200: 星云巨体 */}
      {nebulas.map((n, i) => (
        <div
          key={`nebula-${i}`}
          style={{
            position: 'absolute',
            left: n.x,
            top: n.y,
            width: n.w,
            height: n.h,
            borderRadius: '50%',
            background: n.color,
            filter: `blur(${n.blur}px)`,
            willChange: 'transform',
            animation: `nebulaFlow ${n.dur}s ease-in-out ${n.delay}s infinite`,
          }}
        />
      ))}

      {/* Layer -100: 光流 */}
      {streams.map((s, i) => (
        <div
          key={`stream-${i}`}
          style={{
            position: 'absolute',
            left: s.x,
            top: s.y,
            width: s.w,
            height: s.h,
            background: s.color,
            filter: `blur(${s.blur}px)`,
            borderRadius: '50%',
            willChange: 'transform',
            animation: `nebulaFlow ${s.dur}s ease-in-out ${s.delay}s infinite`,
          }}
        />
      ))}

      {/* 深度雾层 — 底部渐暗 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          width: '100%',
          height: '50%',
          background: 'linear-gradient(0deg, rgba(3,3,9,0.85) 0%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Layer -50: 意识粒子 */}
      {motes.map((m, i) => (
        <div
          key={`mote-${i}`}
          style={{
            position: 'absolute',
            left: m.x,
            top: m.y,
            width: m.size,
            height: m.size,
            borderRadius: '50%',
            background: m.color,
            filter: `blur(${m.blur})`,
            boxShadow: `0 0 ${m.size * 3}px ${m.color}`,
            animation: `moteFloat ${m.dur}s ease-in-out ${m.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
