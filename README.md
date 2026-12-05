# PedantixHelper

**Français** · [English](README.en.md)

Je commençais toutes mes parties de [Pédantix](https://pedantix.certitudes.org/) par les mêmes mots, alors j’ai écrit un script pour les saisir à ma place. Il propose 100 mots courants, un par un, et attend la réponse du jeu avant de passer au suivant.

## 🛠️ Installation

1. Installe [Violentmonkey](https://violentmonkey.github.io/) ou [Tampermonkey](https://www.tampermonkey.net/) dans ton navigateur.
2. Copie le contenu de [`pedantixHelper.js`](pedantixHelper.js) dans un nouveau script et enregistre-le. Si tu as déjà PedantixHelper, remplace le code de ton script actuel.
3. Ouvre Pédantix. Le script démarre dès que le jeu est prêt.

Clique sur **Arrêter** à tout moment pour interrompre la liste.

## 📋 Liste de mots

Les mots viennent de [`pedantix_mots`, le projet d’Anthony Jungmann](https://github.com/AnthonyJungmann/pedantix_mots/blob/d27ea8fab81d72926d71c0dab8ea5d660f183fb5/mots.txt), qui les classe par fréquence dans les introductions Wikipédia des anciennes grilles. La liste est intégrée au script.

[Licence MIT](LICENSE)
