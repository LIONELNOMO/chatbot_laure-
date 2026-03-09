/**
 * ChatEngine.js
 * 
 * Moteur conversationnel du scénario "Le Mystère du Casier Magique".
 * Ce module isole toute la logique pédagogique du chatbot.
 * 
 * Architecture : Ce service est conçu pour être remplacé plus tard
 * par un appel API vers un backend Python (FastAPI/Flask) sans
 * modifier les composants React.
 * 
 * Modèle pédagogique : Question -> Feedback -> Correction (3 essais max)
 */

// ─── Constantes du scénario ─────────────────────────────────────────────────

const STEPS = {
    INTRO: 'INTRO',
    STEP_1_VALUE: 'STEP_1_VALUE',
    STEP_2_OVERWRITE: 'STEP_2_OVERWRITE',
    STEP_3_TYPE: 'STEP_3_TYPE',
    COMPLETED: 'COMPLETED',
};

// ─── Messages du Bot ─────────────────────────────────────────────────────────

const BOT_MESSAGES = {
    welcome: `Salut ! Prêt pour un petit défi de 2 minutes ? 🚀

Imagine qu'on a un casier vide qui s'appelle **score**. Si je te dis en algorithmique :

\`score = 10\`

Qu'est-ce qu'il y a dans le casier maintenant ?`,

    step1_success: `Parfait ! 🎯 Maintenant, attention au piège tactique.

Juste après, j'écris la commande :
\`score = score + 5\`

À ton avis, si j'ouvre le casier maintenant, je trouve quoi ?
**10, 5 ou 15 ?**`,

    step1_hint1: `Presque ! Regarde bien la commande \`score = 10\`. On a mis quoi à l'intérieur du casier _score_ ?`,

    step1_hint2: `Indice : Le chiffre **10** a été rangé dans le casier. Qu'est-ce qu'on y trouve donc ?`,

    step1_hint3: `C'est **10** ! Quand on écrit \`score = 10\`, on range le nombre 10 dans le casier appelé "score". C'est le principe de l'**affectation**.

Maintenant, attention au piège suivant. J'écris :
\`score = score + 5\`

Je trouve quoi dans le casier ? **10, 5 ou 15 ?**`,

    step2_wrong5_hint1: `Pas tout à fait ! C'est l'erreur classique, pas d'inquiétude 😉

Regarde bien la formule :
\`score = score + 5\`

C'est comme si on prenait ce qui était **déjà** dans la boîte (le 10) et qu'on rajoutait 5 bonbons dedans.

Du coup, 10 + 5, ça fait combien ?`,

    step2_wrong10_hint1: `Presque ! Le 10 ne reste pas tel quel. Regarde la formule :
\`score = score + 5\`

L'ordinateur prend la valeur actuelle de score (10), y ajoute 5, puis range le **résultat** dans score. Ça fait combien ?`,

    step2_hint2: `Décomposons ensemble :
1️⃣ L'ordinateur lit ce qu'il y a dans _score_ → c'est **10**
2️⃣ Il calcule : 10 + 5 = **?**
3️⃣ Il range le résultat dans _score_

Alors, c'est combien ?`,

    step2_hint3: `La réponse est **15** ! 🎯

Voici comment ça fonctionne :
\`score(nouveau) = score(ancien) + 5\`
\`score(nouveau) = 10 + 5 = 15\`

C'est le principe de l'**écrasement** : l'ancienne valeur (10) est remplacée par la nouvelle (15).`,

    step2_success: `Bingo ! 🌟 Tu as compris le principe de l'**écrasement** : on lit l'ancienne valeur (10), on fait le calcul (+5), et on range le nouveau résultat (15) à la place.

Dernier test éclair : Si je crée la variable \`nom = "Robot"\`, c'est une variable de type **Nombre** ou **Texte** ?`,

    step3_hint1: `Indice : Regarde bien les guillemets **" "** autour du mot Robot. En algorithmique, les guillemets servent à indiquer que c'est du...`,

    step3_hint2: `Les guillemets entourent toujours du **texte**. Un nombre, lui, s'écrit sans guillemets (ex: \`age = 15\`). Alors, "Robot" c'est du... ?`,

    step3_hint3: `C'est du **Texte** ! On appelle ça une **Chaîne de caractères** (ou _String_ en anglais).

Règle d'or :
- Avec guillemets → Texte (\`"Robot"\`, \`"Bonjour"\`)
- Sans guillemets → Nombre (\`10\`, \`3.14\`)`,

    step3_success: `Exactement ! 🎉 On appelle ça une **Chaîne de caractères** (ou _String_).

**Règle d'or :**
- Avec guillemets → Texte (\`"Robot"\`)
- Sans guillemets → Nombre (\`10\`)

🏆 **Mission accomplie !** Tu as validé tes bases sur les variables. Prêt pour s'attaquer aux conditions **SI** au prochain défi ?`,

    completed: `Tu as déjà terminé ce défi avec brio ! 🏆 Recharge la page pour recommencer, ou reviens demain pour le défi sur les conditions **SI**.`,
};

