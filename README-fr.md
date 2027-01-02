# dsh-ar-collection

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de recouvrement des créances clients pour DeepSeek Harness : transforme les grands livres CSV en plans de relance priorisés 7/15/30 jours, brouillons locaux de lettres de relance en chinois (`.txt`) et CSV de liste de recouvrement — strictement hors ligne et sans envoi automatique.**

![Carte de résultat de l'outil dsh-ar-collection dans l'interface Web DeepSeek Harness](docs/assets/dsh-ar-collection-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zéro dépendance d'exécution

## Présentation

`dsh-ar-collection` lit un grand livre client CSV local (≤ 20 Mo) et applique une échelle de relance configurable à 3 niveaux (par défaut `7 / 15 / 30` jours) pour produire des files de priorité par client, les prochaines dates d'action, des brouillons locaux de lettres de relance en chinois (`.txt`) et des CSV de recouvrement vérifiés par SHA-256. Tout s'exécute localement sans accès réseau, appel de modèle ni envoi sortant.

> **Avis de statut** : Actuellement en version `alpha` et validé uniquement sur des jeux de données synthétiques publics ; ne contient aucune donnée client et n'offre aucune garantie de production, juridique ou d'audit.

## Démarrage rapide

1. Installer le plugin :

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

2. Vérifier l'enregistrement et exécuter le jeu de test de référence :

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ar-collection
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ar-collection
node samples/quickstart/run.mjs --check
```

3. Interroger l'agent avec votre fichier CSV :

```text
Génère un plan de recouvrement 7/15/30 jours au 2026-06-30, rédige les brouillons locaux de lettres en chinois et exporte le CSV de recouvrement.
```

![Sortie de démarrage rapide de dsh-ar-collection](docs/assets/quickstart.png)

Pour désinstaller, exécutez `dsh plugin --profile <profile> remove dsh-ar-collection`.

## Capacités principales

- **Échelle de relance à 3 niveaux et priorisation** : Classe les factures échues en rappel, mise en demeure et escalade, puis ordonne les clients par gravité, montant recouvrable, retard maximal et nom.
- **Brouillons locaux de lettres en chinois** : `collection_letters` génère des brouillons `.txt` avec en-tête, résumé d'ancienneté, tableau des factures, échéance de paiement et espaces réservés dans `letters/` sans jamais envoyer.
- **CSV de recouvrement structuré** : `collection_export` écrit un CSV à colonnes fixes (`客户,票号,到期日,金额,阶梯,动作日期`) avec empreinte `sha256` et inclusion optionnelle des factures réglées.
- **Filtrage par seuil client et compatibilité CSV** : Prend en charge `min_amount_cents` sur le total par client, les guillemets RFC 4180 et les alias d'en-têtes chinois.

## Fonctionnement

![Diagramme de flux dsh-ar-collection](docs/assets/dsh-ar-collection-flow-v5-light.svg)

`collection_plan` lit le CSV en lecture seule avec les paramètres de politique (`as_of`, `days`, `min_amount_cents`, `include_settled`) pour produire les synthèses de niveaux et la file de priorité. `collection_letters` écrit les brouillons `.txt` dans `$DSH_HOME/dsh-ar-collection/letters/` et `collection_export` écrit le CSV dans `$DSH_HOME/dsh-ar-collection/exports/`.

## Commandes, outils et interface

| Outil | Risque | Rôle |
|---|---|---|
| `collection_plan` | R0 lecture seule | Construit les niveaux de relance par client, les prochaines dates d'action et la file de priorité |
| `collection_letters` | R1 écriture locale | Écrit les brouillons locaux `.txt` de lettres en chinois dans `letters/` (n'envoie jamais) |
| `collection_export` | R1 écriture locale | Exporte le CSV de recouvrement dans `exports/` avec chemin et `sha256` |

## Configuration

Aucune clé de configuration Cordis n'est requise ; toutes les options de politique sont passées via les arguments d'outil. Consultez [docs/configuration.md](docs/configuration.md) pour la table des paramètres, les règles d'échelle, les délais de paiement et `DSH_AR_COLLECTION_HOME`.

```yaml
- insert:
    - id: dsh-ar-collection
      name: dsh-ar-collection
```

## Limites de sécurité, permissions et restrictions connues

- **Aucun envoi sortant** : Aucune intégration e-mail, SMS, messagerie ou HTTP ; les espaces réservés (contact, téléphone, e-mail manquant) doivent être complétés et relus manuellement avant tout envoi.
- **E/S locales strictement bornées** : Lit uniquement le CSV indiqué par l'utilisateur (≤ 20 Mo) et écrit uniquement dans `$DSH_HOME/dsh-ar-collection/letters/` et `exports/`. Les CSV sources restent intacts.
- **Limites fonctionnelles** : Pas de conversion multi-devises, calcul d'intérêts/pénalités, provision pour créances douteuses, conseil juridique ni analyse directe PDF/Excel.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js** : `^24.22.3 || >=26.13.1` (zéro dépendance d'exécution)
- **Peer Dependencies** : `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## Extensions et utilisation avancée

Passez 3 entiers positifs strictement croissants à `days` (par exemple `[3,5,10]` ou `[10,20,45]`), redéfinissez le dossier d'écriture en test via `DSH_AR_COLLECTION_HOME` et exécutez `pnpm run quickstart` pour vérifier le jeu de référence de 8 lignes.

## FAQ

- **Les lettres de relance sont-elles envoyées par e-mail automatiquement ?**
  Non. `collection_letters` génère uniquement des brouillons `.txt` locaux avec espaces réservés pour relecture manuelle ; le plugin n'a aucune capacité réseau.
- **`min_amount_cents` filtre-t-il chaque facture ou le total par client ?**
  Il filtre selon le montant recouvrable total de chaque client ; les clients sous le seuil sont ignorés et, s'il n'en reste aucun, `E_COLLECTION_EMPTY` est levée.
- **Les factures réglées apparaissent-elles dans le plan ou les lettres ?**
  Exclues par défaut (`include_settled=false`). Avec `true`, les comptes réglés apparaissent dans le plan et l'export CSV sous le statut réglé, tandis que les lettres restent limitées aux comptes recouvrables.

## Écosystème et interopérabilité

S'associe à `dsh-ar-aging`, `dsh-ap-three-way` et `dsh-bankrec` dans la chaîne financière locale PerryLink. Consultez le catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

- Vérification locale : `pnpm run check` (exécute `lint`, `typecheck`, `test`, `check:readmes` et `gate`)
- Licence : Apache-2.0 (voir [LICENSE](LICENSE))

© PerryLink · Apache-2.0
