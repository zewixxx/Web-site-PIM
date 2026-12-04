/* Composants des champs modifiables d'une page codée. Chaque page appelle `champs("/sa/route")` une fois :
     <T k="t3">texte d'origine</T>     texte modifiable
     <Img k="i1" src=… alt=… />        image modifiable (remplacement, texte alternatif)
     <Lien k="l1" href=…>…</Lien>      lien dont l'adresse est modifiable
     <Bloc id="b2">…</Bloc>            bloc que l'administrateur peut masquer
     <Blocs>…</Blocs>                  suite de blocs que l'administrateur peut réordonner (et où il peut en ajouter)
   Sans modification publiée, le rendu est strictement celui du code. Dans le cadre d'aperçu de l'éditeur (voir `modeEdition`),
   les champs sont repérés par des éléments sans boîte (<pim-t>, <pim-b>) et des attributs data-pim-*, pour la modification d'un clic. */
import "server-only";
import Link from "next/link";
import { Children, cloneElement, createElement, isValidElement, type AnchorHTMLAttributes, type ImgHTMLAttributes, type ReactElement, type ReactNode } from "react";
import RenduBloc from "@/components/blocs/RenduBloc";
import { contenuCourant, modeEdition } from "./courant";
import { imageEffective, ROUTE_IMAGES, styleCadre } from "./images";
import { ID_MEDIA, type BlocPerso } from "./types";

/** `partage` : clé de l'image partagée quand elle diffère de `src` ; `false` : emplacement jamais remplacé « partout ». */
type ImgProps = ImgHTMLAttributes<HTMLImageElement> & { k: string; alt: string; partage?: string | false };
type LienProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { k: string; href: string };
type BlocProps = { id: string; fixe?: boolean; children?: ReactNode };
type AjoutProps = { bloc: BlocPerso };

/** Typographie française : espace insécable avant ; : ? ! » et après «, pour qu'un signe ne passe jamais seul à la ligne. */
function typographie(texte: string): string {
  return texte.replace(/ ([:;?!»])/g, " $1").replace(/(«) /g, "$1 ");
}

const ESPACES_BORD = /^([ \t\r\n]*)[\s\S]*?([ \t\r\n]*)$/;

function avecAlignement(children: ReactNode, align: string | undefined): ReactNode {
  const classe = align === "centre" ? "pim-al-centre" : align === "droite" ? "pim-al-droite" : "";
  if (classe === "") return children;
  return Children.map(children, (enfant) => {
    if (!isValidElement<{ className?: string }>(enfant)) return enfant;
    return cloneElement(enfant, { className: ((enfant.props.className ?? "") + " " + classe).trim() });
  });
}