// ─── Visuels (état de la mémoire côté UI) ────────────────────────────────────

const VISUALS = {
    empty: { label: 'score', value: '?', code: '// Création de la variable...', highlight: 'neutral' },
    score10: { label: 'score', value: '10', code: 'score = 10', highlight: 'neutral' },
    scoreCalc: { label: 'score', value: '10', code: 'score = score + 5', highlight: 'processing' },
    score15: { label: 'score', value: '15', code: 'score = 15', highlight: 'success' },
    nomRobot: { label: 'nom', value: '"Robot"', code: 'nom = "Robot"', highlight: 'neutral' },
    nomRobotSuccess: { label: 'nom', value: '"Robot"', code: 'nom = "Robot"  // type: String', highlight: 'success' },
    completed: { label: '🏆', value: '✓', code: '// Mission accomplie !', highlight: 'success' },
};

// ─── Analyse de la réponse utilisateur ───────────────────────────────────────

function normalize(input) {
    return input
        .toLowerCase()
        .trim()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // supprimer accents
        .replace(/[^a-z0-9\s]/g, '');    // garder que lettres/chiffres
}

function matchesAny(input, keywords) {
    const n = normalize(input);
    return keywords.some(kw => n.includes(kw));
}

// ─── Moteur principal ────────────────────────────────────────────────────────

/**
 * Traite l'entrée utilisateur et retourne la réponse du bot.
 * 
 * @param {string} userInput - La réponse de l'élève
 * @param {string} currentStep - L'étape actuelle du scénario (ex: 'STEP_1_VALUE')
 * @param {number} attempts - Nombre de tentatives pour l'étape actuelle
 * 
 * @returns {{
 *   botMessage: string,
 *   nextStep: string,
 *   visual: object,
 *   isCorrect: boolean,
 *   resetAttempts: boolean
 * }}
 */
