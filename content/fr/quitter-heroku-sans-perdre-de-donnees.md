---
title: Quitter Heroku sans perdre une commande
description: Le Procfile, les variables, la base et le changement de domaine, dans l’ordre qui évite les doublons et les données perdues. Avec les commandes à copier.
date: 2026-12-27T12:00:00Z
scene: deploy
twin: leaving-heroku-without-losing-data
---

Déplacer le code d’une app Heroku est la partie facile : il est déjà dans Git. Ce qui rate un déménagement, c’est le reste : une base copiée trop tôt, un worker qui tourne aux deux endroits, une tâche planifiée oubliée.

Voici l’ordre que nous suivons. Il vaut pour n’importe quel hébergeur ; les commandes de la fin sont celles de Shipo.

## Faites l’inventaire

Une app Heroku tient en cinq morceaux. Notez les vôtres avant de toucher à quoi que ce soit.

| Morceau | Où regarder |
| --- | --- |
| Les processus | Le [`Procfile`](https://devcenter.heroku.com/articles/procfile), à la racine du dépôt. `web` reçoit les visiteurs, `release` se lance à chaque mise en ligne, les autres travaillent en arrière-plan. |
| Les variables | `heroku config` |
| Les bases et les services | `heroku addons` |
| Les tâches planifiées | Le tableau de bord de Heroku Scheduler. Elles ne sont ni dans le `Procfile`, ni dans les variables. |
| Les domaines | `heroku domains` |

Une bonne nouvelle : **votre app n’a pas de fichiers à déplacer**. Sur Heroku, le disque [repart à neuf à chaque redémarrage](https://devcenter.heroku.com/articles/dynos). Ce qui compte est donc déjà dans une base ou dans un stockage de fichiers comme S3, que vous pouvez garder.

## Prenez une sauvegarde, tout de suite

Même si le nouvel hébergeur copie la base pour vous, gardez un fichier à vous :

```sh
heroku pg:backups:capture --app boutique
heroku pg:backups:download --app boutique
```

Ouvrez-la pour vérifier que vos tables y sont :

```sh
pg_restore --list latest.dump
```

## Les trois pièges

### 1. Deux apps sur la même base

`DATABASE_URL` fait partie des variables que vous copiez. Si vous démarrez la nouvelle app avec, elle écrit dans la base de Heroku, et la commande `release` y joue ses migrations. **Donnez-lui sa propre base avant de la démarrer.**

### 2. Deux workers sur la même file

Même chose avec `REDIS_URL`. Deux workers branchés sur la même file se partagent les tâches : un e-mail part de l’ancien, le suivant du nouveau. Créez un Redis neuf pour la nouvelle app.

### 3. Les clés des vrais services

La nouvelle app a aussi la vraie clé de Stripe et celle de vos e-mails. Pendant les essais, mettez des clés de test, ou évitez les pages qui envoient et qui facturent.

## Déménagez une première fois, pour essayer

Nous construisons Shipo, un hébergement en Europe pour les apps et leurs bases. **C’est une bêta privée, avec une liste d’attente** : la suite montre comment nous faisons chez nous, une fois l’accès ouvert.

Dans le dossier de l’app :

```sh
shipo import heroku --app boutique
```

Shipo lit les variables et le `Procfile` à travers la CLI de Heroku, sans afficher les valeurs. `web`, `release` et les workers deviennent des services. Rien n’est encore déployé.

Gardez ensuite l’adresse de l’ancienne base sous un autre nom. Vous en aurez besoin deux fois :

```sh
shipo env set OLD_DATABASE_URL="$(heroku config:get DATABASE_URL --app boutique)"
```

Créez la nouvelle base, avec une copie de l’ancienne. Choisissez un disque plus grand que vos données :

```sh
shipo db add postgres --storage 10 --copy-from web.OLD_DATABASE_URL
```

À la fin de la copie, `DATABASE_URL` désigne la nouvelle base. Si l’app utilise Redis :

```sh
shipo db add redis
```

Puis démarrez :

```sh
shipo up
```

L’app a une adresse provisoire en HTTPS. Connectez-vous, cherchez une commande que vous connaissez, essayez chaque page importante. Votre domaine n’a pas bougé, et vos clients sont toujours sur Heroku.

Il reste à recréer les tâches de Scheduler, qui ne se lisent pas depuis la CLI de Heroku. Les heures sont en UTC, comme sur Heroku :

```sh
shipo init boutique --service relances --cron "0 7 * * *" --start "npm run relances" --image-from web
```

Attendez le vrai déménagement pour celles qui écrivent à vos clients.

## Le jour du déménagement

La veille, baissez la durée (TTL) de votre enregistrement DNS à 5 minutes. Puis, à une heure calme :

1. **Fermez Heroku aux visiteurs.** La [page de maintenance](https://devcenter.heroku.com/articles/maintenance-mode) arrête les nouvelles commandes, pas le reste : éteignez aussi chaque worker, et désactivez les tâches de Scheduler, qui continuent sinon de tourner.

   ```sh
   heroku maintenance:on --app boutique
   heroku ps:scale worker=0 --app boutique
   ```

2. **Copiez la base une dernière fois.** Cette copie remplace les données de vos essais :

   ```sh
   shipo db import postgres --from web.OLD_DATABASE_URL
   ```

3. **Vérifiez la dernière commande** : la plus récente de l’ancienne base est bien dans la nouvelle.

4. **Changez le domaine.**

   ```sh
   shipo domain connect www.example.fr
   ```

5. **Remettez les vraies clés** si vous aviez mis des clés de test, et mettez à jour les adresses de webhook chez Stripe et les autres.

Notez l’heure de l’étape 1. Si quelque chose ne va pas, vous revenez en arrière en rouvrant Heroku et en rallumant ses workers : tant que la nouvelle app n’a pas pris de commandes, rien n’est perdu.

## Et après

Gardez l’app Heroku en maintenance quelques jours, le temps d’être sûr. Puis retirez l’ancienne adresse :

```sh
shipo env unset OLD_DATABASE_URL
```

Avant de supprimer l’app Heroku, téléchargez une dernière sauvegarde : ses bases partent avec elle.

Vous travaillez avec Claude Code, Cursor ou Codex ? Il peut préparer tout cela, et vous laisser la décision.

> Lis https://blog.shipo.sh/quitter-heroku-sans-perdre-de-donnees et prépare le déménagement de cette app vers Shipo. Arrête-toi avant la page de maintenance et avant le changement de domaine.

Vous hésitez encore ? Notre [comparaison avec Heroku](https://www.shipo.sh/compare/heroku) donne les différences, avec les sources. Le détail de l’import est dans [la documentation](https://docs.shipo.sh/import).
