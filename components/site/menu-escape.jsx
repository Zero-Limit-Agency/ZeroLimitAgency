"use client";
import { useEffect } from "react";

// Accessibilité du menu mobile (<details> natif) : Échap ferme le menu et rend le focus au bouton ; un clic hors du menu le ferme.
export function MenuEscape() {
  useEffect(() => {
    const menu = document.querySelector("details.zl-menu");
    if (!menu) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary")?.focus(); }
    };
    const onClick = (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("click", onClick); };
  }, []);
  return null;
}
