// ==UserScript==
// @name         pedantixHelper
// @namespace    http://tampermonkey.net/
// @version      1.4.0
// @description  Submits a list of words to Pédantix, one at a time, and waits for each result.
// @author       MisterRobot42
// @match        https://pedantix.certitudes.org/*
// @run-at       document-idle
// @inject-into  content
// @sandbox      DOM
// @grant        none
// @noframes
// ==/UserScript==

(() => {
    'use strict';

    // The 100 most frequent words in the Wikipedia introductions used in past puzzles.
    // Ranking published on November 29, 2026, in the original order.
    // https://github.com/AnthonyJungmann/pedantix_mots/blob/d27ea8fab81d72926d71c0dab8ea5d660f183fb5/mots.txt
    const mostUsed_common = [
        "de", "la", "et", "l", "le", "des", "les", "à", "en", "d",
        "est", "du", "une", "un", "par", "dans", "au", "qui", "ou", "il",
        "plus", "pour", "que", "son", "sur", "sont", "comme", "a", "avec", "se",
        "sa", "elle", "s", "ce", "aux", "ses", "siècle", "qu", "c", "pays",
        "entre", "cette", "mais", "sous", "après", "deux", "ont", "ville", "dont", "leur",
        "pas", "été", "aussi", "nord", "guerre", "ne", "autres", "ainsi", "être", "depuis",
        "également", "sud", "fait", "n", "notamment", "monde", "états", "ces", "empire", "même",
        "plusieurs", "grande", "on", "partie", "années", "jusqu", "où", "période", "état", "peut",
        "très", "nom", "ans", "puis", "politique", "lui", "royaume", "france", "bien", "fin",
        "forme", "mort", "europe", "selon", "premier", "encore", "unis", "lors", "ouest", "histoire",
    ];

    // Wait at least this long after the game responds before submitting the next word.
    const delayBetweenWords = 750;
    const responseTimeout = 45000;

    const form = document.querySelector('#form');
    const input = form?.querySelector('#guess');
    const submit = form?.querySelector('#guess-btn');
    const feedback = form?.querySelector('#error');
    const success = document.querySelector('#success');
    const words = mostUsed_common;
    if (!input || !submit || !feedback || !words.length) return;

    const controller = new AbortController();
    const { signal } = controller;
    const stop = document.createElement('button');
    stop.id = 'pedantix-helper-stop';
    stop.type = 'button';
    stop.className = 'guess-btn';
    stop.style.marginInlineEnd = '.4em';
    stop.textContent = 'Arrêter';
    stop.setAttribute('aria-label', 'Arrêter la saisie automatique');
    input.closest('.guessbox').before(stop);
    stop.addEventListener('click', () => controller.abort());
    signal.addEventListener('abort', () => stop.remove(), { once: true });

    // Stop automatic submissions as soon as the player types in the field.
    input.addEventListener('input', event => {
        if (event.isTrusted) controller.abort();
    }, { signal });
    window.addEventListener('pagehide', () => controller.abort(), { signal });

    function waitFor(readResult, timeoutMessage) {
        signal.throwIfAborted();
        return new Promise((resolve, reject) => {
            const observer = new MutationObserver(check);
            const timer = setTimeout(() => {
                if (!check()) finish(reject, new Error(timeoutMessage));
            }, responseTimeout);

            function finish(settle, value) {
                clearTimeout(timer);
                observer.disconnect();
                signal.removeEventListener('abort', cancel);
                settle(value);
            }

            function cancel() {
                finish(reject, signal.reason);
            }

            function check() {
                const result = readResult();
                if (!result) return false;
                finish(resolve, result);
                return true;
            }

            signal.addEventListener('abort', cancel, { once: true });
            observer.observe(form, {
                subtree: true,
                childList: true,
                characterData: true,
                attributes: true,
                attributeFilter: ['disabled', 'placeholder'],
            });
            check();
        });
    }

    function waitBetweenWords() {
        return new Promise(resolve => {
            const timer = setTimeout(finish, delayBetweenWords);
            function finish() {
                clearTimeout(timer);
                signal.removeEventListener('abort', finish);
                resolve();
            }
            signal.addEventListener('abort', finish, { once: true });
        });
    }

    async function submitWord(word) {
        // Pédantix clears the input and puts the normalized guess in its placeholder.
        const expected = word.replace(/[^-\p{L}\p{N}]/gu, '').toLowerCase();
        if (!expected) return;
        const startedAt = performance.now();
        input.value = word;
        const result = waitFor(() => {
            if (submit.disabled || input.value || input.placeholder !== expected) return '';
            return feedback.textContent.trim();
        }, `Aucune confirmation pour « ${word} » après 45 s.`);

        // Click the game's own submit button from the extension's isolated context.
        submit.click();
        const message = await result;
        if (/^(?:🟩|🟧|🟥|💚|🟠)+$/u.test(message)) return;

        const unknown = message === `Je ne trouve pas le mot ${expected}.`
            || /^Je ne trouve pas ce mot[.!]?$/iu.test(message);
        if (unknown) {
            // The game can also show this message when it rejects a click before sending a request.
            const url = new URL('/score', location.origin);
            url.searchParams.set('n', document.querySelector('#script')?.dataset.puzzleNumber);
            const sent = performance.getEntriesByName(url.href, 'resource')
                .some(entry => entry.initiatorType === 'fetch' && entry.startTime >= startedAt);
            if (sent) return;
            throw new Error(`« ${word} » n’a pas été envoyé par le jeu.`);
        }
        throw new Error(`« ${word} » : ${message}`);
    }

    async function run() {
        try {
            for (const [index, word] of words.entries()) {
                await waitFor(() => !submit.disabled, 'Le formulaire Pédantix est indisponible.');
                signal.throwIfAborted();
                if (input.value || success?.style.opacity === '1') break;
                stop.title = `Mot ${index + 1}/${words.length} : ${word}`;
                await submitWord(word);
                if (index + 1 < words.length) await waitBetweenWords();
            }
        } catch (error) {
            if (!signal.aborted) {
                const message = document.createElement('p');
                message.setAttribute('role', 'status');
                message.textContent = `Pédantix Helper arrêté. ${error.message}`;
                form.after(message);
            }
        } finally {
            controller.abort();
        }
    }

    void run();
})();
