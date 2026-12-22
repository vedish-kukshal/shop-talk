---
description: Install the Shop Talk skill on this computer and check that it works
---

Set up Shop Talk for the person you are working with. Tell them in one short line what you are about to do before each step that changes something.

1. Run `node --version`. It needs to be 20 or later. If Node is missing or older, say so, point them to https://nodejs.org and stop.
2. If you are not already inside a copy of this repo, clone https://github.com/vedish-kukshal/shop-talk.git into a folder they are happy with.
3. Look for `~/.claude/skills/shop-talk` (on Windows, `%USERPROFILE%\.claude\skills\shop-talk`).
   - If it is not there, copy `skills/shop-talk` from this repo to that place.
   - If it is there, ask before you replace it.
4. Never touch `~/.shop-talk`. It holds their own words, queue and history.
5. From the installed folder, run `node engine/shop-talk.mjs doctor`, then `node engine/shop-talk.mjs find "cards appear one by one"`. The second one should say **stagger**. If it does not, show them the output and stop.
6. Tell them it is ready and that it works in chats they start from now on. Suggest one thing to try: describe something they want to build, in plain words, in a new chat.
7. Mention once that it works in any field: when a word is missing, the chat finds it, checks it on a real page and keeps it. For whole fields they can open one more chat, name it "Shop Talk hub", pin it, and say "teach Shop Talk interior design".

There are no packages to install and no keys to ask for. Do not ask for any password or token.
