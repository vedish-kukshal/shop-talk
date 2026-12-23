<p align="center">
  <img src="./assets/banner.jpg" width="100%" alt="Talk like a master builder. A red shop with a black and cream floor. A customer from a Velázquez painting says the boxes should show up one at a time, and the shopkeeper behind the counter hands over a paper tag that reads stagger.">
</p>

**Live site: [shoptalk.vedishkukshal.com](https://shoptalk.vedishkukshal.com)**

**Shop Talk** is a master vocabulary skill for Claude Code (Anthropic's coding assistant). You describe something in your own words, about any kind of work. It gives you the word that trade uses, says what it means, rewrites your request with it, and does the job from the better request. You can't look up a word you don't know, so this looks it up from the other side.

277 words from 11 trades come with it. For anything else, from law to sewing, the chat you are in names the word, proves it on a real page, and keeps it for every chat after.

<p align="center">
  <img src="./assets/readme/section-01-trades.webp" width="100%" alt="01 Any trade, in your own words">
</p>

<p align="center">
  <img src="./assets/readme/demo.gif" width="100%" alt="A recording of the project's site. Someone types: my emails keep landing in spam. The shopkeeper hands over a tag that reads deliverability. Then the page scrolls: geese arrive one at a time and spell stagger, and a horse with five legs stands on the word hallucination.">
</p>

You ask in any chat, about any job:

> Make a landing page where the headline comes in one word at a time and the page freezes while I scroll through three screens.

Claude shows you the words, then builds from them:

| You said | The word | What it means |
| --- | --- | --- |
| comes in one word at a time | **split text** | Breaking a line into letters, words or lines so each can be animated by itself. |
| the page freezes while I scroll | **pin** | Holding a section still on screen while the scroll drives something inside it. |

A word you have already been given is not explained again. Whole jobs work too. For "make me an offer for my gym", it looks up the few decisions a professional would make first.

<p align="center">
  <img src="./assets/readme/proof-01-trades.webp" width="100%" alt="Six plain requests, each with the word Shop Talk gave. Physics: why is it easier to turn with a longer spanner, torque. Video editing: his voice should carry on after we cut to the next shot, L-cut. Business problems: the same problem keeps coming back after we fix it, root cause analysis. Offers: people are scared to lose their money, risk reversal. Email systems: new people sign up and hear nothing from me, welcome email. Scripts: viewers leave during my intro, cold open.">
</p>

These six are real answers from the lookup.

| Trade | Words | Repos |
| --- | --- | --- |
| Motion design | 32 | 8 |
| Web and interface design | 27 | 8 |
| Video editing | 24 | 6 |
| Content and video scripts | 24 | 4 |
| LinkedIn content and copywriting | 24 | 6 |
| Offers and pricing | 24 | 3 |
| Solving business problems | 25 | 5 |
| Email systems | 24 | 5 |
| Cold email and outbound | 23 | 6 |
| AI agents and prompting | 26 | 8 |
| Physics | 24 | 4 |
| Everything else | learned as you go | |

<p align="center">
  <img src="./assets/readme/section-02-learn.webp" width="100%" alt="02 How a word earns its place">
</p>

<p align="center">
  <img src="./assets/readme/workflow.webp" width="100%" alt="Five steps. One: you say it in your own words, in any chat, about any job. Two: it looks through every word it has, on your computer. Three: if the word is missing, Claude names the word people in that trade use. Four: it checks that a real page uses the word in that sense. Five: it stays, so the next chat has it straight away. A made-up word finds no page, so it never gets saved.">
</p>

AI models invent terms that sound right. So a word only gets in when a real page uses it, and uses it about the same thing.

<p align="center">
  <img src="./assets/readme/proof-02-learn.webp" width="100%" alt="Three paper tags. Sewing, basting: learned, from the page Tack (sewing). Cooking, basting: learned, from the page Basting (cooking). Sewing, flurbing: not saved, because no page uses it.">
</p>

I taught it these three to see what it would do. "Basting" means one thing to a tailor and another to a cook, and it found the right page for each. I made up "flurbing", and it refused to save it.

- **Words that ship** each name their source page. `npm run verify` opens every page and every repo again. All 277 words and 63 repos passed on 23 December 2026.
- **Words a chat learns** are looked up on Wikipedia, or on a page Claude gives it. Only the trade word and the field's name are sent, never your request.
- **The hub** is one chat you can keep pinned. It clears the words no chat could name, and teaches whole fields. Say "teach Shop Talk interior design".

<p align="center">
  <img src="./assets/readme/section-03-numbers.webp" width="100%" alt="03 How good is it, measured">
</p>

**Trades it had never seen.** A separate AI helper wrote 72 plain requests from 12 trades Shop Talk has no list for, such as law, nursing, farming and sewing. I wrote the lists without seeing them. Two fresh chats, given only the skill, named the right word for all 72. Of the 71 words they taught it, 65 prove themselves on Wikipedia. The other six need the chat to supply or confirm a page.

**Whole jobs.** I also gave a fresh chat three jobs: an offer for a gym, a bakery whose winter bread comes out flat, and why a washing machine shakes, for a school project. It used 14 words, 9 of them new. For the bread it found *underproofed*, *bulk fermentation* and the *poke test*, then explained the fix with them. Specialist words like these are harder to prove: 8 of the 9 needed a second try, mostly with a page Claude found on the web.

**Does the next chat get them?** Another helper then asked for the same 72 words in different wording:

<p align="center">
  <img src="./assets/readme/proof-03-pegs.webp" width="100%" alt="Two walls of 72 paper tags. Wording alone, the lookup found 9 of 72 saved words. With Claude's guess added, which is what a real chat does, it found 72 of 72.">
</p>

The lookup by itself found 9, because it matches words and not meaning. So the skill has Claude add its own guess, and then a saved word is found by its name. A fresh chat got 72 of 72 that way. Claude knows the words. Shop Talk proves them, keeps them, and puts them in front of you.

**The wording lookup by itself**, on an older set of 262 clumsy requests about the first five trades: right word first for 178. When it said it was sure, it was right 98 times out of 100.

**Size.** Having it installed costs about 200 tokens a chat (tokens are the pieces of text Claude reads and bills by). Using it for three words costs about 3,200. Reading out every word it knows would cost about 37,500. These are estimates, at four letters to a token.

**Speed.** Looking up three words took about 160 milliseconds on my laptop, on a busy day. Half of that is Node starting up. Learning a handful of new words takes 3 to 7 seconds. If Wikipedia is busy it asks you to wait a minute.

**Does it make the work better?** A little, in the one small test I ran before it covered every trade. Three jobs were done with it and without it, and two judges compared them blind. Three verdicts went to Shop Talk, two were ties and one went against. Every gap was small, and it added 10 to 30 seconds a job. What changes most is what you can ask for.

<p align="center">
  <img src="./assets/readme/section-04-try.webp" width="100%" alt="04 Try it in 2 minutes">
</p>

No keys, no accounts, no packages to install.

1. Install [Node.js](https://nodejs.org) 20 or later, if you don't have it. To see your version, type `node --version` in a terminal (PowerShell on Windows, Terminal on Mac).
2. Get the code and go into its folder:

   ```
   git clone https://github.com/vedish-kukshal/shop-talk.git
   cd shop-talk
   ```

3. Check that everything is in place:

   ```
   npm run doctor
   ```

4. Ask it for something, badly. Use `;` between two things:

   ```
   node skills/shop-talk/engine/shop-talk.mjs find "why is it easier to turn with a longer spanner; people are scared to lose their money"
   ```

5. Open the site on your computer. It prints the address to visit:

   ```
   npm run site:open
   ```

<p align="center">
  <img src="./assets/scenes.jpg" width="100%" alt="Six scenes from the site: seven geese standing on the word stagger, a figure on a rock between white and space, a pile of letters stamped spam beside the word deliverability, a horse above hallucination, fish around the word hook, and a swan stealing the shop sign beside an open door.">
</p>

On the site, words act themselves out, played by figures cut from old paintings. It was drawn around the first five trades, so it shows 132 of the words. They also hang on one wall you can drag, zoom and search:

<p align="center">
  <img src="./assets/board.jpg" width="100%" alt="The word board. Five painted walls, one for each trade, hung with a paper tag for every word, and a counter along the bottom to search from.">
</p>

<p align="center">
  <img src="./assets/readme/section-05-real.webp" width="100%" alt="05 Use it for real">
</p>

**Let Claude set it up.** Paste this into Claude Code:

```
Install the Shop Talk skill for me from https://github.com/vedish-kukshal/shop-talk. Read its .claude/commands/setup.md and follow it.
```

**Or by hand.** Copy the skill into your Claude Code skills folder, from inside `shop-talk`.

Windows (PowerShell):

```
Copy-Item -Recurse skills\shop-talk "$HOME\.claude\skills\shop-talk"
```

Mac or Linux:

```
cp -r skills/shop-talk ~/.claude/skills/shop-talk
```

Then start a new chat and describe what you want. Claude picks the skill up by itself. You can also type `/shop-talk`.

Your own words, the queue and your history are kept in `.shop-talk` in your home folder, never in this repo.

<details>
<summary>Every command</summary>

Run them with `node skills/shop-talk/engine/shop-talk.mjs`.

| Command | What it does |
| --- | --- |
| `find "<plain words>"` | Finds the word. `;` separates needs, `\|` separates wordings of one need |
| `learn <file>` | Adds words a chat worked out, in any field. Finds a page for each one |
| `add <pack.json>` | Adds a whole field, with its own source pages and repos |
| `show <word>` | One word in full |
| `fields`, `terms <field>`, `repos <field>` | What it knows |
| `queue`, `miss "<text>"`, `done "<text>"` | What nobody could name yet |
| `forget "<word>"` | Removes a word that was added on your computer |
| `learned` | The words you have been given so far |
| `verify` | Checks every word and repo online again |

</details>

<details>
<summary>The files, the site and the tests</summary>

- `skills/shop-talk/SKILL.md` tells Claude what to do. `skills/shop-talk/engine/shop-talk.mjs` is the lookup, one file with no dependencies. `skills/shop-talk/packs/` holds the words.
- `site/` is the site. `npm run site` rebuilds it, and works out the numbers on it from the real files. [docs/design.md](docs/design.md) explains how it was designed.
- `npm test` runs 29 tests: the lookup, the checks, the memory that chats share, and the site.

</details>

## Limits

- The check compares the words around a term with its definition. When that isn't clear, Claude reads the passage and decides, so it can be wrong.
- It proves that a page uses the word. It does not prove the definition is right. Claude drafted the definitions, so correct me where one is off.
- The lookup matches words, not meaning. Without Claude's guess, new wording often finds nothing.
- In a trade it doesn't know yet, the first request needs Claude and an internet connection. After that the word is on your computer.
- Wikipedia covers some trades better than others. A word it can't prove is still given to you, marked "not checked yet", but it isn't saved.
- English only.

## Credits and licence

[impeccable](https://github.com/pbakaus/impeccable) goes much deeper on design words. [motion-lexicon](https://github.com/pursuerlin/motion-lexicon) lets you play with each motion term. [apprentice](https://github.com/LTLJH/apprentice) teaches field terms by offering three options first. [WantWords](https://github.com/thunlp/WantWords) is a reverse dictionary for everyday language.

The paintings are in the public domain or CC0, and [docs/credits.md](docs/credits.md) lists each one. The site moves with [GSAP](https://gsap.com), under its own no-charge licence. The type is [Archivo](https://github.com/Omnibus-Type/Archivo), under the SIL Open Font License.

MIT, for everything in this repository except the files [docs/credits.md](docs/credits.md) lists. See [LICENSE](LICENSE).
