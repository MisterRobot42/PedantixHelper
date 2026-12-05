# PedantixHelper

[Français](README.md) · **English**

I kept typing the same few words at the start of every [Pédantix](https://pedantix.certitudes.org/) puzzle, so I wrote a script to do it for me. It tries 100 common words, one at a time, and waits for the game to respond before moving on.

## 🛠️ Install

1. Add [Violentmonkey](https://violentmonkey.github.io/) or [Tampermonkey](https://www.tampermonkey.net/) to your browser.
2. Copy [`pedantixHelper.js`](pedantixHelper.js) into a new userscript and save it. If you already have PedantixHelper, replace the code in the existing script.
3. Open Pédantix. The script starts when the game is ready.

Click **Arrêter** at any time to stop the list.

## 📋 Word list

The words come from [Anthony Jungmann’s `pedantix_mots`](https://github.com/AnthonyJungmann/pedantix_mots/blob/d27ea8fab81d72926d71c0dab8ea5d660f183fb5/mots.txt), a ranking based on the Wikipedia introductions used in past puzzles. The list is built into the script.

[MIT license](LICENSE)
