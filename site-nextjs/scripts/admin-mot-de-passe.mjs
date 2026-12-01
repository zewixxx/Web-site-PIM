/* Fabrique l'empreinte (scrypt) du mot de passe administrateur à copier dans .env.

   npm run admin:mot-de-passe
   npm run admin:mot-de-passe -- "mon mot de passe"     (déconseillé : reste dans l'historique du terminal)

   Sans argument, le mot de passe est saisi au clavier (non affiché). Le mot de passe lui-même n'est jamais enregistré. */
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline";

function lireMasque(question) {
  return new Promise((ok) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const ecrire = rl._writeToOutput.bind(rl);
    rl._writeToOutput = (s) => (s.includes(question) ? ecrire(s) : ecrire(s.replace(/[^\r\n]/g, "")));
    rl.question(question, (reponse) => {
      rl.close();
      process.stdout.write("\n");
      ok(reponse);
    });
  });
}

const saisi = process.argv[2] ?? (await lireMasque("Mot de passe (12 caractères minimum) : "));
if (saisi.length < 12) {
  console.error("Mot de passe trop court : 12 caractères minimum.");
  process.exit(1);
}
if (process.argv[2] === undefined && (await lireMasque("Confirmez le mot de passe : ")) !== saisi) {
  console.error("Les deux saisies sont différentes.");
  process.exit(1);
}

const N = 32768;
const sel = randomBytes(16);
scrypt(saisi.normalize("NFKC"), sel, 64, { N, r: 8, p: 1, maxmem: 256 * N * 8 }, (erreur, cle) => {
  if (erreur) throw erreur;
  console.log("\nAjoutez cette ligne à votre fichier .env (puis redémarrez le site) :\n");
  console.log(`ADMIN_PASSWORD_HASH=scrypt:${N}:8:1:${sel.toString("base64url")}:${cle.toString("base64url")}`);
});
