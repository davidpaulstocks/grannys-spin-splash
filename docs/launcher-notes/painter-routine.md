# Batch P0a painter's notes (2026-12-23, 15:15 to 16:00)

Batch P0a proved `docs/LAUNCHER_PIPELINE.md` version 2 on The Squirter, Slime Slinger and one card edit for the Paper Plane Launcher. **The method works: a rig painted from its own approved card held the identity on the first try for both launchers.** These notes are the routine and the traps, so the next painter is faster.

## What was used

- **Flow:** 2 generations at x4, so **8 native 2K pictures**, plus 1 upload (`card-tier1.jpeg`). Each generation took **60 to 70 s** (the progress shows as four `NN%` labels).
- **Gemini app:** 10 pictures made: Squirter rig a, b, c; Slime rig tries 1 to 4, b and c; Paper Plane card edit. Another 4 sends answered with an error and no picture. Each picture took **20 to 45 s**.
- **Tool that held the identity for rig-from-card: the Gemini app (Images, Nano Banana 3).** Both rigs were the same toy as their card on the first picture: parts, colours, proportions. Flow was not needed for rigs, so it was not tried.

## Flow: the card routine

1. Open `https://flow.google.com/project/998985d3-6caf-45d5-973e-7cecac7fc74a` in your own tab. The settings chip in the prompt bar ("Nano Banana 3 · x4") opens a popover; check it shows Image, 4:3, Nano Banana 3, 2k, Thinking High, x4, "0 credits". It did; nothing was changed.
2. **The style reference.** Press the prompt bar's "+" to open the picker and search "blaster". **The row "Painting six toy water bla..." is NOT the owner's sheet**: it is one of Claude's Flow-made gun sheets (race car, traffic light, train, trumpet, iceberg, crown). The owner's own sheet 1 (`_art_inbox/guns/sheet-1-guns.jpg`) is the row **"ref-owner-blasters-sheet1.jpg"**, normally the first row. To add it, click a row once to select it (the preview shows it), then press "Add to prompt". If you click the row that is already selected, it is added at once.
3. **The tier anchor card** (upload). Install the file-input catcher below, then go to "+", then "Upload media" (bottom left of the picker). `find` "caught file input 0" gives a ref, and `file_upload` it from a scratch copy (a repo file with a second hard link is refused). The upload appears as the top row, `card-tier1.jpeg`; select it and press "Add to prompt". It is now in the project, so later painters can pick it without uploading.
4. Click the prompt text and type the prompt. Check the length with JS (`[aria-label="What do you want to create?"]`.innerText.length), then press the arrow (bottom right of the box).
5. **Next card, same references:** on any tile of the last generation, open "More options" (the vertical dots in the tile's top-left on hover), choose "Reuse prompt", click into the text, press cmd+a then Delete, and type the new prompt. Both references come back. Do not use the row's reuse icon: it sits beside the row's Delete icon.
6. **Judge** with the grid overlay below: one screenshot shows the four 512x384 thumbnails, and a `zoom` on one quarter shows the details.
7. **Download:** on the tile, open "More options", then "Download ▸", then **"2K Original size"**. Its neighbours, 4K and 8K, are behind **"Upgrade" buttons: never press them.** For tile k of the top row, the More button is at `__moreBtn(100, 260, k)`, "Download" is about +74 x and +235 y from it, and "2K" about +194 x and +251 y; screenshot before clicking 2K. The file lands as `Toy_water_balloon_launcher_<hash>.jpg` or `Slime_launcher_toy_<hash>.jpg`, 2336x1752, about 1.4 MB.

## Gemini app: the rig and edit routine

1. Navigate the tab to `https://gemini.google.com/image`. This is Images mode ("Create with Nano Banana 3"), with "Create image" already ticked in the "+" menu. A fresh navigation also gives a fresh chat.
2. Install the file-input catcher (below) on every new page load.
3. **The prompt bar loads in one of two layouts.** Collapsed: "+" at about (546, 718) and "Upload files" at (610, 427). Expanded, with a row of aspect and Format chips under the box: "+" at about (546, 662) and "Upload files" at (610, 380), and a click at (546, 718) opens the aspect menu instead. **The first click after a page load is often swallowed**, and a second quick click then closes the menu again. Always take a small screenshot (scale 0.4) to see that the menu is open before clicking "Upload files"; check `window.__caught.length === 1` afterwards.
4. `find` "caught file input 0" and `file_upload` the paths in order: the card first, then `hands.jpeg`. One call with two paths keeps the order.
5. **Aspect:** for rigs choose **3:4** (aspect chip, then 3:4; the menu lists 1:1, 9:16, 3:4, 4:3 and 16:9). The rig comes back at **1728x2304**. For b and c edits of a 3:4 rig, choose 3:4 again. For an edit of an existing card, leave the default: it kept the input's shape (8:9 in, 8:9 out).
6. Focus the box **by its ref** (`find` "Enter a prompt for Gemini", then click the ref): typing after a coordinate click went nowhere once. Type, check `.innerText.length`, then press **Return** to send.
7. **About a third of first sends fail**, with "I seem to be encountering an error. Can I try something else for you?" or "I'm having a hard time fulfilling your request." **Resend the same text in the same chat** (the attachments stay in its context). This worked every time today (4 of 4).
8. **Download:** find the result's "More options" button (`__moreFor()` below), click it, then `find` "Download menuitem" and click that ref. The file lands as `Gemini_Generated_Image_<hash>.jpeg`. **A second download from the same page can take 10 to 20 s to appear**; wait before deciding it was blocked. A new navigation resets it. Move each file at once, after checking its mtime is under a minute old.
9. **Edits that re-compose do not take.** "Make the whole toy smaller and move it lower" and "make the hands smaller" changed nothing (Slime try 3). For composition faults (where the hands come from, how big they are), **start a new chat with the prompt plus a clarifying sentence**, not an edit. Edits that move one part (prongs, spring, knob) worked first time.

## Clarifying sentences that fixed a failure (Slime Slinger rig)

The plain rig prompt drew the hands coming in from the **left and right edges at mid-height**: the grips stick out sideways, so "hands come in from the bottom edge" lost to the grips. It also **heaped the slime**. This was added after the HANDS sentence (try 4, accepted):

> The hands hold the two round grips from below: two short cartoon forearms rise from the bottom edge of the picture, with the pink floral cuffs at the bottom edge, and the pull-knob sits between them; the grips are low in the picture, so that hands, forearms and cuffs together take at most a third of the picture's height. The green slime sits inside the cup as a flat glossy pool level with the rim, not heaped up above it.

The result still has hands and forearms at about 40% of the height (the spec says a third), and the cuffs stop about 8% above the bottom edge. Four tries could not get lower. **Suggestion for `prompt.py`:** give any spec whose grips stick out to the sides (plungers, cranks, handlebars) this "hold the grips from below, forearms from the bottom edge" sentence from the start, and leave room below the pull end, because frame b pulls it further down. In the Slime's frame b the knob ends 2% from the bottom edge.

## Things to tell the art director

- **Squirter spec:** `loaded` says "two thin orange rubber bands", while the pipeline's rule 3 says thick bands and the card prompt ends "no thin lines". Flow painted four thin bands. That looks right for a wrist rocket, but the words disagree.
- **Spec-to-picture extras that are now part of the object:** the Slime card added a tiny round dial and bolt heads on the cradle, and blue end caps and collars on the grips. The rig copied them faithfully, which is what we want.
- **Paper Plane:** the new card's handle is a short stub, as `cardEdit` asks, but the gate-six rig shows a long handle clasped in both hands. Either repaint its rig from the new card, or lengthen the card's handle.
- **The rig's gauge:** the Squirter rig shows the gauge face from behind, because the spec's `behind` asks for it. It is not physically right, but it reads as the same toy.

## Snippets that saved time (paste into `javascript_tool`)

File-input catcher (once per page load; stops the native picker and lets `file_upload` hand the file over):

```js
window.__caught = window.__caught || [];
if (!window.__origClick) {
  window.__origClick = HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click = function () {
    if (this.type === 'file') {
      if (!this.isConnected) {
        this.style.display = 'none';
        document.body.appendChild(this);
      }
      this.setAttribute('aria-label', 'caught file input ' + window.__caught.length);
      window.__caught.push(this);
      return;
    }
    return window.__origClick.call(this);
  };
}
if (!window.__origFSP) {
  window.__origFSP = window.showOpenFilePicker;
  window.showOpenFilePicker = () => Promise.reject(new DOMException('blocked', 'AbortError'));
}
```

Flow, wait for a generation (run twice or three times; it returns about 26 s of progress):

```js
const pct = () =>
  [...document.querySelectorAll('*')]
    .filter((e) => e.children.length === 0 && /^\d{1,3}%$/.test(e.textContent.trim()))
    .map((e) => e.textContent.trim());
let out = [];
for (let i = 0; i < 13; i++) {
  const p = pct();
  out.push(p.join(',') || '-');
  if (i > 2 && !p.length) break;
  await new Promise((r) => setTimeout(r, 2000));
}
out.join(' | ');
```

Flow, show the newest four thumbnails full size (one screenshot; click the overlay or remove `#__pgrid` to close):

```js
window.__showGrid = (t0, t1) => {
  document.getElementById('__pgrid')?.remove();
  const imgs = [...document.querySelectorAll('img')]
    .filter((i) => {
      const r = i.getBoundingClientRect();
      return r.top > t0 && r.top < t1 && r.width > 100;
    })
    .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  const d = document.createElement('div');
  d.id = '__pgrid';
  d.style.cssText =
    'position:fixed;inset:0;z-index:2147483647;background:#ddd;display:grid;grid-template-columns:repeat(2,auto);gap:4px;justify-content:center;align-content:start';
  imgs.forEach((im, k) => {
    const c = document.createElement('img');
    c.src = im.src;
    c.style.cssText = 'width:512px;display:block;background:#fff';
    d.append(c);
  });
  d.onclick = () => d.remove();
  document.body.append(d);
  return imgs.length;
};
__showGrid(100, 260);
```

Flow, the "More options" button of tile k in the top row:

```js
window.__moreBtn = (t0, t1, k) => {
  const imgs = [...document.querySelectorAll('img')]
    .filter((i) => {
      const r = i.getBoundingClientRect();
      return r.top > t0 && r.top < t1 && r.width > 100;
    })
    .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  let p = imgs[k];
  for (let i = 0; i < 8 && p; i++) {
    p = p.parentElement;
    if (p.querySelectorAll('button').length >= 3) break;
  }
  const r = [...p.querySelectorAll('button')]
    .find((b) => b.getAttribute('aria-label') === 'More options')
    .getBoundingClientRect();
  return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
};
__moreBtn(100, 260, 0);
```

Gemini, wait for the answer (it returns when the picture is ready or an error is shown):

```js
for (let k = 0; k < 14; k++) {
  const stop = !!document.querySelector('button[aria-label*="Stop" i]');
  const t = document.querySelector('main')?.innerText || '';
  if (!stop && /ready|hard time|error/i.test(t.slice(t.lastIndexOf('Gemini said')))) break;
  await new Promise((r) => setTimeout(r, 2000));
}
const t = document.querySelector('main')?.innerText || '';
t.slice(t.lastIndexOf('Gemini said'), t.lastIndexOf('Gemini said') + 90);
```

Gemini, show the result large (the last picture in the chat), and find its "More options" button:

```js
document.getElementById('__pgrid')?.remove();
const imgs = [...document.querySelectorAll('img')].filter((i) => i.naturalWidth > 300);
const d = document.createElement('div');
d.id = '__pgrid';
d.style.cssText =
  'position:fixed;inset:0;z-index:2147483647;background:#ccc;display:flex;justify-content:center';
const c = document.createElement('img');
c.src = imgs[imgs.length - 1].src;
c.style.cssText = 'height:766px;background:#fff';
d.append(c);
d.onclick = () => d.remove();
document.body.append(d);
window.__moreFor = () => {
  document.getElementById('__pgrid')?.remove();
  const im = [...document.querySelectorAll('img')]
    .filter((i) => i.getBoundingClientRect().width > 200 && i.naturalWidth > 300)
    .pop();
  im.scrollIntoView({ block: 'center' });
  let p = im,
    b = null;
  for (let i = 0; i < 10 && p && !b; i++) {
    p = p.parentElement;
    b = [...p.querySelectorAll('button')].find(
      (x) => x.getAttribute('aria-label') === 'More options',
    );
  }
  const r = b.getBoundingClientRect();
  return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)];
};
__moreFor();
```

Checking pictures locally (`_tools/`, Python with PIL and numpy):

- `python3 _tools/side.py out.jpg 1400 card.jpeg rig-a.jpeg` puts the pictures side by side at one height, for the card-vs-rig gate.
- `python3 _tools/frames.py <prefix> rig-a.jpeg rig-b.jpeg rig-c.jpeg` writes `<prefix>-abc.jpg` (three across) and `<prefix>-diff.jpg` (red = changed against a). It prints each frame's changed share of the drawn pixels: check 7 wants a sixth or more, with no red on hands or body.

The review sheets of this batch are in `_review_P0a/`.

## Downloads hygiene

Files land in `~/Downloads` and gain a second hard link within seconds (something on this Mac links them). Move each file into the inbox right away. Copy any file to scratch before uploading it. `~/Downloads` held 328 entries before and after this batch. The old `Unconfirmed 930199.crdownload` there is the owner's: leave it.
