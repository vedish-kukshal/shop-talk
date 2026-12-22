# How the site was designed

## The idea

A trade word is hard to picture until you see it happen. So each word gets a room, and the room acts the word out. Geese arrive one at a time and that is *stagger*. A crowd leaves a lift and what remains is *white space*. A very sure horse turns out to have five legs, and the word on the floor has one l too many: *hallucination*.

## Reference

One lead reference: [HUMAN.md](https://www.human-md.ai/), found through [Lapa Ninja](https://www.lapa.ninja). I took three things from it: big flat rooms of colour, characters with a point of view, and scrolling that moves you from one room into the next. No image, character, text, typeface or code was copied from it.

The cast here is different on purpose. Every figure is cut from a painting that is free to use ([credits](credits.md)), and the furniture was modelled for this site in Blender.

## Hierarchy

- One thing leads each screen. In a room it is the word, set as large as the floor allows.
- The order is always the same: what you would say, what goes wrong, the trade word, then what to ask for.
- Pictures take most of every screen. Explanations stay under 45 words.
- One main action on the page: copy the install line.

## Spacing

Rooms use one unit: the window split into 160 by 100 (62 by 140 on a phone). Every actor, letter and line is placed in that unit, so the picture holds together at any size. Text never drops below a readable size, whatever the unit does. Phones have their own staging and are not a squeezed copy of the desktop.

## Colour

Each room has one wall and one floor, taken from painted shopfronts.

| Room | Wall | Floor |
| --- | --- | --- |
| The shop | red `#CB3720` | ink and cream tiles |
| Motion design | sky `#9FD0DF` | red |
| Web design | teal `#0C6458` | mustard `#F0C46A` |
| Cold email | mustard `#EDB840` | dark green `#12483F` |
| AI agents | salmon `#F2AC94` | wine `#6E2136` |
| LinkedIn | deep water `#1F7A99` to `#0E3450` | none |

Cream `#FFF3DA` is always paper or lettering. Bright yellow `#FFD04F` means "press this" or "you found it". A plaster texture lies over everything so flat colour still feels painted. The word board uses the same walls, so a colour means the same trade on both pages.

## Type

One family, Archivo, in one file. It runs from narrow to wide and thin to black, so the lettering can shout and the reading text can stay calm without a second typeface. What you say is light and wide. What the trade says is heavy and narrow.

## Motion

- Scrolling drives the rooms, forwards and backwards, so you control the joke's timing.
- Every change of room comes from the room itself. You go through the hole in a tag. Lift doors close. The page folds into an envelope. The horse pulls the next wall in behind it. Water rises.
- Things settle with one kind of slow-down. Letters and animals get a little bounce because they have weight.
- Small touches: the shopkeeper nods, the customer waves harder as you type, the sign swings when you scroll fast, and the bell times a real lookup.
- The page scrolled at the screen's full 60 frames a second in Chrome on my laptop, and the slowest single frame took 33 milliseconds.

If your device asks for less motion, the rooms become still pictures in a normal page, with every word and explanation in place.

## Honesty

The build script works out the accuracy and size figures from the real files. The speed was timed by hand and is kept in `site/measured.json`. The tests check that the page and the skill give the same answers. The page also says where other tools are better, and that my own with-and-without test found only small gaps.
