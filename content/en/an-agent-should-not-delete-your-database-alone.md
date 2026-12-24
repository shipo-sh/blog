---
title: An agent should not be able to delete your database alone
description: Coding agents can deploy, repair and migrate. They can also be wrong, fast. The right protection is not in the prompt, it is in the key you give them.
date: 2026-12-24T09:00:00Z
scene: guard
twin: un-agent-ne-doit-pas-supprimer-votre-base-seul
---

Give a coding agent the task “clean up the old environments”. It reads the list, spots a name that looks like a test, and deletes it. If that was production, it will apologise very politely.

The problem is not that the agent is bad. It is fast, it is confident, and it acts with **the rights you gave it**. Often, those are yours.

## “Never delete anything” is not a protection

The first reflex is to write it in the instructions. It helps, but it is not enough, for three reasons.

- **An instruction gets lost.** In a long session, the start of the conversation is summarised or forgotten.
- **An instruction is bypassed without meaning to.** The agent does not “delete” the database: it runs a migration that recreates it, or restores a copy over it.
- **An instruction can be overruled.** An agent reads web pages, tickets, files. Text written by someone else can give it orders.

A real limit holds even when the agent is wrong. So it sits where the action runs, not in the conversation.

## Four rules that hold

### 1. A key of its own, never yours

If the agent works with your sign-in, nothing tells it apart from you. Give it its own key, limited to one project, that expires and that you can cut off in one move.

### 2. Read freely, destroy with an approval

Blocking everything makes the agent useless: you will end up opening everything. Separate what can be undone from what cannot.

| The agent does alone | A person decides |
| --- | --- |
| Read logs, metrics, the schema | Delete a database, a disk, a project |
| Deploy, go back to the previous version | Run a query that writes to the database |
| Add a service, set its size | Restore or import over existing data |
| Start a backup | Change a domain |

### 3. The approval is given elsewhere

If the agent can answer “yes” to its own question, there is no question. The approval must go through a place its key cannot reach: your terminal, or a page where you are signed in.

### 4. A copy from before, always

Even with an approval, you will be wrong one day. A backup taken just before a deletion turns a disaster into a bad quarter of an hour. And a restore must create a **new** database, so that it does not overwrite the only one left.

## How Shipo does it

We built Shipo around these rules. Each agent has its key:

```sh
shipo keys add laptop --agent claude-code
```

It is limited to the project and valid for 90 days. When the agent asks for a deletion, a restore or a query that writes, nothing happens: the request waits for a person, and lets you know.

```sh
shipo approvals                 # what is waiting
shipo approvals approve ID      # the action runs, as it was asked
```

That command refuses to run with an agent key. Without an answer, the request expires after 24 hours. Before deleting a database, Shipo takes one last backup, kept for 30 days. And the journal says who did what: you, or which agent.

The agent does not see the value of your secrets either: it reads their names, and dots in place of the rest.

**What this does not prevent.** An agent can still deploy a bug, or write a clumsy migration that your app will run itself when it starts. The approval guards what is asked of the platform, not what your code does. For that, there is still review, a test environment and the backup.

## Without Shipo, tonight

You can apply most of this anywhere:

1. **Create a read-only database account** and give that one to the agent.

   ```sql
   CREATE ROLE agent LOGIN PASSWORD '…';
   GRANT CONNECT ON DATABASE shop TO agent;
   GRANT USAGE ON SCHEMA public TO agent;
   GRANT SELECT ON ALL TABLES IN SCHEMA public TO agent;
   ```

2. **Take the production address** out of your local `.env` file. The agent reads that file.
3. **Turn on deletion protection** if your host offers it.
4. **Restore a backup, once, for real.** You will then know that it works, and how long it takes.

The aim is not to distrust the agent. It is to be able to say “go ahead” without standing behind it.

For the list of actions that wait for an approval, see [Keys, approvals and plans](https://docs.shipo.sh/en/agent-keys).
