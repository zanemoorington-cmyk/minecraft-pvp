import { useEffect, useState } from "react";

const KEY = "pvp-copy";

export function EditText() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const root = document.getElementById("copy-root");
    if (!root) return;
    const nodes = [...root.querySelectorAll("h1, h2, p, span.font-pixel")].filter(
      (el) => !el.closest("[data-live]") && !el.querySelector("a, button"),
    );
    for (const node of nodes) {
      const el = node as HTMLElement;
      if (!el.dataset.k) {
        const raw = el.textContent ?? "";
        el.dataset.k = [...raw].reduce((hash, char) => (hash * 33 + char.charCodeAt(0)) >>> 0, 7).toString(36);
      }
      const saved = localStorage.getItem(`${KEY}:${el.dataset.k}`);
      if (saved != null) el.textContent = saved;
      el.contentEditable = on ? "true" : "false";
      el.classList.toggle("copy-on", on);
      el.onblur = () => localStorage.setItem(`${KEY}:${el.dataset.k}`, el.textContent ?? "");
    }
  }, [on]);

  function reset() {
    const root = document.getElementById("copy-root");
    if (!root) return;
    for (const el of root.querySelectorAll("[data-k]")) {
      localStorage.removeItem(`${KEY}:${el.getAttribute("data-k")}`);
    }
    window.location.reload();
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex gap-2">
      <button type="button" className="btn shadow-none" onClick={() => setOn((value) => !value)}>
        {on ? "Done" : "Edit text"}
      </button>
      {on ? (
        <button type="button" className="btn-ghost bg-ink" onClick={reset}>
          Reset
        </button>
      ) : null}
    </div>
  );
}
