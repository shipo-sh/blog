---
title: Héberger n8n en Europe, sans perdre une exécution
description: Installer n8n prend deux minutes. Le garder en vie demande cinq réglages que l’on découvre souvent trop tard. Les voici, avec la commande pour l’installer.
date: 2026-12-24T12:00:00Z
scene: quay
twin: hosting-n8n-in-europe
---

n8n relie vos outils entre eux : un formulaire arrive, une ligne s’ajoute au tableau, un message part. L’héberger soi-même garde ces données chez vous, et le nombre d’exécutions ne dépend plus que de votre machine.

L’installation est la partie facile. Ce qui compte est la suite : ce qui se passe quand le serveur redémarre, quand le disque se remplit, quand vous changez de machine.

## Avant de commencer : ce que la licence permet

La [licence de n8n](https://docs.n8n.io/n8n-community-license/community-license) autorise l’usage interne dans votre entreprise. Elle ne permet pas de proposer n8n à vos propres clients, pour qu’ils y branchent leurs comptes : il faut alors un accord avec n8n.

L’édition gratuite n’a pas [toutes les fonctions](https://docs.n8n.io/deploy/host-n8n/community-edition-features). Le partage de workflows entre collègues, la connexion par SSO et l’historique dans Git n’y sont pas. Si vous êtes plusieurs à construire des workflows, vérifiez ce point d’abord.

## Les cinq réglages qui comptent

### 1. La clé de chiffrement

n8n chiffre vos identifiants (Gmail, Slack, Stripe…) avec une clé, `N8N_ENCRYPTION_KEY`. Si vous ne la donnez pas, il en crée une dans son dossier. Le jour où ce dossier disparaît, vos identifiants sont illisibles, **même si la base est sauvegardée**.

Fixez-la vous-même, et gardez-en une copie dans votre gestionnaire de mots de passe.

### 2. Une vraie base

Par défaut, n8n range tout dans un fichier SQLite. Pour un usage sérieux, prenez Postgres : une base Postgres se sauvegarde pendant que n8n travaille, et se restaure à un moment choisi.

### 3. L’adresse des webhooks

Derrière un serveur HTTPS, n8n ne devine pas son adresse publique. Sans `WEBHOOK_URL`, il affiche des adresses de webhook que personne ne peut joindre.

### 4. Le fuseau horaire

Celui de n8n est [New York par défaut](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization). Votre rapport « tous les jours à 8 h » part donc à 14 h à Paris. Réglez `GENERIC_TIMEZONE` sur `Europe/Paris`.

### 5. La place des exécutions

n8n garde les données de chaque exécution, puis [supprime les plus anciennes](https://docs.n8n.io/deploy/host-n8n/configure-n8n/scaling/manage-execution-data) : après 14 jours, ou au-delà de 10 000. Si vos workflows transportent de gros fichiers, baissez ces limites avec `EXECUTIONS_DATA_MAX_AGE` (en heures) et `EXECUTIONS_DATA_PRUNE_MAX_COUNT`.

## L’installer sur Shipo

Sur Shipo, [n8n est une app prête](https://www.shipo.sh/templates/n8n), avec ces réglages déjà faits : sa base Postgres, son disque, une clé de chiffrement générée, l’adresse des webhooks et l’heure de Paris.

Créez d’abord un projet, par exemple « outils », dans la [console](https://console.shipo.sh). Puis :

```sh
shipo template deploy n8n --project outils
```

Vous obtenez une adresse HTTPS. Reliez le dossier au service, puis ouvrez n8n :

```sh
shipo init outils --service n8n
shipo service open n8n
```

**Créez tout de suite le compte propriétaire** : dans n8n, la première personne qui arrive devient propriétaire. C’est pour cela que Shipo garde l’app privée au départ, ouverte seulement à vous. Une fois le compte créé, rendez-la publique pour que les webhooks puissent entrer :

```sh
shipo service public n8n
```

Pensez aussi à copier la valeur de `N8N_ENCRYPTION_KEY` depuis la console vers votre gestionnaire de mots de passe.

> Déploie n8n dans le projet outils et envoie-moi le lien pour créer mon compte.

La base est sauvegardée en continu et le disque chaque jour, avec 30 jours d’historique. Tout reste dans l’Union européenne.

## Venir d’un autre n8n

Depuis l’ancien n8n, exportez vos workflows :

```sh
n8n export:workflow --all --output=workflows.json
```

Dans le nouveau, importez le fichier depuis l’éditeur, ou avec `n8n import:workflow`. Les workflows importés arrivent désactivés, et c’est une chance : **éteignez les anciens avant d’allumer les nouveaux**, sinon chaque message partira deux fois.

Pour les identifiants, le plus sûr est de les saisir à nouveau. L’export en clair existe, mais il écrit tous vos secrets dans un fichier.

Enfin, l’adresse de vos webhooks change. Mettez-la à jour chez les services qui les appellent, ou gardez votre propre domaine : l’adresse restera alors la même au prochain déménagement.

## Quand n8n grandit

Un seul n8n exécute tout au même endroit : un gros workflow ralentit l’éditeur. Quand cela arrive, passez en mode file d’attente, où un second service exécute les workflows.

```sh
shipo template deploy n8n-workers --project outils
```

C’est une nouvelle installation, avec Redis en plus. Vous y importez vos workflows comme ci-dessus. Ne commencez pas par là : la version simple suffit longtemps.
