import { useEffect, useRef, useState } from "react";

const WEAPONS = {
  sword: { name: "Diamond sword", dmg: 7, aps: 1.6 },
  axe: { name: "Diamond axe", dmg: 9, aps: 1.0 },
} as const;

type WeaponId = keyof typeof WEAPONS;
type SwingKind = "idle" | "weak" | "full" | "crit" | "sprint" | "axe" | "block";

function thud(kind: SwingKind) {
  if (kind === "idle" || kind === "block") return;
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.value = kind === "crit" || kind === "axe" ? 92 : kind === "sprint" ? 70 : 120;
  gain.gain.setValueAtTime(0.045, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.08);
  osc.onended = () => void ctx.close();
}

function WeaponSvg({ weapon }: { weapon: "sword" | "axe" | "spear" | "mace" }) {
  if (weapon === "axe") {
    return (
      <svg viewBox="0 0 64 64" className="h-40 w-40 drop-shadow-[4px_6px_0_#000]">
        <rect x="30" y="18" width="6" height="40" fill="#6b4423" stroke="#000" strokeWidth="2" />
        <rect x="14" y="6" width="28" height="16" fill="#5eead4" stroke="#000" strokeWidth="2" />
        <rect x="18" y="10" width="8" height="4" fill="#fff" />
      </svg>
    );
  }
  if (weapon === "spear") {
    return (
      <svg viewBox="0 0 64 64" className="h-48 w-48 drop-shadow-[4px_6px_0_#000]">
        <rect x="30" y="16" width="4" height="44" fill="#6b4423" stroke="#000" strokeWidth="2" />
        <polygon points="32,2 42,20 22,20" fill="#5eead4" stroke="#000" strokeWidth="2" />
      </svg>
    );
  }
  if (weapon === "mace") {
    return (
      <svg viewBox="0 0 64 64" className="h-40 w-40 drop-shadow-[4px_6px_0_#000]">
        <rect x="30" y="22" width="6" height="36" fill="#6b4423" stroke="#000" strokeWidth="2" />
        <rect x="16" y="6" width="32" height="20" fill="#8a8a8a" stroke="#000" strokeWidth="2" />
        <rect x="20" y="10" width="6" height="4" fill="#fff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="h-48 w-48 drop-shadow-[4px_6px_0_#000]">
      <polygon points="18,6 40,28 34,34 12,12" fill="#7ee7f7" stroke="#000" strokeWidth="2" />
      <polygon points="22,8 30,16 26,18 18,10" fill="#fff" opacity="0.85" />
      <rect x="36" y="34" width="7" height="14" fill="#6b4423" stroke="#000" strokeWidth="2" />
    </svg>
  );
}

export function HitScene({
  poster,
  weapon,
  token,
  kind,
  knock,
  air,
  shield,
  dmg,
}: {
  poster: string;
  weapon: "sword" | "axe" | "spear" | "mace";
  token: number;
  kind: SwingKind;
  knock: number;
  air?: boolean;
  shield?: boolean;
  dmg?: string;
}) {
  useEffect(() => {
    if (token > 0) thud(kind);
  }, [token, kind]);

  const stars =
    kind === "crit" && token > 0
      ? [
          ["-18px", "-28px"],
          ["16px", "-22px"],
          ["-8px", "-40px"],
          ["22px", "-8px"],
        ]
      : [];

  return (
    <div className="relative mt-4 h-64 overflow-hidden border-2 border-mid bg-rich">
      <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-black/25" />
      <div
        className="absolute bottom-10 left-1/2"
        style={{
          transform: `translateX(calc(-50% + ${knock}px)) translateY(${air ? -34 : 0}px)`,
          transition: "transform 0.42s cubic-bezier(0.15, 0.85, 0.2, 1)",
        }}
      >
        <div className={token && kind !== "block" && kind !== "idle" ? "brightness-125" : ""}>
          <div className="mx-auto h-9 w-9 border-2 border-black bg-[#e0ac69]" />
          <div className="relative mx-auto -mt-0.5 h-10 w-9 border-2 border-black bg-[#3c8527]">
            {shield ? <span className="absolute -left-6 top-0 h-10 w-6 border-2 border-black bg-[#c4a574]" /> : null}
          </div>
          <div className="mx-auto flex w-9">
            <span className="h-5 w-4 border-2 border-black bg-[#2c3e8c]" />
            <span className="h-5 w-4 border-2 border-black bg-[#2c3e8c]" />
          </div>
        </div>
        {stars.map(([dx, dy]) => (
          <span
            key={`${token}-${dx}`}
            className="spark absolute top-0 left-3 text-lg text-gold"
            style={{ ["--dx" as string]: dx, ["--dy" as string]: dy }}
          >
            ✦
          </span>
        ))}
      </div>
      {token > 0 && dmg ? (
        <span
          key={token}
          className={`dmg-pop absolute top-8 left-1/2 font-pixel text-sm ${kind === "crit" ? "text-gold" : kind === "block" ? "text-danger" : "text-white"}`}
        >
          {dmg}
        </span>
      ) : null}
      <div key={token} className={`arm-swing absolute right-1 bottom-0 ${token ? `go-${kind}` : ""}`}>
        <WeaponSvg weapon={weapon} />
      </div>
    </div>
  );
}

function multiplier(charge: number) {
  const c = charge / 100;
  return Math.max(0.2, Math.min(1, 0.2 + c * c * 0.8));
}

export function CooldownLab() {
  const [weapon, setWeapon] = useState<WeaponId>("sword");
  const [charge, setCharge] = useState(0);
  const [line, setLine] = useState("Wait for green, then swing.");
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState(0);
  const [kind, setKind] = useState<SwingKind>("idle");
  const [shown, setShown] = useState("");
  const chargeRef = useRef(0);
  const weaponRef = useRef<WeaponId>("sword");

  useEffect(() => {
    weaponRef.current = weapon;
  }, [weapon]);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const aps = WEAPONS[weaponRef.current].aps;
      chargeRef.current = Math.min(100, chargeRef.current + aps * 100 * dt);
      setCharge(chargeRef.current);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  function pick(next: WeaponId) {
    setWeapon(next);
    weaponRef.current = next;
    chargeRef.current = 0;
    setCharge(0);
    setLine(`${WEAPONS[next].name}. ${WEAPONS[next].dmg} damage when full.`);
    setReady(false);
  }

  function attack() {
    const spec = WEAPONS[weaponRef.current];
    const now = chargeRef.current;
    const dmg = spec.dmg * multiplier(now);
    const charged = now >= 84.8;
    setReady(charged);
    const next: SwingKind = weaponRef.current === "axe" ? "axe" : charged ? "full" : "weak";
    setKind(next);
    setShown(dmg.toFixed(1));
    setToken((n) => n + 1);
    setLine(
      charged
        ? `${dmg.toFixed(1)} damage. Charged enough for a crit or a sprint hit.`
        : `${dmg.toFixed(1)} damage. A full ${spec.name.toLowerCase()} hit is ${spec.dmg}.`,
    );
    chargeRef.current = 0;
    setCharge(0);
  }

  const pct = Math.round(charge);

  return (
    <div data-live className="border-2 border-mid bg-ink p-5">
      <p className="font-pixel text-xs tracking-widest text-lime">TRY IT</p>
      <HitScene
        poster="/art/melee-poster.jpg"
        weapon={weapon}
        token={token}
        kind={kind}
        knock={kind === "full" ? 36 : kind === "axe" ? 22 : 12}
        dmg={shown}
      />
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => pick("sword")} className={weapon === "sword" ? "btn" : "btn-ghost"}>
          Sword
        </button>
        <button type="button" onClick={() => pick("axe")} className={weapon === "axe" ? "btn" : "btn-ghost"}>
          Axe
        </button>
      </div>
      <div className="relative mt-5 h-9 border-2 border-mid bg-rich">
        <div
          className="h-full"
          style={{
            width: `${charge}%`,
            background:
              charge >= 84.8 ? "var(--color-lime)" : charge >= 50 ? "var(--color-gold)" : "var(--color-danger)",
          }}
        />
        <span className="absolute inset-0 flex items-center justify-center font-sans text-sm font-extrabold text-white tabular-nums">
          {pct}%
        </span>
      </div>
      <p className="mt-2 text-sm text-muted">
        {WEAPONS[weapon].name} · {WEAPONS[weapon].dmg} damage · {WEAPONS[weapon].aps} attacks / second
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn hover:bg-vanilla-bright" onClick={attack}>
          Attack
        </button>
        <button
          type="button"
          className="btn-ghost hover:bg-lime hover:text-ink"
          onClick={() => {
            chargeRef.current = 100;
            setCharge(100);
          }}
        >
          Fill bar
        </button>
      </div>
      <p className={`mt-4 text-lg font-bold ${ready ? "text-lime" : "text-gold"}`}>{line}</p>
    </div>
  );
}

export function CritLab() {
  const [sprint, setSprint] = useState(false);
  const [line, setLine] = useState("Jump, then hit on the way down.");
  const [good, setGood] = useState(false);
  const [air, setAir] = useState(false);
  const [token, setToken] = useState(0);
  const [kind, setKind] = useState<SwingKind>("idle");
  const falling = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const id of timers.current) window.clearTimeout(id);
    };
  }, []);

  function jump() {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
    falling.current = false;
    setAir(true);
    timers.current.push(
      window.setTimeout(() => {
        setAir(false);
        falling.current = true;
        timers.current.push(
          window.setTimeout(() => {
            falling.current = false;
          }, 460),
        );
      }, 300),
    );
  }

  function hit() {
    if (sprint) {
      setKind("sprint");
      setToken((n) => n + 1);
      setGood(false);
      setLine("Sprinting. Knockback, not a crit.");
      return;
    }
    if (!falling.current) {
      setKind("weak");
      setToken((n) => n + 1);
      setGood(false);
      setLine("Not falling. Jump, then hit on the way down.");
      return;
    }
    setKind("crit");
    setToken((n) => n + 1);
    setGood(true);
    setLine("Critical hit. 10.5 damage.");
  }

  return (
    <div data-live className="border-2 border-mid bg-ink p-5">
      <p className="font-pixel text-xs tracking-widest text-lime">TRY IT</p>
      <HitScene
        poster="/art/crit-hit-poster.jpg"
        weapon="sword"
        token={token}
        kind={kind}
        knock={kind === "sprint" ? 56 : 14}
        air={air}
        dmg={kind === "crit" ? "10.5" : token ? "7" : ""}
      />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="btn hover:bg-vanilla-bright" onClick={jump}>
          Jump
        </button>
        <button type="button" className="btn hover:bg-vanilla-bright" onClick={hit}>
          Hit
        </button>
        <label className="ml-1 flex min-h-12 items-center gap-2 text-sm font-bold text-cream">
          <input
            type="checkbox"
            checked={sprint}
            onChange={(event) => setSprint(event.target.checked)}
            className="size-5 accent-vanilla"
          />
          Sprinting
        </label>
      </div>
      <p className={`mt-4 text-lg font-bold ${good ? "text-lime" : "text-gold"}`}>{line}</p>
    </div>
  );
}

