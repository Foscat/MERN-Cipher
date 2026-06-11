import { useEffect, useMemo, useState } from "react";

const OUTER_RING = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const INNER_RING = "\u0410\u0411\u0412\u0413\u0414\u0415\u0401\u0416\u0417\u0418\u0419\u041A\u041B\u041C\u041D\u041E\u041F\u0420\u0421\u0422\u0423\u0424\u0425\u0426\u0427\u0428\u0429\u042A\u042B\u042C\u042D\u042E\u042F";
const BURST_SPIN_DURATION_MS = 780;

function resolveBurstRotation(shift) {
  if (!Number.isInteger(shift)) {
    return 540;
  }

  return Math.min(Math.max(Math.abs(shift) * 3, 540), 1260);
}

function resolveWheelMode(meta) {
  const mode = String(meta?.mode || meta?.requestedMode || "").toLowerCase();
  return mode === "decrypt" ? "decrypt" : "encrypt";
}

function renderRingGlyphs(chars, className, offset = 0) {
  return [...chars].map((char, index) => {
    const angle = offset + (index * 360) / chars.length;

    return (
      <span
        key={`${className}-${char}-${index}`}
        className={className}
        style={{
          transform: `rotate(${angle}deg) translateY(calc(var(--enigma-ring-radius) * -1)) rotate(${-angle}deg)`
        }}
      >
        {char}
      </span>
    );
  });
}

function CipherWheel({ meta = null, spinTick = 0 }) {
  const wheelMode = resolveWheelMode(meta);
  const modeDirection = wheelMode === "encrypt" ? -1 : 1;
  const [isBurstSpinning, setIsBurstSpinning] = useState(false);
  const burstRotation = useMemo(() => resolveBurstRotation(meta?.shift), [meta?.shift]);

  useEffect(() => {
    if (spinTick < 1) {
      return undefined;
    }

    setIsBurstSpinning(false);
    const frame = window.requestAnimationFrame(() => {
      setIsBurstSpinning(true);
    });
    const timer = window.setTimeout(() => {
      setIsBurstSpinning(false);
    }, BURST_SPIN_DURATION_MS);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [spinTick, burstRotation]);

  const burstClass = isBurstSpinning ? " is-burst" : "";
  const wheelClass = `enigma-wheel is-mode-${wheelMode}${burstClass}`;

  return (
    <section className="enigma-center" aria-label="Cipher visualization">
      <div className={wheelClass} aria-hidden="true">
        <div
          className={`enigma-wheel-ring enigma-wheel-ring-outer${burstClass}`}
          style={{ "--enigma-burst-rotation": `${modeDirection * burstRotation}deg` }}
        >
          {renderRingGlyphs(OUTER_RING, "enigma-ring-char")}
        </div>
        <div
          className={`enigma-wheel-ring enigma-wheel-ring-inner${burstClass}`}
          style={{ "--enigma-burst-rotation": `${Math.round(modeDirection * -burstRotation * 1.2)}deg` }}
        >
          {renderRingGlyphs(INNER_RING, "enigma-ring-char is-inner", 8)}
        </div>
        <div className="enigma-wheel-axis" />
        <div className="enigma-wheel-core">
          <span>E</span>
        </div>
        <div className="enigma-wheel-pointer" />
      </div>
    </section>
  );
}


export default CipherWheel;
