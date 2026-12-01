# Flow. — page « Inscriptions en pilote automatique »

Site statique (HTML + CSS), sans dépendance ni étape de build.

## Avant la mise en ligne
Rechercher `todo` dans `index.html` et `mentions-legales.html` et remplacer les zones surlignées en jaune :
- `[CONTACT_EMAIL]` (page et mentions légales)
- `[À COMPLÉTER : autre élément de crédibilité]` (section À propos)
- SIRET et adresse (mentions légales)

## Lancer en local
Dans ce dossier :
    python3 -m http.server 4173
puis ouvrir http://localhost:4173

## Héberger sur GitHub Pages avec votre domaine
1. Dépôt GitHub public contenant ces fichiers à la racine (GitHub Pages gratuit exige un dépôt public).
2. Sur GitHub : Settings > Pages > Build and deployment > Source : « Deploy from a branch », Branch : `main`, dossier `/ (root)`, Save.
   Après une minute, le site est en ligne sur https://<votre-identifiant>.github.io/<nom-du-depot>/
3. Même page, « Custom domain » : saisir votre domaine `myriamflow.fr` (déjà présent dans le fichier `CNAME` du dépôt), Save. GitHub ajoute un fichier `CNAME` au dépôt.
4. Chez le registrar du domaine (zone DNS) :
   - `www` : enregistrement CNAME vers `myriam-cs7.github.io`
   - domaine nu (`myriamflow.fr`, nom `@`) : 4 enregistrements A vers 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
     (et, en option, 4 AAAA vers 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153)
5. Une fois le DNS propagé (quelques minutes à quelques heures), cocher « Enforce HTTPS » dans Settings > Pages.
6. Conseillé : dans GitHub, Settings (du compte) > Pages > « Add a verified domain », pour protéger le domaine.

## Crédits
- Polices Outfit et DM Sans : SIL Open Font License 1.1 (voir fonts/).
- Logos : Claude (claude.com), Make (kit officiel make.com/press), Apify (apify.com/resources/brand), Voiceflow (symbole extrait du logo officiel de voiceflow.com, aucun kit presse public trouvé).
