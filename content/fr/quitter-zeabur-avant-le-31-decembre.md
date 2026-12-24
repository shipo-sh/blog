---
title: Quitter Zeabur avant le 31 décembre
description: Zeabur s’arrête dans une semaine. Voici quoi sauver en premier, comment vérifier vos copies, et comment remettre vos apps en ligne ailleurs sans vous presser.
date: 2026-12-24T16:00:00Z
scene: arrive
twin: leaving-zeabur-before-31-december
---

Zeabur a annoncé sa fermeture le 17 octobre. Il reste une semaine. Si vos apps y tournent encore, ne commencez pas par choisir un nouvel hébergeur : **commencez par sortir vos données**. Une app se redéploie en janvier. Une base effacée ne revient pas.

## Ce qui s’arrête, et quand

D’après [l’annonce de Zeabur](https://zeabur.com/blogs/zeabur-is-shutting-down), relue le 24 décembre :

| Ce que vous avez | Ce qui se passe |
| --- | --- |
| Un service sur un cluster partagé | En pause depuis le 1er décembre. Vous pouvez le relancer à la main, le temps de copier vos données. |
| Un serveur dédié | Il s’arrête à sa date d’expiration, entre le 1er et le 31 décembre. Son disque n’est pas gardé. |
| Tout le reste | Arrêt le 31 décembre. |
| Un domaine acheté chez Zeabur | Vous le transférez vous-même depuis leur tableau de bord. |

La date à laquelle les données seront effacées n’est pas encore annoncée. Zeabur demande de ne pas l’attendre, et c’est le bon conseil.

**Si vous avez un serveur dédié, regardez sa date d’expiration maintenant.** C’est elle qui compte, pas le 31.

## Aujourd’hui : sauver les données

Relancez d’abord les services en pause. Puis copiez chaque chose sur votre ordinateur. Les commandes ci-dessous lisent l’adresse de connexion de votre base, celle que donne le tableau de bord. L’accès public de la base doit être activé.

### Les bases de données

Pour Postgres :

```sh
pg_dump "$DATABASE_URL" -Fc -f boutique.dump
```

`pg_dump` doit être au moins de la même version que votre base. S’il se plaint de la version, installez la plus récente.

Pour MySQL ou MariaDB :

```sh
mysqldump --single-transaction -h HOTE -P PORT -u UTILISATEUR -p BASE > boutique.sql
```

Pour MongoDB :

```sh
mongodump --uri "$MONGO_URL" --archive=boutique.archive --gzip
```

Redis sert souvent de cache : dans ce cas, il n’y a rien à sauver. S’il garde de vraies données :

```sh
redis-cli -u "$REDIS_URL" --rdb boutique.rdb
```

### Les fichiers

Sur un serveur dédié, l’outil de Zeabur ouvre une session sur la machine :

```sh
npx zeabur@latest auth login
npx zeabur@latest server ssh
```

Sur un cluster partagé, le plus sûr est l’export de l’app elle-même. WordPress, Ghost ou n8n savent tous exporter leur contenu depuis leur interface ou leur ligne de commande.

Pour n8n, sauvez aussi la variable `N8N_ENCRYPTION_KEY`. Sans elle, les identifiants enregistrés dans vos workflows ne se déchiffrent plus.

### Les variables

Copiez les variables de chaque service dans un fichier `.env`, en dehors de votre dépôt Git. Certaines valeurs viennent d’un autre service, comme l’adresse d’une base : notez la vraie valeur, pas le lien.

### Les images Docker

Une image gardée dans le registre de Zeabur ne pourra plus être téléchargée. Récupérez-la, ou vérifiez que vous pouvez la reconstruire depuis le code.

## Ensuite : vérifier les copies

Une sauvegarde jamais ouverte n’est qu’un espoir. Deux minutes suffisent :

```sh
ls -lh boutique.dump               # le fichier n’est pas vide
pg_restore --list boutique.dump    # vos tables sont dans la liste
```

Mieux encore, chargez-la dans une base vide sur votre ordinateur et comptez les lignes d’une table que vous connaissez. Gardez enfin une seconde copie ailleurs que sur votre portable.

À partir d’ici, vous n’êtes plus pressé.

## Puis : remettre l’app en ligne

L’ordre compte plus que l’hébergeur :

1. **Déployez l’app ailleurs, sur une adresse provisoire.** Laissez votre domaine tranquille.
2. **Chargez les données et testez.** Connectez-vous, passez une commande, envoyez un formulaire.
3. **Baissez la durée (TTL) de vos enregistrements DNS à 5 minutes**, la veille du changement.
4. **Arrêtez les écritures, refaites une copie, puis changez le DNS.** Une boutique qui reçoit des commandes pendant la copie en perd.
5. **Changez vos mots de passe et vos clés d’API** une fois l’app en place. Un déménagement est le bon moment.

Pensez à ce que votre hébergeur faisait sans que vous le voyiez : le certificat HTTPS, les sauvegardes de chaque nuit, le déploiement à chaque push. Vérifiez que le suivant le fait aussi.

## Si vous choisissez Shipo

Nous construisons Shipo, un hébergement en Europe pour les apps et leurs bases. Soyons clairs : **c’est une bêta privée, et l’accès passe par une liste d’attente.** Sauvez donc vos données maintenant, sans attendre notre réponse.

Une fois votre accès ouvert, Shipo copie une base Postgres directement depuis l’ancienne, tant qu’elle répond :

```sh
shipo init boutique --service web
shipo env import .env
shipo db add postgres --copy-from web.ZEABUR_DATABASE_URL
shipo up
```

Si l’ancienne base est déjà éteinte, vous chargez votre `boutique.dump` avec `shipo db connect`, qui ouvre la nouvelle base sur votre ordinateur.

Vous travaillez avec Claude Code, Cursor ou Codex ? Votre agent peut suivre le guide à votre place. Il vous demande votre accord avant de toucher à votre domaine ou de remplacer des données.

> Lis https://www.shipo.sh/migrate/zeabur.md et migre mon projet Zeabur vers Shipo. Montre-moi ton plan avant de commencer.

Le [guide complet](https://www.shipo.sh/migrate/zeabur) donne l’équivalent de chaque ressource, et dit aussi ce que Shipo ne fait pas encore.

## La liste, à cocher

- La date d’expiration de chaque serveur dédié est notée.
- Chaque base est copiée, et sa copie a été ouverte.
- Les fichiers et les exports des apps sont chez vous.
- Les variables sont dans un fichier `.env`, hors du dépôt.
- Les images Docker sont récupérées ou reconstructibles.
- Le transfert des domaines achetés chez Zeabur est lancé.

Si une seule ligne n’est pas cochée ce soir, que ce ne soit pas celle des bases.