export function KnockbackLab() {
  const [netherite, setNetherite] = useState(false);
  const [line, setLine] = useState("Hit them.");
  const [big, setBig] = useState(false);
  const [token, setToken] = useState(0);
  const [kind, setKind] = useState<SwingKind>("idle");
  const [knock, setKnock] = useState(0);

  function hit(sprint: boolean) {
    const resist = netherite ? 0.4 : 0;
    const push = (sprint ? 46 : 16) * (1 - resist);
    setKind(sprint ? "sprint" : "weak");
    setKnock((current) => Math.min(96, current + push));
    setToken((n) => n + 1);
    setBig(sprint && !netherite);
    if (netherite && sprint) setLine("Sprint hit. Netherite cut 40% of it.");
    else if (sprint) setLine("Sprint hit. They fly.");
    else if (netherite) setLine("Normal hit, shortened by netherite.");
    else setLine("Normal hit. A short nudge.");
  }

  return (
    <div data-live className="border-2 border-mid bg-ink p-5">
      <p className="font-pixel text-xs tracking-widest text-lime">TRY IT</p>
      <HitScene
        poster="/art/sprint-knock-poster.jpg"
        weapon="sword"
        token={token}
        kind={kind}
        knock={knock}
        dmg={token ? "7" : ""}
      />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="btn-ghost hover:bg-lime hover:text-ink" onClick={() => hit(false)}>
          Normal
        </button>
        <button type="button" className="btn hover:bg-vanilla-bright" onClick={() => hit(true)}>
          Sprint hit
        </button>
        <button
          type="button"
          className="btn-ghost hover:bg-lime hover:text-ink"
          onClick={() => {
            setKnock(0);
            setLine("Reset.");
            setBig(false);
          }}
        >
          Reset
        </button>
        <label className="flex min-h-12 items-center gap-2 text-sm font-bold text-cream">
          <input
            type="checkbox"
            checked={netherite}
            onChange={(event) => setNetherite(event.target.checked)}
            className="size-5 accent-vanilla"
          />
          Full netherite
        </label>
      </div>
      <p className={`mt-4 text-lg font-bold ${big ? "text-lime" : "text-gold"}`}>{line}</p>
    </div>
  );
}

