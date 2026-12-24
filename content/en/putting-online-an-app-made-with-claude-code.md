---
title: Putting online an app made with Claude Code or Cursor
description: It works on your computer. Here is what breaks on the day you put it online, and the prompt for your agent to take care of it with you.
date: 2026-12-26T08:00:00Z
scene: deploy
twin: mettre-en-ligne-une-app-faite-avec-claude-code
---

You described an idea, your agent built it, and it runs at `localhost:3000`. That address exists only on your computer. To show it to someone, you have to put it online, and that is where many apps stop.

None of this is hard. You only need to know what to ask.

## Six things that work at home and break online

| At home | Online |
| --- | --- |
| The app always listens on port 3000 | The host chooses the port and gives it in `PORT` |
| The app only accepts `localhost` | It must listen on `0.0.0.0`, or nobody reaches it |
| The data is in a SQLite file | The file disappears with each new version, unless it is on a disk meant for it |
| Uploaded images are in a folder | Same problem: it takes a disk or a storage space |
| The keys are in the `.env` file | That file must not leave: each value is set at the host |
| You run `npm run dev` | That mode is slow and talkative: the app must be built, then started |

You can give this table to your agent and ask it to check the six points. It fixes them very well, provided someone asks.

## Three minutes of security before you open the door

An app online gets visits from robots within hours. Ask your agent:

- **Is there a secret key in the code sent to the browser?** A Stripe or OpenAI key visible in the page will be used by others, at your expense.
- **Does each private page check the sign-in on the server?** Hiding a button protects nothing.
- **Can a user read someone else’s data by changing a number in the address?** This is the most common thing to forget.

If a key has already been sent to a Git repository, deleting it from the file is not enough: create a new one and cancel the old one.

## Let the agent put it online

On Shipo, your agent can do all the rest. Paste this to it, in your app’s folder:

> Read https://www.shipo.sh/agent.md and follow it to connect Shipo and put this project online. Show me what you will create and wait for my approval before you start.

Here is what happens next:

1. **It connects.** A page opens in your browser. You choose which projects it can reach.
2. **It reads your code** and shows you a plan: the app, the database it needs, the values only you know.
3. **You say yes, or you correct it.** Nothing is created before that.
4. **It puts the app online**, opens the address itself, and fixes it if it does not answer.

It does not see the value of your secrets, and does not ask for them in the conversation. If it wants to delete something or touch a domain, it has to wait for your approval.

Shipo is in private beta: access goes through the [waiting list](https://www.shipo.sh/en/#signup).

## Or do it yourself

Without an agent, it takes three commands:

```sh
shipo login
shipo init my-app
shipo up
```

Shipo recognises the language, builds the app and gives you an HTTPS address. For a database:

```sh
shipo db add postgres
```

The app receives its address in `DATABASE_URL` at the next deployment.

## The day after

An app online is not finished, it is starting. Three habits are enough at first:

- **Look at the logs once**, after the first real visit. The errors you never had are there.
- **Put the code on GitHub** and link it: each change you push goes online, and you can go back to the previous version.
- **Back up the database**, and check that you know how to restore it.

Then send the address to three people. They are the ones you made it for.
