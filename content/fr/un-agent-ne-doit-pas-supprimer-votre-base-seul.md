---
title: Un agent ne devrait pas pouvoir supprimer votre base tout seul
description: Les agents de code savent déployer, réparer et migrer. Ils peuvent aussi se tromper vite. La bonne protection n’est pas dans le prompt, elle est dans la clé qu’on leur donne.
date: 2026-12-24T09:00:00Z
scene: guard
twin: an-agent-should-not-delete-your-database-alone
---

Donnez à un agent de code la mission « nettoie les vieux environnements ». Il lit la liste, reconnaît un nom qui ressemble à un test, et supprime. Si c’était la production, il s’excusera très poliment.

Le problème n’est pas que l’agent soit mauvais. Il va vite, il est sûr de lui, et il agit avec **les droits que vous lui avez donnés**. Souvent, ce sont les vôtres.

## « Ne supprime jamais rien » n’est pas une protection

Le premier réflexe est de l’écrire dans les consignes. Cela aide, mais cela ne suffit pas, pour trois raisons.

- **Une consigne se perd.** Dans une longue session, le début de la conversation est résumé ou oublié.
- **Une consigne se contourne sans le vouloir.** L’agent ne « supprime » pas la base : il lance une migration qui la recrée, ou restaure une copie par-dessus.
- **Une consigne se fait doubler.** Un agent lit des pages web, des tickets, des fichiers. Un texte écrit par quelqu’un d’autre peut lui donner des ordres.

Une vraie limite tient même quand l’agent se trompe. Elle se trouve donc là où l’action s’exécute, pas dans la conversation.

## Quatre règles qui tiennent

### 1. Une clé à lui, jamais la vôtre

Si l’agent travaille avec votre connexion, rien ne le distingue de vous. Donnez-lui sa propre clé, limitée à un projet, qui expire et que vous pouvez couper d’un geste.

### 2. Lire librement, détruire avec un accord

Tout bloquer rend l’agent inutile : vous finirez par tout ouvrir. Séparez plutôt ce qui se rattrape de ce qui ne se rattrape pas.

| L’agent fait seul | Une personne décide |
| --- | --- |
| Lire les logs, les mesures, le schéma | Supprimer une base, un disque, un projet |
| Déployer, revenir à la version d’avant | Lancer une requête qui écrit dans la base |
| Ajouter un service, régler sa taille | Restaurer ou importer par-dessus des données |
| Lancer une sauvegarde | Changer un domaine |

### 3. L’accord se donne ailleurs

Si l’agent peut répondre « oui » à sa propre question, il n’y a pas de question. L’accord doit passer par un endroit que sa clé n’atteint pas : votre terminal, ou une page où vous êtes connecté.

### 4. La copie d’avant, toujours

Même avec un accord, vous vous tromperez un jour. Une sauvegarde prise juste avant une suppression transforme une catastrophe en mauvais quart d’heure. Et une restauration doit créer une **nouvelle** base, pour ne pas écraser la seule qui restait.

## Comment Shipo le fait

Nous avons construit Shipo autour de ces règles. Chaque agent a sa clé :

```sh
shipo keys add laptop --agent claude-code
```

Elle est limitée au projet et valable 90 jours. Quand l’agent demande une suppression, une restauration ou une requête qui écrit, rien ne se passe : la demande attend une personne, et vous prévient.

```sh
shipo approvals                 # ce qui attend
shipo approvals approve ID      # l’action part, telle que demandée
```

Cette commande refuse de tourner avec une clé d’agent. Sans réponse, la demande expire au bout de 24 heures. Avant de supprimer une base, Shipo en prend une dernière sauvegarde, gardée 30 jours. Et le journal dit qui a fait quoi : vous, ou quel agent.

L’agent ne voit pas non plus la valeur de vos secrets : il lit leurs noms, et des points à la place du reste.

**Ce que cela n’empêche pas.** Un agent peut toujours déployer un bug, ou écrire une migration maladroite que votre app exécutera elle-même au démarrage. L’accord protège des gestes demandés à la plateforme, pas de ce que fait votre code. Pour cela, il reste la relecture, un environnement de test et la sauvegarde.

## Sans Shipo, dès ce soir

Vous pouvez appliquer l’essentiel n’importe où :

1. **Créez un compte de base en lecture seule** et donnez celui-là à l’agent.

   ```sql
   CREATE ROLE agent LOGIN PASSWORD '…';
   GRANT CONNECT ON DATABASE boutique TO agent;
   GRANT USAGE ON SCHEMA public TO agent;
   GRANT SELECT ON ALL TABLES IN SCHEMA public TO agent;
   ```

2. **Retirez l’adresse de production** de votre fichier `.env` local. L’agent lit ce fichier.
3. **Activez la protection contre la suppression** si votre hébergeur la propose.
4. **Restaurez une sauvegarde, une fois, pour de vrai.** Vous saurez alors qu’elle marche, et combien de temps cela prend.

Le but n’est pas de se méfier de l’agent. C’est de pouvoir lui dire « vas-y » sans rester derrière lui.

Pour le détail des actions qui attendent un accord, voir [Clés, approbations et plans](https://docs.shipo.sh/agent-keys).