const ARMOR_POINTS: Record<string, number> = {
  none: 0,
  iron: 3.75,
  diamond: 5,
  netherite: 5,
};

export function ArmorLab() {
  const [type, setType] = useState("diamond");
  const [pieces, setPieces] = useState(4);
  const [prot, setProt] = useState(4);
  const [incoming, setIncoming] = useState(10);

  const points = (ARMOR_POINTS[type] ?? 0) * pieces;
  const protBonus = Math.min(0.72, prot * pieces * 0.035);
  const reduction = Math.min(0.8, (points / 25) * 0.75 + protBonus);
  const taken = Math.max(type === "none" && prot === 0 ? incoming : 0.5, incoming * (1 - reduction));

  return (
    <div data-live className="border-2 border-mid bg-ink p-5">
      <p className="font-pixel text-xs tracking-widest text-lime">TRY IT</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold text-muted">
          Armor
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="mt-1 block w-full border-2 border-mid bg-surface px-3 py-3 text-base font-bold text-cream"
          >
            <option value="none">None</option>
            <option value="iron">Iron</option>
            <option value="diamond">Diamond</option>
            <option value="netherite">Netherite</option>
          </select>
        </label>
        <label className="text-sm font-bold text-muted">
          Incoming damage
          <input
            type="number"
            min={1}
            max={40}
            value={incoming}
            onChange={(event) => setIncoming(Number(event.target.value) || 1)}
            className="mt-1 block w-full border-2 border-mid bg-surface px-3 py-3 text-base font-bold text-cream tabular-nums"
          />
        </label>
        <label className="text-sm font-bold text-muted">
          Pieces · {pieces}
          <input
            type="range"
            min={0}
            max={4}
            value={pieces}
            onChange={(event) => setPieces(Number(event.target.value))}
            className="mt-3 block w-full accent-vanilla"
          />
        </label>
        <label className="text-sm font-bold text-muted">
          Protection · {prot}
          <input
            type="range"
            min={0}
            max={4}
            value={prot}
            onChange={(event) => setProt(Number(event.target.value))}
            className="mt-3 block w-full accent-vanilla"
          />
        </label>
      </div>
      <p className="mt-5 text-lg font-bold text-cream">
        About <span className="text-lime tabular-nums">{points.toFixed(1)}</span> armor points.
      </p>
      <p className="mt-1 text-2xl font-extrabold text-lime tabular-nums">
        {incoming} in → {taken.toFixed(1)} taken
      </p>
      <p className="mt-2 text-sm text-muted">Simplified. Real hits also use toughness.</p>
    </div>
  );
}

