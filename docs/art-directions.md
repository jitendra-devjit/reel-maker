# Art directions (8 look)

Niyam: **style = nishaan banane ka tareeka, sirf rang nahi.** (anidoodle) Har look me peeche ka design, card, headline ka animation, caption aur cut alag hain. `web/src/remotion/index.tsx` me `STYLES`.

| Look | Kaisa dikhta hai | Kab |
|---|---|---|
| neon | gehra, grid, glow, uchhalte shabd, peela caption box (user ka pasandida base) | agent, AI, tokens |
| sunset | garam gehra, dots, upar uthte shabd, underline caption, grain | video, creator tools |
| ocean | neela, ghoomti kirnein, glass card, side se aate shabd, pill caption | agent, productivity |
| matrix | hara code barish, type hote shabd, scanlines, bar caption | terminal, CLI, dev |
| brutal | cream kaagaz, moti kaali line, hard shadow, bade flat shape, on-twos cut | list, free tools, design |
| hud | cyan/amber, scan line, kone ke bracket, type hote shabd | security, system |
| sticker | pastel blob, sticker card (safed kinara), Bungee font, on-twos | design, fun, image |
| editorial | kaala + cream, italic serif, patli lakeeren, ek laal rang, grain | gehri jaanch, video |

## Director kaise chunta hai (`director.py`)
Topic ke shabd se fit wale look, phir **pichli 3 reels me jo nahi aaya** aur sabse kam use hua. Format bhi isi tarah (`kahani`, `ginti`, `pehle-baad`, `cheatsheet`, `gehri-jaanch`). Record `out/*/script.json` ke `style` aur `format`.

## Kabhi mat bhejo (motionmaxxing se, hamare reels ke liye)
- Banawati ginti ya stat jo research me nahi mili. Asli tasveer ya asli number hi.
- Har scene me ek hi layout (heading upar, card beech me) lagataar 3 se zyada baar.
- Ek hi look pichli 3 reels jaisa.
- Aakhir me lambi end card. CTA chhota aur tez.
- Har cheez par zoor. Ek frame me ek hi cheez chamke.

## Naya look jodna
`STYLES` me ek entry, `FIT`/`STYLES` list `director.py` me, is table me ek line. Phir `out/looks` jaisa frame sheet banakar 4 scene par dekho.
