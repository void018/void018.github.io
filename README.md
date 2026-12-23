# void018.com

The home page of VOID: a title screen, a character select for the eight members, and the social links. Plain HTML, CSS and JS with no build step.

```
index.html             all the text: the intro, each member (one <li> each) and the social links
assets/site.css        styles; member colors are near the top
assets/site.js         choosing, scrolling into the O, keyboard, game controller and sound
assets/figures.js      the 3D figures; each member's gear is one function in FIGURES
assets/three.js        three.js r188 (MIT), trimmed to the parts figures.js uses
assets/fonts/          Host Grotesk, and each member's name in the font of their own site
images/figures/        pictures of the figures, shown in the circles and when 3D isn't available
images/void_*          the original VOID logos
```

To see it with the 3D figures, run `python -m http.server` in this folder and open http://localhost:8000. Opened directly as a file, it shows pictures instead.

## Adding or changing a member

- Text and link: edit the member's `<li>` in `index.html`. `data-partner` is the co-op partner's id; leave it out if there is none.
- Colors: the `[data-id="..."]` lines in `assets/site.css`.
- A new member also needs a figure in `assets/figures.js` (`OUTFITS` and `FIGURES`), two pictures in `images/figures/`, and a font for the name, or the name falls back to Host Grotesk.
- The font files hold only the letters of each name, so a changed name needs a new font file.

## Publishing

GitHub Pages serves this repository at void018.com, so a push to `main` updates the live site.
