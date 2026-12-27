---
title: Hosting n8n in Europe, without losing an execution
description: Installing n8n takes two minutes. Keeping it alive takes five settings people often discover too late. Here they are, with the command to install it.
date: 2026-12-24T12:00:00Z
scene: quay
twin: heberger-n8n-en-europe
---

n8n connects your tools to each other: a form comes in, a row is added to the sheet, a message goes out. Hosting it yourself keeps that data with you, and the number of executions then depends only on your machine.

Installing it is the easy part. What counts comes next: what happens when the server restarts, when the disk fills up, when you change machines.

## Before you start: what the licence allows

[n8n’s licence](https://docs.n8n.io/n8n-community-license/community-license) allows internal use in your company. It does not let you offer n8n to your own customers so that they connect their accounts: that takes an agreement with n8n.

The free edition does not have [every feature](https://docs.n8n.io/deploy/host-n8n/community-edition-features). Sharing workflows between colleagues, SSO sign-in and version history in Git are not in it. If several of you build workflows, check this first.

## The five settings that count

### 1. The encryption key

n8n encrypts your credentials (Gmail, Slack, Stripe…) with a key, `N8N_ENCRYPTION_KEY`. If you do not give one, it creates one in its folder. The day that folder disappears, your credentials cannot be read, **even if the database is backed up**.

Set it yourself, and keep a copy in your password manager.

### 2. A real database

By default, n8n keeps everything in a SQLite file. For serious use, take Postgres: a Postgres database is backed up while n8n works, and restored to a chosen moment.

### 3. The webhook address

Behind an HTTPS server, n8n does not guess its public address. Without `WEBHOOK_URL`, it shows webhook addresses nobody can reach.

### 4. The time zone

n8n’s is [New York by default](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization). Your “every day at 8” report then leaves at 2 pm in Paris. Set `GENERIC_TIMEZONE` to your own, such as `Europe/Paris`.

### 5. Room for executions

n8n keeps the data of each execution, then [deletes the oldest](https://docs.n8n.io/deploy/host-n8n/configure-n8n/scaling/manage-execution-data): after 14 days, or beyond 10,000. If your workflows carry large files, lower these limits with `EXECUTIONS_DATA_MAX_AGE` (in hours) and `EXECUTIONS_DATA_PRUNE_MAX_COUNT`.

## Installing it on Shipo

On Shipo, [n8n is a ready app](https://www.shipo.sh/en/templates/n8n) with these settings already made: its Postgres database, its disk, a generated encryption key, the webhook address, and Paris time.

First create a project, for example “tools”, in the [console](https://console.shipo.sh). Then:

```sh
shipo template deploy n8n --project tools
```

You get an HTTPS address. Link the folder to the service, then open n8n:

```sh
shipo init tools --service n8n
shipo service open n8n
```

**Create the owner account right away**: in n8n, the first person who arrives becomes the owner. That is why Shipo keeps the app private at first, open only to you. Once the account exists, make it public so that webhooks can come in:

```sh
shipo service public n8n
```

Remember to copy the value of `N8N_ENCRYPTION_KEY` from the console to your password manager. If you are not on Paris time, change `GENERIC_TIMEZONE` too.

> Deploy n8n in the project tools and send me the link to create my account.

The database is backed up continuously and the disk every day, with 30 days of history. Everything stays in the European Union.

## Coming from another n8n

From the old n8n, export your workflows:

```sh
n8n export:workflow --all --output=workflows.json
```

In the new one, import the file from the editor, or with `n8n import:workflow`. Imported workflows arrive switched off, and that is lucky: **turn the old ones off before you turn the new ones on**, or every message goes out twice.

For credentials, the safest is to enter them again. An export in clear text exists, but it writes all your secrets into a file.

Finally, the address of your webhooks changes. Update it in the services that call them, or use your own domain: the address will then stay the same at the next move.

## When n8n grows

A single n8n runs everything in one place: a heavy workflow slows the editor down. When that happens, move to queue mode, where a second service runs the workflows.

```sh
shipo template deploy n8n-workers --project tools
```

It is a new installation, with Redis added. You import your workflows into it as above. Do not start there: the simple version is enough for a long time.
