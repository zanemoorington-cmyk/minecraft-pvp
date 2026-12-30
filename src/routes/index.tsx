import { useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArmorLab, CooldownLab, CritLab, KnockbackLab, ShieldLab, WeaponDrill } from "@/components/labs";
import { EditText } from "@/components/edit-text";

export const Route = createFileRoute("/")({ component: Home });

const NAV = [
  { href: "#footage", label: "Hits" },
  { href: "#editions", label: "Editions" },
  { href: "#cooldown", label: "Cooldown" },
  { href: "#crits", label: "Crits" },
  { href: "#knockback", label: "Knockback" },
  { href: "#armor", label: "Armor" },
  { href: "#shields", label: "Shields" },
  { href: "#spear", label: "Spear" },
  { href: "#mace", label: "Mace" },
];

const EDITIONS = [
  {
    topic: "Cooldown",
    java: "Early swings deal about 20% damage. A diamond sword needs about 0.6s. An axe needs 1s and hits harder.",
    bedrock: "No cooldown. Each click is full damage. Axes are weaker than swords because of that.",
  },
  {
    topic: "Crits",
    java: "Falling, bar near full, and not sprinting. Sprint replaces the crit with knockback.",
    bedrock: "You can crit and sprint-knock on the same hit.",
  },
  {
    topic: "Sweep",
    java: "A charged sword, on the ground and not a crit, hits anyone beside the target for 1.",
    bedrock: "No sweep. Sweeping Edge does not exist.",
  },
  {
    topic: "Shields",
    java: "Right-click to block. An axe disables it for 5 seconds. Attacking does not lower it.",
    bedrock: "Sneak to block. A blocked hit knocks the attacker back. Attacking lowers the shield.",
  },
  {
    topic: "Air",
    java: "A player already in the air does not get extra upward knockback.",
    bedrock: "Hits launch an airborne player higher.",
  },
  {
    topic: "Damage",
    java: "The number on the weapon is the hit.",
    bedrock: "Most weapons deal 1 more than Java. Tridents and maces do not.",
  },
] as const;

const CLIPS = [
  {
    src: "/art/melee.mp4",
    poster: "/art/melee-poster.jpg",
    kicker: "SWORD · SWING",
    caption:
      "A normal swing. No sweep, no crit particles, no extra knockback.",
    wiki: "https://minecraft.wiki/w/File:Melee_attack.gif",
  },
  {
    src: "/art/sweep.mp4",
    poster: "/art/sweep-poster.jpg",
    kicker: "SWORD · SWEEP",
    caption:
      "Full charge, on the ground, not a crit. The arc hits anyone beside the target for 1.",
    wiki: "https://minecraft.wiki/w/File:Sword_sweep_attack.gif",
  },
  {
    src: "/art/crit-hit.mp4",
    poster: "/art/crit-hit-poster.jpg",
    kicker: "SWORD · CRIT",
    caption:
      "Falling, bar near full, not sprinting. Stars mean 1.5× damage.",
    wiki: "https://minecraft.wiki/w/File:Sword_critical_hit.gif",
  },
  {
    src: "/art/sprint-knock.mp4",
    poster: "/art/sprint-knock-poster.jpg",
    kicker: "SWORD · SPRINT",
    caption:
      "Sprinting on the hit. You get knockback instead of a crit.",
    wiki: "https://minecraft.wiki/w/File:Sword_sprint_knockback_attack.gif",
  },
  {
    src: "/art/crush-give.mp4",
    poster: "/art/crush-give-poster.jpg",
    kicker: "AXE · YOU HIT",
    caption:
      "Axe into a raised shield. Disabled for 5 seconds.",
    wiki: "https://minecraft.wiki/w/File:Crushing_blow_(inflicting).gif",
  },
  {
    src: "/art/crush-take.mp4",
    poster: "/art/crush-take-poster.jpg",
    kicker: "AXE · YOU BLOCK",
    caption:
      "Same hit, from the blocker. The shield drops for 5 seconds.",
    wiki: "https://minecraft.wiki/w/File:Crushing_blow_(receiving).gif",
  },
  {
    src: "/art/spear-charge.mp4",
    poster: "/art/spear-charge-poster.jpg",
    kicker: "SPEAR · CHARGE",
    caption:
      "Hold, then release. Faster closing speed means more damage.",
    wiki: "https://minecraft.wiki/w/File:Charge_attack.gif",
  },
  {
    src: "/art/mace-wind.mp4",
    poster: "/art/mace-wind-poster.jpg",
    kicker: "MACE · WIND",
    caption:
      "Wind charge launches you. The smash damage comes from how far you fell.",
    wiki: "https://minecraft.wiki/w/File:Mace_wind_charge.gif",
  },
] as const;

