---
title: Mettre en ligne une app faite avec Claude Code ou Cursor
description: Elle marche sur votre ordinateur. Voici ce qui casse le jour de la mise en ligne, et le prompt pour que votre agent s’en occupe avec vous.
date: 2026-12-24T13:00:00Z
scene: deploy
twin: putting-online-an-app-made-with-claude-code
---

Vous avez décrit une idée, votre agent l’a construite, et elle tourne à l’adresse `localhost:3000`. Cette adresse n’existe que sur votre ordinateur. Pour la montrer à quelqu’un, il faut la mettre en ligne, et c’est là que beaucoup d’apps s’arrêtent.

Rien de tout cela n’est difficile. Il faut juste savoir quoi demander.

## Six choses qui marchent chez vous et cassent en ligne

| Chez vous | En ligne |
| --- | --- |
| L’app écoute toujours sur le port 3000 | L’hébergeur choisit le port et le donne dans `PORT` |
| L’app n’accepte que `localhost` | Elle doit écouter sur `0.0.0.0`, sinon personne ne l’atteint |
| Les données sont dans un fichier SQLite | Le fichier disparaît à chaque nouvelle version, sauf sur un disque prévu pour cela |
| Les images envoyées sont dans un dossier | Même problème : il faut un disque ou un espace de stockage |
| Les clés sont dans le fichier `.env` | Ce fichier ne doit pas partir : chaque valeur se règle chez l’hébergeur |
| Vous lancez `npm run dev` | Ce mode est lent et bavard : il faut construire l’app, puis la démarrer |

Vous pouvez donner ce tableau à votre agent et lui demander de vérifier les six points. Il les corrige très bien, à condition qu’on lui pose la question.

## Trois minutes de sécurité avant d’ouvrir la porte

Une app en ligne reçoit des visites de robots dès les premières heures. Demandez à votre agent :

- **Y a-t-il une clé secrète dans le code envoyé au navigateur ?** Une clé Stripe ou OpenAI visible dans la page sera utilisée par d’autres, à vos frais.
- **Chaque page privée vérifie-t-elle la connexion sur le serveur ?** Cacher un bouton ne protège rien.
- **Un utilisateur peut-il lire les données d’un autre en changeant un numéro dans l’adresse ?** C’est l’oubli le plus courant.

Si une clé a déjà été envoyée dans un dépôt Git, la supprimer du fichier ne suffit pas : créez-en une nouvelle et annulez l’ancienne.

## Laisser l’agent mettre en ligne

Sur Shipo, votre agent peut faire toute la suite. Collez-lui ceci, dans le dossier de votre app :

> Lis https://www.shipo.sh/agent.md et suis-le pour brancher Shipo et mettre ce projet en ligne. Montre-moi ce que tu vas créer et attends mon accord avant de commencer.

Voici ce qui se passe ensuite :

1. **Il se connecte.** Une page s’ouvre dans votre navigateur. Vous choisissez à quels projets il a accès.
2. **Il lit votre code** et vous montre un plan : l’app, la base dont elle a besoin, les valeurs que vous seul connaissez.
3. **Vous dites oui, ou vous corrigez.** Rien n’est créé avant.
4. **Il met en ligne**, ouvre l’adresse lui-même et corrige si elle ne répond pas.

Il ne voit pas la valeur de vos secrets, et ne vous les demande pas dans la conversation. S’il veut supprimer quelque chose ou toucher à un domaine, il doit attendre votre accord.

Shipo est en bêta privée : l’accès passe par la [liste d’attente](https://www.shipo.sh/#acces).

## Ou le faire vous-même

Sans agent, il faut trois commandes :

```sh
shipo login
shipo init mon-app
shipo up
```

Shipo reconnaît le langage, construit l’app et vous donne une adresse en HTTPS. Pour une base :

```sh
shipo db add postgres
```

L’app reçoit son adresse dans `DATABASE_URL` au déploiement suivant.

## Le lendemain

Une app en ligne n’est pas finie, elle commence. Trois habitudes suffisent au début :

- **Regardez les logs une fois**, après la première vraie visite. Les erreurs que vous n’aviez pas y sont.
- **Mettez le code sur GitHub** et reliez-le : chaque changement envoyé part en ligne, et vous pouvez revenir à la version d’avant.
- **Sauvegardez la base**, et vérifiez que vous savez la restaurer.

Puis envoyez l’adresse à trois personnes. C’est pour elles que vous l’avez faite.