export function champs(route: string) {
  const page = async () => (await contenuCourant()).pages[route];

  /* Les espaces qui entourent le texte d'origine (ex. « , » entre deux liens) sont conservés autour du texte saisi. */
  async function T({ k, children }: { k: string; children?: ReactNode }) {
    const donnees = await page();
    const masque = donnees?.textesMasques?.includes(k) === true;
    const valeur = donnees?.textes?.[k];
    let contenu: ReactNode = children;
    if (valeur !== undefined) {
      const [, avant = "", apres = ""] = typeof children === "string" ? (ESPACES_BORD.exec(children) ?? []) : [];
      contenu = avant + valeur + apres;
    }
    if (await modeEdition()) {
      return createElement("pim-t", { "data-pim-r": route, "data-pim-k": k, ...(masque ? { "data-pim-retiree": "1" } : {}) }, contenu);
    }
    if (masque) return null;
    return <>{typeof contenu === "string" ? typographie(contenu) : contenu}</>;
  }

  /* Règle unique (lib/contenu/images.ts, imageEffective) : retirée de la page > photo propre à la page > retirée partout
     > photo commune (page spéciale _images, rangée par adresse d'origine) > image du code. */
  /* Images ajoutées à côté d'un emplacement (Administration › Réalisations) : elles partagent son cadre, côte à côte. */
  async function Img(props: ImgProps) {
    const suite = (await page())?.images?.[props.k]?.suite ?? [];
    const principale = await ImgSeule(props);
    if (suite.length === 0) return principale;
    /* attributs repris tels quels par les images ajoutées (pas la clé, le partage ni le srcSet de la principale) */
    const reste: Partial<ImgProps> = { ...props };
    for (const nom of ["k", "partage", "style", "srcSet", "src", "alt", "className"] as const) delete reste[nom];
    return (
      <span className="img-suite">
        {principale}
        {suite.map((s, i) => (
          <img key={i} {...(reste as ImgHTMLAttributes<HTMLImageElement>)} className={props.className} src={s.media !== undefined ? `/media/${s.media}.webp` : s.src} alt={s.alt ?? props.alt} style={styleCadre(props.width, props.height, props.className, typeof props.src === "string" ? props.src : "")} />
        ))}
      </span>
    );
  }

  async function ImgSeule({ k, partage, style, className, ...props }: ImgProps) {
    const contenu = await contenuCourant();
    const cle = partage === false ? undefined : (partage ?? (typeof props.src === "string" ? props.src : undefined));
    const modif = imageEffective(contenu.pages[route]?.images?.[k], cle !== undefined ? contenu.pages[ROUTE_IMAGES]?.images?.[cle] : undefined).modif;
    const edition = await modeEdition();
    const repere = edition ? { "data-pim-r": route, "data-pim-k": k } : {};
    /* Photo d'origine : rendu strictement celui du code (le CSS du site décide du cadrage).
       Photo remplacée : elle garde le cadre d'origine (largeur / hauteur) ; plus haute ou plus large, elle est rognée
       (logos : contenue), la page ne bouge pas. */
    const remplacee = modif?.media !== undefined || modif?.src !== undefined;
    const cadre: ImgHTMLAttributes<HTMLImageElement>["style"] = remplacee ? { ...styleCadre(props.width, props.height, className, typeof props.src === "string" ? props.src : ""), ...style } : style;
    if (modif?.masquee === true) {
      if (!edition) return null;
      return <img {...props} className={className} style={{ ...cadre, display: "none" }} alt={props.alt} {...repere} data-pim-retiree="1" />;
    }
    /* eslint-disable jsx-a11y/alt-text -- `alt` est obligatoire dans ImgProps : il arrive par les props */
    if (modif === undefined) return <img {...props} className={className} style={cadre} {...repere} />;
    const p: ImgHTMLAttributes<HTMLImageElement> = { ...props, className, style: cadre };
    if (modif.media !== undefined && ID_MEDIA.test(modif.media)) {
      const base = `/media/${modif.media}`;
      p.src = `${base}.webp`;
      if (p.srcSet !== undefined) {
        const largeur = Number(p.width);
        p.srcSet = largeur > 800 ? `${base}-800.webp 800w, ${base}.webp ${Math.min(2560, largeur * 2)}w` : undefined;
      }
    } else if (modif.src !== undefined) {
      p.src = modif.src;
      p.srcSet = undefined;
    }
    if (modif.alt !== undefined) p.alt = modif.alt;
    return <img {...p} {...repere} />;
    /* eslint-enable jsx-a11y/alt-text */
  }

  async function Lien({ k, href, children, ...props }: LienProps) {
    const cible = (await page())?.liens?.[k]?.href ?? href;
    const repere = (await modeEdition()) ? { "data-pim-r": route, "data-pim-l": k } : {};
    if (/^(https?:|tel:|mailto:)/i.test(cible)) {
      return (
        <a href={cible} {...props} {...repere}>
          {children}
        </a>
      );
    }
    return (
      <Link href={cible} {...props} {...repere}>
        {children}
      </Link>
    );
  }

  async function Bloc({ id, fixe, children }: BlocProps) {
    const donnees = await page();
    const masque = fixe !== true && donnees?.blocs?.masques?.includes(id) === true;
    const contenu = avecAlignement(children, donnees?.blocs?.align?.[id]);
    if (await modeEdition()) {
      return createElement("pim-b", { "data-pim-r": route, "data-pim-id": id, "data-pim-fixe": fixe === true ? "1" : undefined, "data-pim-masque": masque ? "1" : undefined }, contenu);
    }
    if (masque) return null;
    return <>{contenu}</>;
  }

  /** Bloc ajouté depuis l'administration. Dans le cadre de l'éditeur, l'emplacement est livré vide : l'éditeur y dessine
   *  lui-même le bloc, pour que chaque réglage s'y voie aussitôt (même composant RenduBloc que le site public). */
  async function Ajout({ bloc }: AjoutProps) {
    const masque = (await page())?.blocs?.masques?.includes(bloc.id) === true;
    if (await modeEdition()) {
      return createElement("pim-b", { "data-pim-r": route, "data-pim-id": bloc.id, "data-pim-ajout": "1", "data-pim-masque": masque ? "1" : undefined });
    }
    if (masque) return null;
    const { contexteBlocs } = await import("./contexte-blocs");
    return <RenduBloc bloc={bloc} ctx={await contexteBlocs(route)} />;
  }

  async function Blocs({ children }: { children: ReactNode }) {
    const modif = await page();
    const ordre = modif?.blocs?.ordre;
    const elements = Children.toArray(children);
    const estMobile = (el: ReactNode): el is ReactElement<BlocProps> => isValidElement(el) && el.type === Bloc && (el.props as BlocProps).fixe !== true;
    const mobiles = elements.filter(estMobile);
    const ajouts = (modif?.ajouts ?? []).map((bloc) => <Ajout key={"ajout-" + bloc.id} bloc={bloc} />);
    const idDe = (el: ReactElement<BlocProps> | ReactElement<AjoutProps>): string => (el.type === Bloc ? (el.props as BlocProps).id : (el.props as AjoutProps).bloc.id);
    let tous: (ReactElement<BlocProps> | ReactElement<AjoutProps>)[] = [...mobiles, ...ajouts];
    /* Les blocs fixes (en-tête de page) restent à leur place ; les autres prennent les places libres dans le nouvel ordre,
       les blocs ajoutés en surplus venant juste après la dernière place. */
    if (ordre !== undefined && ordre.length > 0) tous = [...tous].sort((a, b) => rang(ordre, idDe(a)) - rang(ordre, idDe(b)));

    const sortie: ReactNode[] = [];
    let suivant = 0;
    for (const el of elements) {
      if (!estMobile(el)) {
        sortie.push(el);
        continue;
      }
      sortie.push(tous[suivant++]);
      if (suivant === mobiles.length) sortie.push(...tous.slice(suivant));
    }
    if (mobiles.length === 0) sortie.push(...tous);
    if (await modeEdition()) sortie.push(createElement("pim-zone", { key: "zone", "data-pim-r": route }));
    return <>{sortie}</>;
  }

  return { T, Img, Lien, Bloc, Blocs };
}

function rang(ordre: readonly string[], id: string): number {
  const i = ordre.indexOf(id);
  return i === -1 ? ordre.length : i;
}