export function processInput(userInput, currentStep, attempts) {
    const input = normalize(userInput);

    switch (currentStep) {

        // ── Étape 1 : Que contient score après score = 10 ? ───────────────────
        case STEPS.STEP_1_VALUE: {
            const isCorrect = matchesAny(input, ['10', 'dix']);

            if (isCorrect) {
                return {
                    botMessage: BOT_MESSAGES.step1_success,
                    nextStep: STEPS.STEP_2_OVERWRITE,
                    visual: VISUALS.score10,
                    isCorrect: true,
                    resetAttempts: true,
                };
            }

            // Feedback progressif selon le nombre de tentatives
            if (attempts >= 2) {
                return {
                    botMessage: BOT_MESSAGES.step1_hint3,
                    nextStep: STEPS.STEP_2_OVERWRITE,
                    visual: VISUALS.score10,
                    isCorrect: false,
                    resetAttempts: true,
                };
            }

            return {
                botMessage: attempts === 0 ? BOT_MESSAGES.step1_hint1 : BOT_MESSAGES.step1_hint2,
                nextStep: STEPS.STEP_1_VALUE,
                visual: VISUALS.empty,
                isCorrect: false,
                resetAttempts: false,
            };
        }

        // ── Étape 2 : Que vaut score après score = score + 5 ? ────────────────
        case STEPS.STEP_2_OVERWRITE: {
            const is15 = matchesAny(input, ['15', 'quinze']);
            const is5 = matchesAny(input, ['5', 'cinq']) && !is15;
            const is10 = matchesAny(input, ['10', 'dix']) && !is15;

            if (is15) {
                return {
                    botMessage: BOT_MESSAGES.step2_success,
                    nextStep: STEPS.STEP_3_TYPE,
                    visual: VISUALS.score15,
                    isCorrect: true,
                    resetAttempts: true,
                };
            }

            if (attempts >= 2) {
                return {
                    botMessage: BOT_MESSAGES.step2_hint3 + '\n\n' + BOT_MESSAGES.step2_success,
                    nextStep: STEPS.STEP_3_TYPE,
                    visual: VISUALS.score15,
                    isCorrect: false,
                    resetAttempts: true,
                };
            }

            if (attempts === 0) {
                const msg = is5 ? BOT_MESSAGES.step2_wrong5_hint1
                    : is10 ? BOT_MESSAGES.step2_wrong10_hint1
                        : BOT_MESSAGES.step2_wrong5_hint1;
                return {
                    botMessage: msg,
                    nextStep: STEPS.STEP_2_OVERWRITE,
                    visual: VISUALS.scoreCalc,
                    isCorrect: false,
                    resetAttempts: false,
                };
            }

            return {
                botMessage: BOT_MESSAGES.step2_hint2,
                nextStep: STEPS.STEP_2_OVERWRITE,
                visual: VISUALS.scoreCalc,
                isCorrect: false,
                resetAttempts: false,
            };
        }

        // ── Étape 3 : Quel est le type de nom = "Robot" ? ─────────────────────
        case STEPS.STEP_3_TYPE: {
            const isCorrect = matchesAny(input, ['texte', 'text', 'chaine', 'string', 'caractere', 'mot', 'lettre']);

            if (isCorrect) {
                return {
                    botMessage: BOT_MESSAGES.step3_success,
                    nextStep: STEPS.COMPLETED,
                    visual: VISUALS.nomRobotSuccess,
                    isCorrect: true,
                    resetAttempts: true,
                };
            }

            if (attempts >= 2) {
                return {
                    botMessage: BOT_MESSAGES.step3_hint3 + '\n\n' + BOT_MESSAGES.step3_success,
                    nextStep: STEPS.COMPLETED,
                    visual: VISUALS.nomRobotSuccess,
                    isCorrect: false,
                    resetAttempts: true,
                };
            }

            return {
                botMessage: attempts === 0 ? BOT_MESSAGES.step3_hint1 : BOT_MESSAGES.step3_hint2,
                nextStep: STEPS.STEP_3_TYPE,
                visual: VISUALS.nomRobot,
                isCorrect: false,
                resetAttempts: false,
            };
        }

        case STEPS.COMPLETED:
            return {
                botMessage: BOT_MESSAGES.completed,
                nextStep: STEPS.COMPLETED,
                visual: VISUALS.completed,
                isCorrect: true,
                resetAttempts: false,
            };

        default:
            return {
                botMessage: BOT_MESSAGES.welcome,
                nextStep: STEPS.STEP_1_VALUE,
                visual: VISUALS.empty,
                isCorrect: true,
                resetAttempts: true,
            };
    }
}

/**
 * Retourne le message de bienvenue initial et l'état visuel de départ.
 */
export function getWelcome() {
    return {
        botMessage: BOT_MESSAGES.welcome,
        nextStep: STEPS.STEP_1_VALUE,
        visual: VISUALS.empty,
    };
}

export { STEPS };
