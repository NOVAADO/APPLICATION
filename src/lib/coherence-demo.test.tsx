import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { GAME_CTA_LABEL, GAME_URL, PROMO_THRESHOLD } from "@/lib/demo";
import { GamePromoCard } from "@/components/GamePromoCard";
import {
  DemoCompletionCard,
  VIEWED_CARDS_KEY,
} from "@/components/DemoCompletionCard";
import { STORAGE_KEYS } from "@/lib/constants";

/**
 * Décision du 23 décembre 2026 : la démonstration est autonome.
 * Elle ne mentionne ni campagne de financement, ni Pass, ni prix.
 */
const INTERDITS: [string, RegExp][] = [
  ["La Ruche", /la\s*ruche/i],
  ["Pass Éclipse", /pass[\s-]*[ée]clipse/i],
  ["déverrouillage de cartes", /déverrouille|premiumCode/i],
  ["prix", /\d+[.,]\d{2}\s*\$/],
  ["52 cartes", /\b52\s+cartes/i],
  ["ancienne image de partage", /og-eclipse(-v2)?\.png/],
];

function fichiers(dossier: string): string[] {
  return readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
    const chemin = join(dossier, e.name);
    if (e.isDirectory()) return fichiers(chemin);
    return /\.(tsx?|json|css)$/.test(e.name) && !/\.test\.tsx?$/.test(e.name)
      ? [chemin]
      : [];
  });
}

describe("Cohérence de la démonstration", () => {
  const sources = [...fichiers("src"), "public/manifest.json"];

  it.each(INTERDITS)("ne contient pas : %s", (_nom, motif) => {
    const trouves = sources.filter((f) => motif.test(readFileSync(f, "utf8")));
    expect(trouves).toEqual([]);
  });

  it("mène au site officiel, sans suivi de provenance", () => {
    expect(GAME_URL).toBe("https://www.novaado.ca");
    expect(GAME_CTA_LABEL).toBe("Découvrir le jeu");
  });

  it("utilise l'image de partage approuvée, au bon format", () => {
    const layout = readFileSync("src/app/layout.tsx", "utf8");
    expect(layout.match(/\/og-eclipse-49-cartes\.png/g)).toHaveLength(2);
    expect(existsSync("public/og-eclipse-49-cartes.png")).toBe(true);
    const png = readFileSync("public/og-eclipse-49-cartes.png");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  it("conserve l'identité technique de la PWA", () => {
    const m = JSON.parse(readFileSync("public/manifest.json", "utf8"));
    expect(m).toMatchObject({
      name: "Éclipse - NOVA ADO",
      short_name: "Éclipse",
      start_url: "/",
      scope: "/",
      display: "standalone",
    });
    expect(m.icons).toHaveLength(2);
    expect(m.categories).not.toContain("health");
  });

  it("garde l'invitation discrète après quelques cartes", async () => {
    localStorage.setItem(
      STORAGE_KEYS.HISTORY,
      JSON.stringify(Array(PROMO_THRESHOLD).fill({}))
    );
    render(<GamePromoCard />);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Découvrir le jeu" })
    ).toBeInTheDocument();
  });

  it("garde l'encadré de fin de démonstration", async () => {
    localStorage.setItem(
      VIEWED_CARDS_KEY,
      JSON.stringify(["a", "b", "c", "d", "e"])
    );
    render(<DemoCompletionCard />);
    expect(
      await screen.findByText(/49 cartes pour faire pause\./)
    ).toBeInTheDocument();
  });
});
