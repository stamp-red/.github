# The artwork behind STAMP

[STAMP](https://github.com/stamp-red) · [MAPP](https://github.com/stamp-red/MAPP) · [Mathematical foundations](https://github.com/stamp-red/MAPP/tree/main/research)

The current [STAMP profile](https://github.com/stamp-red) and [MAPP README](https://github.com/stamp-red/MAPP) use approved red, black and white silk compositions with the gecko and fox. Linked artwork slices have matching stills for reduced motion.

## Earlier artwork

The [organization profile](https://github.com/stamp-red) previously opened with a barn owl and drifting feathers. The eclipse film and the moving strip of company logos come from the [STAMP website](https://stamp-red.github.io/#philosophy). Each company appears in the [exposure reports](./EXPOSURES.md), with a link to the disclosure or reporting.

The [MAPP project banner](./profile/hub/mapp-flight-loop.webp) and an earlier [MAPP README](https://github.com/stamp-red/MAPP) showed a silver luna moth beneath an eclipse. The rings on its wings echo the corona. We created the illustration with OpenAI ImageGen. In the animation, the forewings lift first, the hindwings follow and the long tails sway as the wings open again. Small lights follow the orbit through drifting dust. A [still version](./profile/hub/mapp.webp) keeps the wings open.

The [square MAPP avatar](https://github.com/stamp-red/MAPP/blob/main/.github/art/mapp-avatar.png) previously used the folded map, skull-shaped island and terminal lettering. Its hexadecimal labels spell MAPP, HTTP, DIFF and OFFLINE. The profile uses Latin Modern and [Unscii Thin](https://viznut.fi/unscii/). Still images replace the animations when reduced motion is enabled.

The same moth appears in three different kinds of light in the original films. It lights the hands on the [team page](./README.md), falls into shadow against the eclipse in MAPP, then rises through the dust of an open book in the research collection.

## Earlier profile colors

The profile draws the lettering and artwork in black on light pages and white on dark pages. The background stays transparent. The exposure ribbon keeps its red accents.

After updating the original artwork in `profile/hub/`, run `node render-profile.mjs` to rebuild `profile/hub/ink/`. Each SVG contains the original animation or still and follows the page’s color scheme. The ribbon uses the same logo sequence for animation and reduced motion.

The [owl banner](./profile/hub/ink/stamp-wing-loop.svg) combines two movements. The SVG lifts the folded wing at the shoulder and fans the long feathers at the wrist. The original WebP supplies the drifting feathers and dust. To check the wing, watch the pale stripe below the owl’s cheek and the lower wingtip as they rise and settle. The face and lettering should stay still.

## Sources

- The hands come from a [public domain reproduction of Michelangelo’s *Creation of Adam*](https://commons.wikimedia.org/wiki/File:Michelangelo_-_Creation_of_Adam_%28cropped%29.jpg). The gestures were isolated, repositioned and lit independently.
- The wing textures come from [*Satin White Moth (Palpita flegia)*](https://commons.wikimedia.org/wiki/File:Satin_White_Moth_%28Palpita_flegia%29_%2823380162336%29.jpg) by Christopher Johnson for Insects Unlocked, University of Texas at Austin, 2015, [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The moving wings use separate curved surfaces for the forewings and hindwings.
- The corona comes from the [1919 Sobral eclipse photograph](https://commons.wikimedia.org/wiki/File:1919_eclipse_positive.jpg), published by F. W. Dyson, A. S. Eddington and C. Davidson in 1920. The scan is in the public domain.
- The book carries printed details from STAMP’s mathematical foundations manuscripts. The smaller studies follow the six papers in order.
- The silver divider adapts [Denoax’s moving profile divider](https://github.com/Denoax/Denoax/blob/15f1e626b121cce45aaf5f5b521b1c075a3b856d/assets/tabs/project-divider-glide.svg) to grayscale.

## Still images

[The hands](./profile/stamp-still.webp) · [The eclipse](https://github.com/stamp-red/MAPP/blob/main/mapp-still.webp) · [The book](https://github.com/stamp-red/MAPP/blob/main/research/art/foundations-still.webp)
