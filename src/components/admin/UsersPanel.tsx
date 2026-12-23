"use client";
import { adminFetch } from "./admin-fetch";

import { useState } from "react";
import { KeyRound, Plus, Shield, Trash2, UserCheck, UserX, X } from "lucide-react";
import type { PublicAdminUser, UserRole } from "@/lib/types";
import { formatDateTime } from "@/lib/i18n";
import { ConfirmModal } from "./AdminPrimitives";

export function UsersPanel({
  users,
  currentUserId,
  onChange,
  onNotify,
}: {
  users: PublicAdminUser[];
  currentUserId: string;
  onChange: (next: PublicAdminUser[]) => void;
  onNotify: (type: "ok" | "error", message: string) => void;
}) {
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "editeur" as UserRole });
  const [resetTarget, setResetTarget] = useState<PublicAdminUser | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<PublicAdminUser | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, active: true }),
    });
    const json = (await res.json()) as { users?: PublicAdminUser[]; error?: string };
    if (res.ok && json.users) {
      onChange(json.users);
      setForm({ name: "", email: "", password: "", role: "editeur" });
      setCreating(false);
      onNotify("ok", "Compte créé avec succès.");
    } else onNotify("error", json.error || "Création impossible.");
  };

  const patchUser = async (id: string, patch: { role?: UserRole; active?: boolean; password?: string }) => {
    const res = await adminFetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const json = (await res.json()) as { users?: PublicAdminUser[]; error?: string };
    if (res.ok && json.users) {
      onChange(json.users);
      onNotify("ok", "Compte mis à jour.");
      return true;
    }
    onNotify("error", json.error || "Erreur.");
    return false;
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminFetch(`/api/admin/users?id=${encodeURIComponent(deleteTarget.id)}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { users?: PublicAdminUser[]; error?: string };
    if (res.ok && json.users) {
      onChange(json.users);
      onNotify("ok", "Compte supprimé.");
    } else onNotify("error", json.error || "Suppression impossible.");
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-medium text-ink">
            Utilisateurs & Rôles
          </h2>
          <p className="mt-1 text-sm text-muted">
            Les <strong>Administrateurs</strong> ont un accès complet (utilisateurs, Google Sheets, sauvegardes). Les <strong>Éditeurs</strong> gèrent les contenus et le suivi des demandes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-fg hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Nouveau compte
        </button>
      </div>

      {creating && (
        <form onSubmit={handleCreate} className="card-warm space-y-4 border-gold/60 p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-medium">Créer un compte équipe</h3>
            <button type="button" onClick={() => setCreating(false)} className="rounded-full p-1 text-muted hover:bg-bg"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input required placeholder="Nom complet" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none" />
            <input required type="email" dir="ltr" placeholder="email@daralkarama.org" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none" />
            <input required type="password" minLength={8} placeholder="Mot de passe (8+ caractères)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none" />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })} className="rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none">
              <option value="editeur">Éditeur (contenus + demandes)</option>
              <option value="admin">Administrateur (accès complet)</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreating(false)} className="rounded-full border border-line px-4 py-2 text-xs font-semibold">Annuler</button>
            <button type="submit" className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-forest-fg">Créer le compte</button>
          </div>
        </form>
      )}

      {resetTarget && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await patchUser(resetTarget.id, { password: newPassword });
            if (ok) {
              setResetTarget(null);
              setNewPassword("");
            }
          }}
          className="card-warm flex flex-wrap items-center gap-3 border-gold/60 p-4"
        >
          <KeyRound className="h-4 w-4 text-gold shrink-0" />
          <span className="text-xs font-semibold">Nouveau mot de passe pour {resetTarget.email} :</span>
          <input required type="password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="8 caractères minimum" className="rounded-xl border border-line bg-bg/50 px-3 py-1.5 text-xs" />
          <button type="submit" className="rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-forest-fg">Mettre à jour</button>
          <button type="button" onClick={() => setResetTarget(null)} className="text-xs text-muted hover:text-ink">Annuler</button>
        </form>
      )}

      <div className="grid gap-4">
        {users.map((u) => (
          <div key={u.id} className="card-warm flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-3.5">
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${u.role === "admin" ? "bg-forest text-forest-fg" : "bg-gold-soft text-forest"}`}>
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-xl font-medium text-ink">{u.name}</span>
                  {u.id === currentUserId && (
                    <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-semibold text-ink">Vous</span>
                  )}
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${u.active ? "bg-forest/10 text-forest" : "bg-bg text-muted"}`}>
                    {u.active ? "Actif" : "Désactivé"}
                  </span>
                </div>
                <div className="text-xs text-muted" dir="ltr">{u.email}</div>
                <div className="mt-0.5 text-[11px] text-muted">
                  Dernière connexion : {formatDateTime(u.lastLoginAt, "fr")}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={u.role}
                onChange={(e) => patchUser(u.id, { role: e.target.value as UserRole })}
                className="rounded-full border border-line bg-bg px-3 py-1.5 text-xs font-semibold"
              >
                <option value="editeur">Éditeur</option>
                <option value="admin">Administrateur</option>
              </select>
              <button
                type="button"
                onClick={() => patchUser(u.id, { active: !u.active })}
                className="rounded-full border border-line p-2 hover:border-gold"
                title={u.active ? "Désactiver" : "Réactiver"}
              >
                {u.active ? <UserX className="h-3.5 w-3.5 text-muted" /> : <UserCheck className="h-3.5 w-3.5 text-forest" />}
              </button>
              <button
                type="button"
                onClick={() => setResetTarget(u)}
                className="rounded-full border border-line p-2 hover:border-gold"
                title="Réinitialiser le mot de passe"
              >
                <KeyRound className="h-3.5 w-3.5 text-ink" />
              </button>
              {u.id !== currentUserId && (
                <button
                  type="button"
                  onClick={() => setDeleteTarget(u)}
                  className="rounded-full border border-line p-2 text-muted hover:text-primary"
                  title="Supprimer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Supprimer le compte ${deleteTarget?.email ?? ""} ?`}
        description="Cette personne ne pourra plus se connecter à l'administration."
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