function GameClip({
  src,
  poster,
  kicker,
  caption,
  wiki,
  hit,
}: {
  src: string;
  poster: string;
  kicker: string;
  caption: string;
  wiki: string;
  hit?: { from: number; until: number; label: string };
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  function swing() {
    const video = videoRef.current;
    if (!video || !hit) return;
    const stop = hit.until;
    const watch = () => {
      if (video.currentTime >= stop) {
        video.pause();
        video.removeEventListener("timeupdate", watch);
      }
    };
    const begin = () => {
      video.addEventListener("timeupdate", watch);
      void video.play();
    };
    if (Math.abs(video.currentTime - hit.from) < 0.04) begin();
    else {
      video.addEventListener("seeked", begin, { once: true });
      video.currentTime = hit.from;
    }
  }

  return (
    <figure className="border-2 border-mid bg-ink">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={!hit}
        muted
        loop={!hit}
        playsInline
        controls={!hit}
        preload="auto"
        className="aspect-video w-full bg-rich object-cover"
      />
      {hit ? (
        <button type="button" className="btn m-4 hover:bg-vanilla-bright" onClick={swing}>
          {hit.label}
        </button>
      ) : null}
      <figcaption className="px-4 py-3">
        <p className="font-pixel text-xs tracking-widest text-lime">{kicker}</p>
        <p className="mt-2 text-sm leading-relaxed text-cream">{caption}</p>
        <a href={wiki} className="mt-2 inline-block text-xs text-muted underline" target="_blank" rel="noreferrer">
          Minecraft Wiki
        </a>
      </figcaption>
    </figure>
  );
}

function Home() {
  return (
    <div id="copy-root" className="min-h-screen bg-canvas text-cream">
      <header className="sticky top-0 z-20 border-b-2 border-mid bg-ink">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 md:px-8">
          <a href="#top" className="shrink-0 leading-none">
            <span className="block font-pixel text-xs text-lime">MINECRAFT</span>
            <span className="mt-1 block font-pixel text-xs text-cream">PVP</span>
          </a>
          <nav className="flex flex-1 gap-1 overflow-x-auto">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="shrink-0 px-3 py-3 text-xs font-extrabold tracking-widest text-cream uppercase hover:text-lime"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a href="#cooldown" className="btn hidden shrink-0 hover:bg-vanilla-bright sm:inline-flex">
            Play
          </a>
        </div>
      </header>

      <section id="top" className="relative min-h-[78vh] overflow-hidden bg-rich">
        <video
          src="/art/crit-hit.mp4"
          poster="/art/crit-hit-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 hero-scrim" />
        <div className="relative mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-end px-5 pt-24 pb-14 md:px-8">
          <p className="font-pixel text-xs tracking-widest text-lime">REAL JAVA FOOTAGE</p>
          <h1 className="mt-4 max-w-3xl font-pixel text-xl leading-relaxed text-white sm:text-3xl md:text-4xl">
            Hit timing. Not click speed.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream">
            The background is a real Java crit. Wait for the weapon. Fall to crit. Sprint to launch.
          </p>
          <a href="#footage" className="btn mt-8 w-fit hover:bg-vanilla-bright">
            See every hit
          </a>
        </div>
      </section>

      <section id="footage" className="scroll-mt-20 bg-ink">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
          <p className="font-pixel text-xs tracking-widest text-lime">FROM THE GAME</p>
          <h2 className="mt-3 font-pixel text-lg leading-relaxed text-cream sm:text-2xl md:text-3xl">
            Eight real Java attacks
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream">
            Minecraft Wiki footage. Sword, then axe, then spear and mace.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {CLIPS.map((clip) => (
              <GameClip key={clip.src} {...clip} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-canvas">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:px-8 md:py-20">
          <div>
            <p className="font-pixel text-xs tracking-widest text-lime">THE SPLIT</p>
            <h2 className="mt-3 font-pixel text-lg leading-relaxed text-cream sm:text-2xl md:text-3xl">Two combat systems</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-cream">
              <p>
                Java 1.9+ cuts early hits to about 20% damage. 1.8 still rewards fast clicking. Bedrock has
                no cooldown, so axes are weaker there. This page is current Java.
              </p>
            </div>
          </div>
          <img
            src="/art/sword.jpg"
            alt="A cyan crystal sword standing on dark soil cubes"
            className="h-72 w-full border-2 border-mid object-cover sm:h-96"
          />
        </div>
      </section>

      </section>

      <section id="editions" className="scroll-mt-20 bg-ink">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
          <p className="font-pixel text-xs tracking-widest text-lime">EDITIONS</p>
          <h2 className="mt-3 font-pixel text-lg leading-relaxed text-cream sm:text-2xl md:text-3xl">
            Java and Bedrock
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream">
            Same weapons. The fight under them is not the same. This page plays current Java. Old 1.8
            servers still reward fast clicking, like Bedrock.
          </p>
          <div className="mt-8 grid gap-3">
            {EDITIONS.map((row) => (
              <div key={row.topic} className="grid gap-3 border-2 border-mid bg-surface p-4 md:grid-cols-2">
                <p className="font-pixel text-xs tracking-widest text-lime md:col-span-2">{row.topic}</p>
                <p className="text-base leading-relaxed text-cream">
                  <span className="font-extrabold text-white">Java. </span>
                  {row.java}
                </p>
                <p className="text-base leading-relaxed text-cream">
                  <span className="font-extrabold text-white">Bedrock. </span>
                  {row.bedrock}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">
            <a className="underline" href="https://minecraft.wiki/w/Combat">
              Minecraft Wiki
            </a>
          </p>
        </div>
      </section>

      <section id="cooldown" className="scroll-mt-20 bg-surface">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-16 md:grid-cols-2 md:px-8 md:py-20">
          <div>
            <p className="font-pixel text-xs tracking-widest text-lime">01 — TIMING</p>
            <h2 className="mt-3 font-pixel text-lg leading-relaxed text-cream sm:text-2xl md:text-3xl">Attack cooldown</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-cream">
              <p>
                Early swings are weak. Damage is 0.2 + charge² × 0.8, so the end of the bar matters most.
                Diamond sword: 7 damage, about 0.6s. Diamond axe: 9 damage, 1s. Crits and sprint hits need
                about 85% charge.
              </p>
            </div>
          </div>
          <CooldownLab />
        </div>
      </section>

      <section id="crits" className="scroll-mt-20 bg-canvas">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-16 md:grid-cols-2 md:px-8 md:py-20">
          <div>
            <p className="font-pixel text-xs tracking-widest text-lime">02 — FALLING</p>
            <h2 className="mt-3 font-pixel text-lg leading-relaxed text-cream sm:text-2xl md:text-3xl">Critical hits</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-cream">
              <p>
                Hit while falling, bar near full, not sprinting. That is 1.5× damage, shown by the stars.
                Sprinting replaces the crit with knockback. Water, ladders, riding, and Slow Falling also
                block it.
              </p>
            </div>
          </div>
          <CritLab />
        </div>
      </section>

      <section className="relative h-72 overflow-hidden bg-rich sm:h-[28rem]">
        <video
          src="/art/sprint-knock.mp4"
          poster="/art/sprint-knock-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 hero-scrim" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-5 pb-8 md:px-8">
          <p className="font-pixel text-xs tracking-widest text-lime">REAL HIT</p>
          <p className="mt-3 max-w-xl text-lg font-bold text-white sm:text-2xl">
            Sprint knockback. Running is what launches them.
          </p>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-cream sm:text-base">
            A crit does not add this. Sprint does. Clip from the Minecraft Wiki.
          </p>
        </div>
      </section>

      <section id="knockback" className="scroll-mt-20 bg-surface">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-16 md:grid-cols-2 md:px-8 md:py-20">
          <div>
            <p className="font-pixel text-xs tracking-widest text-lime">03 — SPACE</p>
            <h2 className="mt-3 font-pixel text-lg leading-relaxed text-cream sm:text-2xl md:text-3xl">Knockback</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-cream">
              <p>
                Sprint hits launch the target. Crits do not. Tap W off and on before each click to keep the
                shove. Full netherite cuts knockback by 40%.
              </p>
            </div>
          </div>
          <KnockbackLab />
        </div>
      </section>

      <section id="armor" className="scroll-mt-20 bg-canvas">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-16 md:grid-cols-2 md:px-8 md:py-20">
          <div>
            <p className="font-pixel text-xs tracking-widest text-lime">04 — GEAR</p>
            <h2 className="mt-3 font-pixel text-lg leading-relaxed text-cream sm:text-2xl md:text-3xl">Armor</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-cream">
              <p>
                Full diamond or netherite is 20 armor. Protection reduces most hits. Blast Protection is for
                crystals and beds, and it cannot share a piece with Protection. The slider skips toughness.
              </p>
            </div>
          </div>
          <ArmorLab />
        </div>
      </section>

      <section id="shields" className="scroll-mt-20 bg-surface">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-16 md:grid-cols-2 md:px-8 md:py-20">
          <div>
            <p className="font-pixel text-xs tracking-widest text-lime">05 — BLOCK</p>
            <h2 className="mt-3 font-pixel text-lg leading-relaxed text-cream sm:text-2xl md:text-3xl">Shields and axes</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-cream">
              <p>
                Shields block the front, after about 0.25s. An axe disables the shield for 5 seconds, even
                on a weak swing. Then swords land.
              </p>
            </div>
          </div>
          <ShieldLab />
        </div>
      </section>

      <section id="spear" className="scroll-mt-20 bg-canvas">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-16 md:grid-cols-2 md:px-8 md:py-20">
          <div>
            <p className="font-pixel text-xs tracking-widest text-lime">06 — REACH</p>
            <h2 className="mt-3 font-pixel text-lg leading-relaxed text-cream sm:text-2xl md:text-3xl">Spear charge</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-cream">
              <p>
                A jab is only 1–5 damage. Hold and release to charge. Damage scales with closing speed.
                Sprint, a horse, or Lunge is what makes it hit hard.
              </p>
            </div>
          </div>
          <div>
            <WeaponDrill
              weapon="spear"
              poster="/art/spear-charge-poster.jpg"
              label="Charge"
              result="9 damage. Speed did the work."
            />
            <p className="mt-3 text-xs text-muted">
              <a className="underline" href="https://minecraft.wiki/w/File:Charge_attack.gif">
                Minecraft Wiki
              </a>
            </p>
          </div>
        </div>
      </section>

      <section id="mace" className="scroll-mt-20 bg-surface">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-16 md:grid-cols-2 md:px-8 md:py-20">
          <div>
            <p className="font-pixel text-xs tracking-widest text-lime">07 — FALL</p>
            <h2 className="mt-3 font-pixel text-lg leading-relaxed text-cream sm:text-2xl md:text-3xl">Mace and wind charge</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-cream">
              <p>
                Past 1.5 blocks, smash damage is +4 per block for the first 3, then +2, then +1. It also
                knocks nearby players back and cancels your fall. A wind charge launches you. Wind Burst
                chains the launch, but the next landing can still hurt.
              </p>
            </div>
          </div>
          <div>
            <WeaponDrill
              weapon="mace"
              poster="/art/mace-wind-poster.jpg"
              label="Smash"
              result="18 damage. Height did the work."
            />
            <p className="mt-3 text-xs text-muted">
              <a className="underline" href="https://minecraft.wiki/w/File:Mace_wind_charge.gif">
                Minecraft Wiki
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="bg-ink">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
          <p className="font-pixel text-xs tracking-widest text-lime">TOGETHER</p>
          <h2 className="mt-3 max-w-3xl font-pixel text-lg leading-relaxed text-cream sm:text-2xl md:text-3xl">
            One fight is all five at once
          </h2>
          <div className="mt-6 grid gap-6 text-base leading-relaxed text-cream md:grid-cols-3">
            <p>Full bar, then choose. Falling without sprint is a crit. Sprinting is knockback.</p>
            <p>Sword for rhythm and a shield. Axe to break that shield. Netherite if knockback loses the fight.</p>
            <p>Spear charge scales with speed. Mace smash scales with height.</p>
          </div>
        </div>
      </section>

      <footer className="border-t-2 border-mid bg-rich">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-muted md:px-8">
          <p className="font-pixel text-xs text-lime">MINECRAFT PVP</p>
          <p>
            Java combat, shortened. Clips from the{" "}
            <a className="underline" href="https://minecraft.wiki/w/Melee_attack">
              Minecraft Wiki
            </a>
            . Not an official Mojang site.
          </p>
        </div>
      </footer>
      <EditText />
    </div>
  );
}
