/* Appels de l'interface d'administration vers /admin/api/*. Le jeton CSRF de la session accompagne chaque écriture. */
export interface ReponseApi {
  ok: boolean;
  message?: string;
  [cle: string]: unknown;
}

export async function appelerApi(url: string, csrf: string, corps: unknown): Promise<ReponseApi> {
  const envoi = corps instanceof FormData;
  try {
    const rep = await fetch(url, {
      method: "POST",
      headers: envoi ? { "x-csrf-token": csrf } : { "x-csrf-token": csrf, "Content-Type": "application/json" },
      body: envoi ? corps : JSON.stringify(corps ?? {}),
      credentials: "same-origin",
    });
    const donnees = (await rep.json().catch(() => null)) as ReponseApi | null;
    if (donnees !== null && typeof donnees.ok === "boolean") return donnees;
    return { ok: false, message: "Réponse inattendue du serveur (code " + rep.status + ")." };
  } catch {
    return { ok: false, message: "Le serveur ne répond pas. Vérifiez votre connexion." };
  }
}