export function ShieldLab() {
  const [up, setUp] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [line, setLine] = useState("Raise the shield, then try both weapons.");
  const [token, setToken] = useState(0);
  const [kind, setKind] = useState<SwingKind>("idle");
  const [held, setHeld] = useState<"sword" | "axe">("sword");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  function sword() {
    setHeld("sword");
    if (disabled || !up) {
      setKind("full");
      setToken((n) => n + 1);
      setLine(disabled ? "Shield down for 5 seconds. Sword connects." : "Shield was lowered. Sword connects.");
      return;
    }
    setKind("block");
    setToken((n) => n + 1);
    setLine("Blocked. A sword cannot break a raised shield.");
  }

  function axe() {
    setHeld("axe");
    setKind("axe");
    setToken((n) => n + 1);
    if (up && !disabled) {
      setUp(false);
      setDisabled(true);
      setLine("Axe hit. Shield disabled for 5 seconds.");
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setDisabled(false);
        setLine("Shield recovered.");
      }, 5000);
      return;
    }
    setLine(disabled ? "Still disabled. Axe connects." : "Shield was lowered. Axe connects.");
  }

  const status = disabled ? "Disabled" : up ? "Raised" : "Lowered";
  const statusColor = disabled ? "text-danger" : up ? "text-lime" : "text-gold";

  return (
    <div data-live className="border-2 border-mid bg-ink p-5">
      <p className="font-pixel text-xs tracking-widest text-lime">TRY IT</p>
      <HitScene
        poster="/art/crush-give-poster.jpg"
        weapon={held}
        token={token}
        kind={kind}
        knock={kind === "block" ? 0 : 16}
        shield={up && !disabled}
        dmg={kind === "block" ? "0" : token ? (held === "axe" ? "9" : "7") : ""}
      />
      <p className={`mt-4 font-pixel text-sm ${statusColor}`}>Shield {status}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn hover:bg-vanilla-bright"
          disabled={disabled}
          onClick={() => {
            setUp(true);
            setLine("Blocking from the front.");
          }}
        >
          Raise
        </button>
        <button
          type="button"
          className="btn-ghost hover:bg-lime hover:text-ink"
          onClick={() => {
            setUp(false);
            setLine("Shield lowered.");
          }}
        >
          Lower
        </button>
        <button type="button" className="btn-ghost hover:bg-lime hover:text-ink" onClick={sword}>
          Sword
        </button>
        <button type="button" className="btn hover:bg-vanilla-bright" onClick={axe}>
          Axe
        </button>
      </div>
      <p className="mt-4 text-lg font-bold text-gold">{line}</p>
    </div>
  );
}

export function WeaponDrill({
  weapon,
  poster,
  label,
  result,
}: {
  weapon: "spear" | "mace";
  poster: string;
  label: string;
  result: string;
}) {
  const [token, setToken] = useState(0);
  return (
    <div data-live className="border-2 border-mid bg-ink p-5">
      <p className="font-pixel text-xs tracking-widest text-lime">TRY IT</p>
      <HitScene
        poster={poster}
        weapon={weapon}
        token={token}
        kind={token === 0 ? "idle" : weapon === "mace" ? "axe" : "sprint"}
        knock={token === 0 ? 0 : weapon === "mace" ? 18 : 44}
        air={weapon === "mace" && token > 0}
        dmg={token === 0 ? "" : weapon === "mace" ? "18" : "9"}
      />
      <button type="button" className="btn mt-4 hover:bg-vanilla-bright" onClick={() => setToken((n) => n + 1)}>
        {label}
      </button>
      <p className={`mt-4 text-lg font-bold ${token ? "text-lime" : "text-gold"}`}>{token ? result : "Press it."}</p>
    </div>
  );
}
