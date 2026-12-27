---
title: Leaving Heroku without losing an order
description: The Procfile, the variables, the database and the domain switch, in the order that avoids duplicates and lost data. With the commands to copy.
date: 2026-12-27T12:00:00Z
scene: deploy
twin: quitter-heroku-sans-perdre-de-donnees
---

Moving a Heroku app’s code is the easy part: it is already in Git. What makes a move go wrong is the rest: a database copied too early, a worker running in both places, a scheduled job nobody remembered.

Here is the order we follow. It works for any host; the commands at the end are Shipo’s.

## Take stock

A Heroku app comes in five pieces. Write yours down before you touch anything.

| Piece | Where to look |
| --- | --- |
| Processes | The [`Procfile`](https://devcenter.heroku.com/articles/procfile), at the root of the repository. `web` receives visitors, `release` runs at each release, the others work in the background. |
| Variables | `heroku config` |
| Databases and services | `heroku addons` |
| Scheduled jobs | Heroku Scheduler’s dashboard. They are neither in the `Procfile` nor in the variables. |
| Domains | `heroku domains` |

Good news: **your app has no files to move**. On Heroku, the disk [starts afresh at each restart](https://devcenter.heroku.com/articles/dynos). What matters is therefore already in a database, or in file storage such as S3, which you can keep.

## Take a backup, right now

Even if the new host copies the database for you, keep a file of your own:

```sh
heroku pg:backups:capture --app shop
heroku pg:backups:download --app shop
```

Open it to check that your tables are there:

```sh
pg_restore --list latest.dump
```

## The three traps

### 1. Two apps on one database

`DATABASE_URL` is among the variables you copy. Start the new app with it, and it writes to Heroku’s database, where the `release` command also runs its migrations. **Give it its own database before you start it.**

### 2. Two workers on one queue

The same goes for `REDIS_URL`. Two workers on one queue share the jobs: one email leaves from the old app, the next from the new one. Create a fresh Redis for the new app.

### 3. The keys to real services

The new app also has your real Stripe key, and the one for your emails. During the trial, set test keys, or stay away from the pages that send and charge.

## Move once, as a trial

We build Shipo, hosting in Europe for apps and their databases. **It is a private beta, with a waiting list**: what follows shows how it goes with us, once you have access.

In the app’s folder:

```sh
shipo import heroku --app shop
```

Shipo reads the variables and the `Procfile` through Heroku’s CLI, without showing the values. `web`, `release` and the workers become services. Nothing is deployed yet.

Then keep the old database’s address under another name. You will need it twice:

```sh
shipo env set OLD_DATABASE_URL="$(heroku config:get DATABASE_URL --app shop)"
```

Create the new database, with a copy of the old one. Choose a disk larger than your data:

```sh
shipo db add postgres --storage 10 --copy-from web.OLD_DATABASE_URL
```

Once the copy is done, `DATABASE_URL` points to the new database. If the app uses Redis:

```sh
shipo db add redis
```

Then start it:

```sh
shipo up
```

The app has a temporary HTTPS address. Sign in, look for an order you know, try every page that matters. Your domain has not moved, and your customers are still on Heroku.

What remains is to recreate Scheduler’s jobs, which Heroku’s CLI does not list. Times are in UTC, as on Heroku:

```sh
shipo init shop --service reminders --cron "0 7 * * *" --start "npm run reminders" --image-from web
```

For the ones that write to your customers, wait until the real move.

## Moving day

The day before, lower the lifetime (TTL) of your DNS record to 5 minutes. Then, at a quiet hour:

1. **Close Heroku to visitors.** The [maintenance page](https://devcenter.heroku.com/articles/maintenance-mode) stops new orders, not the rest: turn off every worker too, and disable Scheduler’s jobs, which otherwise keep running.

   ```sh
   heroku maintenance:on --app shop
   heroku ps:scale worker=0 --app shop
   ```

2. **Copy the database one last time.** This copy replaces your trial data:

   ```sh
   shipo db import postgres --from web.OLD_DATABASE_URL
   ```

3. **Check the last order**: the most recent one in the old database is in the new one.

4. **Switch the domain.**

   ```sh
   shipo domain connect www.example.com
   ```

5. **Put the real keys back** if you had set test ones, and update the webhook addresses at Stripe and elsewhere.

Write down the time of step 1. If something is wrong, you go back by reopening Heroku and turning its workers back on: as long as the new app has taken no orders, nothing is lost.

## Afterwards

Keep the Heroku app in maintenance for a few days, until you are sure. Then remove the old address:

```sh
shipo env unset OLD_DATABASE_URL
```

Before you delete the Heroku app, download one last backup: its databases go with it.

Do you work with Claude Code, Cursor or Codex? It can prepare all of this, and leave the decision to you.

> Read https://blog.shipo.sh/en/leaving-heroku-without-losing-data and prepare this app’s move to Shipo. Stop before the maintenance page and before the domain switch.

Still undecided? Our [comparison with Heroku](https://www.shipo.sh/en/compare/heroku) gives the differences, with sources. The details of the import are in [the documentation](https://docs.shipo.sh/en/import).
