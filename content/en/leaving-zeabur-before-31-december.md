---
title: Leaving Zeabur before 31 December
description: Zeabur stops in a week. Here is what to save first, how to check your copies, and how to put your apps back online elsewhere without rushing.
date: 2026-12-24T16:00:00Z
scene: arrive
twin: quitter-zeabur-avant-le-31-decembre
---

Zeabur announced its shutdown on 17 October. One week is left. If your apps still run there, do not start by choosing a new host: **start by getting your data out**. An app can be redeployed in January. An erased database does not come back.

## What stops, and when

From [Zeabur’s announcement](https://zeabur.com/blogs/zeabur-is-shutting-down), read again on 24 December:

| What you have | What happens |
| --- | --- |
| A service on a shared cluster | Paused since 1 December. You can restart it by hand, long enough to copy your data. |
| A dedicated server | It stops on its expiry date, between 1 and 31 December. Its disk is not kept. |
| Everything else | Stops on 31 December. |
| A domain bought from Zeabur | You transfer it yourself, from their dashboard. |

The date when data will be erased has not been announced yet. Zeabur asks you not to wait for it, and that is good advice.

**If you have a dedicated server, look up its expiry date now.** That is the one that counts, not the 31st.

## Today: save the data

Restart the paused services first. Then copy each thing to your computer. The commands below read your database’s connection address, the one the dashboard gives. The database’s public access must be on.

### Databases

For Postgres:

```sh
pg_dump "$DATABASE_URL" -Fc -f shop.dump
```

`pg_dump` must be at least the same version as your database. If it complains about the version, install the latest one.

For MySQL or MariaDB:

```sh
mysqldump --single-transaction -h HOST -P PORT -u USER -p DATABASE > shop.sql
```

For MongoDB:

```sh
mongodump --uri "$MONGO_URL" --archive=shop.archive --gzip
```

Redis is often a cache: in that case there is nothing to save. If it holds real data:

```sh
redis-cli -u "$REDIS_URL" --rdb shop.rdb
```

### Files

On a dedicated server, Zeabur’s tool opens a session on the machine:

```sh
npx zeabur@latest auth login
npx zeabur@latest server ssh
```

On a shared cluster, the app’s own export is the safest way. WordPress, Ghost and n8n can all export their content from their interface or their command line.

For n8n, save the `N8N_ENCRYPTION_KEY` variable too. Without it, the credentials stored in your workflows can no longer be decrypted.

### Variables

Copy each service’s variables into a `.env` file, outside your Git repository. Some values come from another service, such as a database’s address: write down the real value, not the link.

### Docker images

An image kept in Zeabur’s registry will no longer be downloadable. Pull it, or check that you can rebuild it from the code.

## Next: check the copies

A backup nobody has opened is only a hope. Two minutes are enough:

```sh
ls -lh shop.dump               # the file is not empty
pg_restore --list shop.dump    # your tables are in the list
```

Better still, load it into an empty database on your computer and count the rows of a table you know. Then keep a second copy somewhere other than your laptop.

From here on, you are no longer in a hurry.

## Then: put the app back online

The order matters more than the host:

1. **Deploy the app elsewhere, on a temporary address.** Leave your domain alone.
2. **Load the data and test.** Sign in, place an order, send a form.
3. **Lower the lifetime (TTL) of your DNS records to 5 minutes**, the day before the change.
4. **Stop the writes, copy once more, then change the DNS.** A shop that takes orders during the copy loses some.
5. **Change your passwords and API keys** once the app is in place. A move is the right moment.

Think of what your host did without you seeing it: the HTTPS certificate, the nightly backups, the deployment on each push. Check that the next one does it too.

## If you choose Shipo

We build Shipo, hosting in Europe for apps and their databases. To be clear: **it is a private beta, and access goes through a waiting list.** So save your data now, without waiting for our answer.

Once your access is open, Shipo copies a Postgres database straight from the old one, as long as it still answers:

```sh
shipo init shop --service web
shipo env import .env
shipo db add postgres --copy-from web.ZEABUR_DATABASE_URL
shipo up
```

If the old database is already off, you load your `shop.dump` with `shipo db connect`, which opens the new database on your computer.

Do you work with Claude Code, Cursor or Codex? Your agent can follow the guide for you. It asks for your approval before touching your domain or replacing data.

> Read https://www.shipo.sh/migrate/zeabur.md and migrate my Zeabur project to Shipo. Show me your plan before you start.

The [full guide](https://www.shipo.sh/en/migrate/zeabur) gives the equivalent of each resource, and also says what Shipo does not do yet.

## The list, to tick off

- The expiry date of each dedicated server is written down.
- Each database is copied, and its copy has been opened.
- The files and the apps’ exports are with you.
- The variables are in a `.env` file, outside the repository.
- The Docker images are pulled, or can be rebuilt.
- The transfer of the domains bought from Zeabur has started.

If one line is still unticked tonight, let it not be the databases.
