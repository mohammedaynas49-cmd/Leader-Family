"use client";
import { adminFetch } from "./admin-fetch";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type {
  CityItem,
  DonationTier,
  ImpactMetric,
  Milestone,
  Pillar,
  TransparencySlice,
} from "@/lib/types";
import { BilingualField } from "./AdminPrimitives";

export function ImpactPanel({
  metrics,
  pillars,
  transparency,
  milestones,
  cities,
  donationTiers,
  onUpdated,
  onNotify,
}: {
  metrics: ImpactMetric[];
  pillars: Pillar[];
  transparency: TransparencySlice[];
  milestones: Milestone[];
  cities: CityItem[];
  donationTiers: DonationTier[];
  onUpdated: (partial: {
    metrics: ImpactMetric[];
    pillars: Pillar[];
    transparency: TransparencySlice[];
    milestones: Milestone[];
    cities: CityItem[];
    donationTiers: DonationTier[];
  }) => void;
  onNotify: (type: "ok" | "error", message: string) => void;
}) {
  const [mList, setMList] = useState(metrics);
  const [pList, setPList] = useState(pillars);
  const [tList, setTList] = useState(transparency);
  const [msList, setMsList] = useState(milestones);
  const [cList, setCList] = useState(cities);
  const [dList, setDList] = useState(donationTiers);
  const [subTab, setSubTab] = useState<"metrics" | "pillars" | "transparency" | "milestones" | "cities" | "tiers">("metrics");
  const [saving, setSaving] = useState(false);

  const totalPct = tList.reduce((acc, s) => acc + Number(s.percentage || 0), 0);

  const handleSave = async () => {
    if (subTab === "transparency" && Math.round(totalPct) !== 100) {
      onNotify("error", `La répartition doit totaliser exactement 100 % (actuellement ${Math.round(totalPct)} %).`);
      return;
    }
    setSaving(true);
    try {
      const payload =
        subTab === "metrics"
          ? { metrics: mList }
          : subTab === "pillars"
            ? { pillars: pList }
            : subTab === "transparency"
              ? { transparency: tList }
              : subTab === "milestones"
                ? { milestones: msList }
                : subTab === "cities"
                  ? { cities: cList }
                  : { donationTiers: dList };

      const res = await adminFetch("/api/admin/impact", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        metrics?: ImpactMetric[];
        pillars?: Pillar[];
        transparency?: TransparencySlice[];
        milestones?: Milestone[];
        cities?: CityItem[];
        donationTiers?: DonationTier[];
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Erreur");
      onUpdated({
        metrics: json.metrics ?? mList,
        pillars: json.pillars ?? pList,
        transparency: json.transparency ?? tList,
        milestones: json.milestones ?? msList,
        cities: json.cities ?? cList,
        donationTiers: json.donationTiers ?? dList,
      });
      if (json.donationTiers) setDList(json.donationTiers);
      onNotify("ok", "Modifications enregistrées sur le site.");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-medium text-ink">
            Impact, transparence & repères
          </h2>
          <p className="mt-1 text-sm text-muted">
            Pilotez les chiffres clés, les 4 aides, la répartition financière (100 %), la frise chronologique, les villes et les paliers de don.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-fg hover:bg-primary-hover disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Enregistrement..." : "Enregistrer cette section"}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-line bg-surface p-1.5">
        {([
          ["metrics", "Chiffres clés"],
          ["pillars", "4 aides"],
          ["transparency", "Transparence (%)"],
          ["milestones", "Dates clés"],
          ["cities", "Villes"],
          ["tiers", "Paliers de don"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSubTab(key)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              subTab === key ? "bg-forest text-forest-fg" : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === "metrics" && (
        <div className="space-y-3">
          {mList.map((m, idx) => (
            <div key={m.id} className="card-warm space-y-3 p-4">
              <div className="flex items-center justify-between gap-3">
                <input
                  value={m.value}
                  onChange={(e) => {
                    const copy = [...mList];
                    copy[idx] = { ...m, value: e.target.value };
                    setMList(copy);
                  }}
                  placeholder="Ex. 4 280"
                  className="w-40 rounded-xl border border-line bg-bg/50 px-3 py-1.5 font-display text-xl font-semibold text-forest focus:border-gold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setMList(mList.filter((_, i) => i !== idx))}
                  className="rounded-full p-1.5 text-muted hover:text-primary"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <BilingualField
                label="Libellé"
                value={m.label}
                onChange={(v) => {
                  const copy = [...mList];
                  copy[idx] = { ...m, label: v };
                  setMList(copy);
                }}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setMList([...mList, { id: `m-${Date.now()}`, value: "0", label: { fr: "", ar: "" }, order: mList.length + 1 }])
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-gold px-4 py-2 text-xs font-semibold text-ink hover:bg-gold-soft/40"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter un chiffre
          </button>
        </div>
      )}

      {subTab === "pillars" && (
        <div className="space-y-4">
          {pList.map((p, idx) => (
            <div key={p.id} className="card-warm space-y-3 p-5">
              <div className="flex items-center justify-between">
                <input
                  value={p.number}
                  onChange={(e) => {
                    const copy = [...pList];
                    copy[idx] = { ...p, number: e.target.value };
                    setPList(copy);
                  }}
                  className="w-20 rounded-xl border border-line bg-bg/50 px-3 py-1.5 font-display text-xl font-semibold text-gold"
                />
                <button type="button" onClick={() => setPList(pList.filter((_, i) => i !== idx))} className="text-muted hover:text-primary">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <BilingualField label="Titre" value={p.title} onChange={(v) => { const c = [...pList]; c[idx] = { ...p, title: v }; setPList(c); }} />
              <BilingualField label="Description" multiline rows={2} value={p.description} onChange={(v) => { const c = [...pList]; c[idx] = { ...p, description: v }; setPList(c); }} />
            </div>
          ))}
        </div>
      )}

      {subTab === "transparency" && (
        <div className="space-y-4">
          <div className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${Math.round(totalPct) === 100 ? "border-forest/25 bg-forest/8 text-forest" : "border-primary/30 bg-primary/10 text-primary"}`}>
            Total actuel : {Math.round(totalPct)} % {Math.round(totalPct) === 100 ? "— Répartition valide ✓" : "— Doit totaliser exactement 100 %"}
          </div>
          {tList.map((s, idx) => (
            <div key={s.id} className="card-warm space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={s.color}
                    onChange={(e) => {
                      const c = [...tList];
                      c[idx] = { ...s, color: e.target.value };
                      setTList(c);
                    }}
                    className="h-9 w-12 cursor-pointer rounded-lg border border-line"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={s.percentage}
                      onChange={(e) => {
                        const c = [...tList];
                        c[idx] = { ...s, percentage: Number(e.target.value || 0) };
                        setTList(c);
                      }}
                      className="w-24 rounded-xl border border-line bg-bg/50 px-3 py-1.5 font-display text-xl font-semibold text-ink"
                    />
                    <span className="font-semibold text-muted">%</span>
                  </div>
                </div>
                {tList.length > 1 && (
                  <button type="button" onClick={() => setTList(tList.filter((_, i) => i !== idx))} className="text-muted hover:text-primary">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <BilingualField label="Catégorie" value={s.label} onChange={(v) => { const c = [...tList]; c[idx] = { ...s, label: v }; setTList(c); }} />
              <BilingualField label="Détail des postes" value={s.description} onChange={(v) => { const c = [...tList]; c[idx] = { ...s, description: v }; setTList(c); }} />
            </div>
          ))}
        </div>
      )}

      {subTab === "milestones" && (
        <div className="space-y-3">
          {msList.map((m, idx) => (
            <div key={m.id} className="card-warm space-y-3 p-4">
              <div className="flex items-center justify-between">
                <input
                  value={m.year}
                  onChange={(e) => { const c = [...msList]; c[idx] = { ...m, year: e.target.value }; setMsList(c); }}
                  placeholder="2026"
                  className="w-28 rounded-xl border border-line bg-bg/50 px-3 py-1.5 font-display text-lg font-semibold text-forest"
                />
                <button type="button" onClick={() => setMsList(msList.filter((_, i) => i !== idx))} className="text-muted hover:text-primary">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <BilingualField label="Événement" multiline rows={2} value={m.description} onChange={(v) => { const c = [...msList]; c[idx] = { ...m, description: v }; setMsList(c); }} />
            </div>
          ))}
          <button
            type="button"
            onClick={() => setMsList([...msList, { id: `ms-${Date.now()}`, year: "2026", description: { fr: "", ar: "" }, order: msList.length + 1 }])}
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-gold px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter une date clé
          </button>
        </div>
      )}

      {subTab === "cities" && (
        <div className="space-y-3">
          {cList.map((c, idx) => (
            <div key={c.id} className="card-warm flex items-start gap-3 p-4">
              <div className="flex-1">
                <BilingualField label={`Ville / région ${idx + 1}`} value={c.name} onChange={(v) => { const copy = [...cList]; copy[idx] = { ...c, name: v }; setCList(copy); }} />
              </div>
              <button type="button" onClick={() => setCList(cList.filter((_, i) => i !== idx))} className="mt-6 text-muted hover:text-primary">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setCList([...cList, { id: `c-${Date.now()}`, name: { fr: "", ar: "" }, order: cList.length + 1 }])}
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-gold px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter une ville
          </button>
        </div>
      )}

      {subTab === "tiers" && (
        <div className="space-y-3">
          {dList.map((d, idx) => (
            <div key={d.id} className="card-warm space-y-3 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={10}
                    value={d.amountMad}
                    onChange={(e) => {
                      const amt = Number(e.target.value || 100);
                      const c = [...dList];
                      c[idx] = { ...d, amountMad: amt, label: { fr: `${amt} MAD`, ar: `${amt} درهم` } };
                      setDList(c);
                    }}
                    className="w-32 rounded-xl border border-line bg-bg/50 px-3 py-1.5 font-semibold"
                  />
                  <span className="text-xs font-medium text-muted">MAD</span>
                </div>
                <button type="button" onClick={() => setDList(dList.filter((_, i) => i !== idx))} className="text-muted hover:text-primary">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <BilingualField label="Description de l'impact concret" value={d.impact} onChange={(v) => { const c = [...dList]; c[idx] = { ...d, impact: v }; setDList(c); }} />
            </div>
          ))}
          <button
            type="button"
            onClick={() => setDList([...dList, { id: `dt-${Date.now()}`, amountMad: 1500, label: { fr: "1 500 MAD", ar: "1500 درهم" }, impact: { fr: "", ar: "" }, order: dList.length + 1 }])}
            className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-gold px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter un palier
          </button>
        </div>
      )}
    </div>
  );
}
