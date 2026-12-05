import type { Unit } from '../types/curriculum';

export const unit3: Unit = {
  id: 'unit-3',
  number: 3,
  titleFr: "Qu'est-ce qu'on mange ?",
  titleEn: 'What are we eating?',
  subtitle:
    'Shopping at the market & organic grocer, ordering at a bistro, partitives, and [i] / [y] / [u]',
  bookPages: {
    methode: 'pp. 45–58',
    cahier: 'pp. 31–42',
  },
  colorToken: '#0F766E',
  lessons: [
    // =========================================================================
    // LESSON 3.1: Au marché & Les courses
    // =========================================================================
    {
      id: 'u3-l1',
      unitNumber: 3,
      lessonNumber: 1,
      titleFr: 'Au marché & Les courses',
      titleEn: 'At the market & Grocery shopping',
      durationMin: 25,
      sourceRef: 'Méthode pp. 46–49 · Cahier pp. 31–33',
      goal: {
        situation:
          'You are buying fresh produce and staples at a French neighborhood market and organic grocer (*épicerie bio*), asking prices, and paying at the counter.',
        objectives: [
          'Distinguish places (`à la boulangerie`) from shopkeepers (`chez le boulanger`)',
          'Order exact quantities (`un kilo de…`, `une bouteille d’…`) and handle singular vs plural nouns',
          'Ask prices (`Combien ça coûte ?`) and pay by card or cash (`par carte / en espèces`)',
        ],
        teacherIntro:
          "Welcome to Unité 3! In France, food shopping isn't just one big supermarket run—people still love stopping by specialized neighborhood shops. In this lesson you'll learn the exact phrases shopkeepers expect to hear, why you use `chez` for the baker but `à la` for the bakery, and how to handle quantities without falling into the Duolingo `des` trap.",
        cultureNote: {
          title: 'Local Markets, Paniers Bio & Anti-Waste Apps',
          body: 'Many neighborhoods have weekly CSA-style produce baskets (*paniers bio* like *Mon panier local*) picked up at a local florist or grocer. For small neighborhood purchases under 10–15 €, many French shops still post a *"Minimum 15 € par carte"* sign—so keeping a bit of cash (*des espèces*) in your wallet is always smart!',
        },
      },
      dialogue: {
        id: 'u3-l1-dlg',
        title: "À l'épicerie bio",
        context:
          'Madame Berthier and Monsieur Peltier are doing their weekly shopping at their local organic grocer in France.',
        audioId: 'u3_l1_dlg',
        lines: [
          {
            id: 'u3_l1_l1',
            speaker: "L'épicière",
            voice: 'yvette',
            fr: "Bonjour ! C'est à qui ?",
            en: "Hello! Who's next?",
            phoneticsHint: '[bɔ̃ʒuʁ sɛt‿a ki]',
            liaisonMarkup: "Bonjou{r} ! C'e{st}‿à qui ?",
          },
          {
            id: 'u3_l1_l2',
            speaker: 'Madame Berthier',
            voice: 'charline',
            fr: "C'est à moi ! Bonjour madame. Je voudrais une bouteille d'huile d'olive et deux kilos de pommes de terre, s'il vous plaît.",
            en: "It's me! Hello ma'am. I would like a bottle of olive oil and two kilos of potatoes, please.",
            phoneticsHint: '[sɛt‿a mwa | ʒə vudʁɛ yn butɛj dɥil dɔliv]',
            liaisonMarkup:
              "C'e{st}‿à moi ! Bonjou{r} madam{e}. J{e} voudrai{s}‿un{e} bouteill{e} d'{h}uil{e} d'oliv{e} e{t} deu{x} kilo{s} d{e} pomm{es} d{e} terr{e}, s'il vou{s} plaî{t}.",
          },
          {
            id: 'u3_l1_l3',
            speaker: "L'épicière",
            voice: 'yvette',
            fr: 'Voilà ! Et avec ceci ? Ce sera tout ?',
            en: 'Here you go! Anything else? Will that be all?',
            phoneticsHint: '[vwala | e avɛk səsi | sə səʁa tu]',
            liaisonMarkup: 'Voilà ! E{t}‿avec ceci ? C{e} sera tou{t} ?',
          },
          {
            id: 'u3_l1_l4',
            speaker: 'Madame Berthier',
            voice: 'charline',
            fr: 'Non, je voudrais aussi six œufs bio, un fromage de chèvre et un pot de yaourt.',
            en: 'No, I would also like six organic eggs, a goat cheese, and a pot of yogurt.',
            phoneticsHint: '[nɔ̃ ʒə vudʁɛ osi siz‿ø bjo]',
            liaisonMarkup:
              'No{n}, j{e} voudrai{s}‿aussi six‿œuf{s} bio, u{n} fromag{e} d{e} chèvr{e} e{t}‿u{n} po{t} d{e} yaour{t}.',
          },
          {
            id: 'u3_l1_l5',
            speaker: 'Monsieur Peltier',
            voice: 'yves',
            fr: 'Excusez-moi, combien coûte le jus de pomme local ?',
            en: 'Excuse me, how much does the local apple juice cost?',
            phoneticsHint: '[ɛkskyze mwa kɔ̃bjɛ̃ kut lə ʒy də pɔm lɔkal]',
            liaisonMarkup:
              'Excuse{z}-moi, combie{n} coût{e} l{e} ju{s} d{e} pomm{e} local ?',
          },
          {
            id: 'u3_l1_l6',
            speaker: "L'épicière",
            voice: 'yvette',
            fr: 'Il coûte trois euros cinquante. Alors, madame Berthier, ça fait dix-huit euros quarante. Vous payez comment ? Par carte ou en espèces ?',
            en: 'It costs three euros fifty. Now, Madame Berthier, that comes to eighteen euros forty. How are you paying? By card or in cash?',
            phoneticsHint: '[il kut tʁwaz‿øʁo sɛ̃kɑ̃t | dizɥit‿øʁo kaʁɑ̃t]',
            liaisonMarkup:
              'Il coût{e} trois‿euro{s} cinquant{e}. Alor{s}, madam{e} Berthier, ça fai{t} dix-huit‿euro{s} quarant{e}. Vou{s} paye{z} commen{t} ? Pa{r} cart{e} ou e{n}‿espèc{es} ?',
          },
          {
            id: 'u3_l1_l7',
            speaker: 'Madame Berthier',
            voice: 'charline',
            fr: "Par carte bancaire, s'il vous plaît. Merci beaucoup !",
            en: 'By bank card, please. Thank you very much!',
            phoneticsHint: '[paʁ kaʁt bɑ̃kɛʁ sil vu plɛ]',
            liaisonMarkup:
              "Pa{r} cart{e} bancair{e}, s'il vou{s} plaî{t}. Merci beaucou{p} !",
          },
        ],
        comprehension: [
          {
            id: 'u3_l1_comp1',
            prompt: 'Which item does Madame Berthier NOT buy at the organic grocer?',
            options: [
              'A bottle of olive oil',
              'Six organic eggs',
              'A baguette and croissants',
              'A goat cheese',
            ],
            answerIndex: 2,
            hint: 'Check lines 2 and 4—you buy bread at the boulangerie, not here.',
            feedback:
              'Exact ! She buys olive oil, two kilos of potatoes, six organic eggs, goat cheese, and a pot of yogurt.',
          },
          {
            id: 'u3_l1_comp2',
            prompt: 'How much does the local apple juice cost?',
            options: ['3,40 €', '3,50 €', '18,40 €'],
            answerIndex: 1,
            hint: 'Listen to line 6: "Il coûte trois euros..."',
            feedback:
              'Bravo ! The apple juice is 3,50 € (*trois euros cinquante*). 18,40 € is Madame Berthier’s total.',
          },
          {
            id: 'u3_l1_comp3',
            prompt: 'How does Madame Berthier pay?',
            options: [
              'In cash (*en espèces*)',
              'By bank card (*par carte bancaire*)',
              'Online (*en ligne*)',
            ],
            answerIndex: 1,
            hint: 'Look at the final line of the dialogue.',
            feedback:
              'Très bien ! She pays *par carte bancaire*. Note the preposition *par* with *carte*, vs *en* with *espèces*.',
          },
        ],
      },
      teacherNotes: [
        {
          id: 'u3_l1_tn1',
          kind: 'vocab',
          title: 'Shops vs Shopkeepers: à la boulangerie vs chez le boulanger',
          explanation:
            'In French, where you go changes the preposition! Use **au / à la / à l’ / aux** before a **place**, and **chez + le / la / l’ / les** before a **person** (the artisan or shopkeeper).',
          beyondDuolingo:
            'French speakers switch effortlessly between the place and the person: *"Je vais à la boulangerie"* and *"Je vais chez la boulangère"* mean the exact same errand! Remember *chez* literally means "at the place/home of", so you never put *chez* before a building like *chez le marché* or *chez la boucherie*.',
          table: {
            headers: ['Le lieu (au / à la / à l’ / aux)', 'Le / La commerçant(e) (chez…)', 'What you buy'],
            rows: [
              {
                cells: ['à la boulangerie', 'chez le boulanger / la boulangère', 'le pain, la baguette, les croissants'],
                audioId: 'u3_l1_tbl_boulangerie',
                audioText: 'à la boulangerie, chez le boulanger',
              },
              {
                cells: ['à la boucherie', 'chez le boucher / la bouchère', 'la viande, le poulet'],
                audioId: 'u3_l1_tbl_boucherie',
                audioText: 'à la boucherie, chez le boucher',
              },
              {
                cells: ['à la poissonnerie', 'chez le poissonnier / la poissonnière', 'le poisson'],
                audioId: 'u3_l1_tbl_poissonnerie',
                audioText: 'à la poissonnerie, chez le poissonnier',
              },
              {
                cells: ['à la fromagerie', 'chez le fromager / la fromagère', 'le fromage (de chèvre)'],
                audioId: 'u3_l1_tbl_fromagerie',
                audioText: 'à la fromagerie, chez le fromager',
              },
              {
                cells: ['à l’épicerie', 'chez l’épicier / l’épicière', 'l’huile d’olive, le riz, les pâtes'],
                audioId: 'u3_l1_tbl_epicerie',
                audioText: "à l'épicerie, chez l'épicier",
              },
              {
                cells: ['au marché / au supermarché / aux caisses', '—', 'les fruits et légumes frais'],
                audioId: 'u3_l1_tbl_marche',
                audioText: 'au marché, au supermarché, aux caisses automatiques',
              },
            ],
          },
          examples: [
            {
              fr: 'Pour le poisson, on va chez le poissonnier.',
              en: 'For fish, we go to the fishmonger.',
              ipa: '[puʁ lə pwasɔ̃ ɔ̃ va ʃe lə pwasɔnje]',
              audioId: 'u3_l1_ex_tn1_1',
            },
            {
              fr: 'Le dimanche, j’achète les croissants à la boulangerie.',
              en: 'On Sundays, I buy croissants at the bakery.',
              ipa: '[lə dimɑ̃ʃ ʒaʃɛt le kʁwasɑ̃ a la bulɑ̃ʒʁi]',
              audioId: 'u3_l1_ex_tn1_2',
            },
            {
              fr: 'Il y a du monde aux caisses automatiques.',
              en: 'There are lots of people at the self-checkout counters.',
              ipa: '[il j‿a dy mɔ̃d o kɛs‿otɔmatik]',
              audioId: 'u3_l1_ex_tn1_3',
            },
          ],
        },
        {
          id: 'u3_l1_tn2',
          kind: 'grammar',
          title: 'Plural Nouns & Three Essential Shopping Verbs (acheter, payer, aller)',
          explanation:
            'Most French nouns form the plural by adding a silent **-s** (`un panier → des paniers`, `une bouteille → des bouteilles`). Notice three vital shopping verbs: **acheter** takes a grave accent (`è`) in the boot forms (`j’achète, tu achètes, il achète, ils achètent`), **payer** can be spelled `je paie` or `je paye`, and **aller** is irregular (`je vais, tu vas, il va, nous allons, vous allez, ils vont`).',
          beyondDuolingo:
            'Because the plural `-s` is completely silent in French, you cannot hear the difference between *poivron* and *poivrons* by itself! Your ears must catch the article before it: *un* `[œ̃]` vs *des* `[de]`, *le* `[lə]` vs *les* `[le]`.',
          table: {
            headers: ['Pronoun', 'acheter (to buy)', 'payer (to pay)', 'aller (to go)'],
            rows: [
              {
                cells: ['je / j’', 'j’achète', 'je paie / paye', 'je vais'],
                audioId: 'u3_l1_tbl_v1',
                audioText: "j'achète, je paie, je vais",
              },
              {
                cells: ['tu', 'tu achètes', 'tu paies / payes', 'tu vas'],
                audioId: 'u3_l1_tbl_v2',
                audioText: 'tu achètes, tu paies, tu vas',
              },
              {
                cells: ['il / elle / on', 'il achète', 'elle paie / paye', 'on va'],
                audioId: 'u3_l1_tbl_v3',
                audioText: 'il achète, elle paie, on va',
              },
              {
                cells: ['nous', 'nous achetons', 'nous payons', 'nous allons'],
                audioId: 'u3_l1_tbl_v4',
                audioText: 'nous achetons, nous payons, nous allons',
              },
              {
                cells: ['vous', 'vous achetez', 'vous payez', 'vous allez'],
                audioId: 'u3_l1_tbl_v5',
                audioText: 'vous achetez, vous payez, vous allez',
              },
              {
                cells: ['ils / elles', 'ils achètent', 'elles paient / payent', 'ils vont'],
                audioId: 'u3_l1_tbl_v6',
                audioText: 'ils achètent, elles paient, ils vont',
              },
            ],
          },
          examples: [
            {
              fr: 'Nous achetons un panier complet par semaine.',
              en: 'We buy a full basket per week.',
              ipa: '[nuz‿aʃtɔ̃ œ̃ panje kɔ̃plɛ paʁ səmɛn]',
              audioId: 'u3_l1_ex_tn2_1',
            },
            {
              fr: 'Vous payez comment ? Par carte ou en espèces ?',
              en: 'How are you paying? By card or in cash?',
              ipa: '[vu peje kɔmɑ̃ | paʁ kaʁt u ɑ̃n‿ɛspɛs]',
              audioId: 'u3_l1_ex_tn2_2',
            },
          ],
        },
        {
          id: 'u3_l1_tn3',
          kind: 'vocab',
          title: 'Quantities & Containers: always de / d’, never des!',
          explanation:
            'After any container, weight, or quantity word, use **de** (or **d’** before a vowel/silent h)—even when the item inside is plural!',
          beyondDuolingo:
            'English says "a kilo of apples", and learners often try *un kilo des pommes*. In French, the container locks the preposition to plain **de**: *un kilo de pommes*, *une boîte de sardines*, *une bouteille d’huile d’olive*.',
          examples: [
            {
              fr: 'Je voudrais une boîte de thon et un paquet de pâtes.',
              en: 'I would like a can of tuna and a pack of pasta.',
              ipa: '[ʒə vudʁɛ yn bwat də tɔ̃ e œ̃ pakɛ də pat]',
              audioId: 'u3_l1_ex_tn3_1',
            },
            {
              fr: 'Tu achètes un pot de crème et deux kilos de tomates ?',
              en: 'Are you buying a tub of cream and two kilos of tomatoes?',
              ipa: '[ty aʃɛt œ̃ po də kʁɛm e dø kilo də tɔmat]',
              audioId: 'u3_l1_ex_tn3_2',
            },
            {
              fr: 'Ça coûte combien, la salade ?',
              en: 'How much does the lettuce cost?',
              ipa: '[sa kut kɔ̃bjɛ̃ la salad]',
              audioId: 'u3_l1_ex_tn3_3',
            },
          ],
        },
        {
          id: 'u3_l1_tn4',
          kind: 'culture',
          title: 'Polite French Counter Phrases That Open Doors',
          explanation:
            'Always greet with **Bonjour** before asking a question—walking straight to the counter and saying *"Combien coûte… ?"* feels abrupt in France. Listen for **"C’est à qui ?"** ("Who’s next?") and **"Ce sera tout ?"** ("Will that be all?").',
          examples: [
            {
              fr: 'Bonjour madame, je voudrais deux bouteilles de jus de pomme.',
              en: 'Hello ma’am, I would like two bottles of apple juice.',
              ipa: '[bɔ̃ʒuʁ madam ʒə vudʁɛ dø butɛj də ʒy də pɔm]',
              audioId: 'u3_l1_ex_tn4_1',
            },
          ],
        },
      ],
      exercises: [
        {
          kind: 'listening-choice',
          id: 'u3_l1_ex1',
          source: 'Cahier p. 31 ex. 2 · p. 32 ex. 1',
          instruction: 'Listen carefully to the article and preposition—singular or plural, place or person?',
          items: [
            {
              id: 'u3_l1_ex1_i1',
              audioId: 'u3_l1_ex1_a1',
              audioText: 'Quatre yaourts, s’il vous plaît.',
              audioVoice: 'yvette',
              prompt: 'What do you hear?',
              options: ['un yaourt', 'quatre yaourts'],
              answerIndex: 1,
              hint: 'Listen to the number before the noun.',
              feedback: 'Oui ! « Quatre yaourts » (plural with -s).',
            },
            {
              id: 'u3_l1_ex1_i2',
              audioId: 'u3_l1_ex1_a2',
              audioText: 'Le panier bio est disponible vendredi.',
              audioVoice: 'yves',
              prompt: 'Singular or plural?',
              options: ['le panier (singular)', 'les paniers (plural)'],
              answerIndex: 0,
              hint: 'Focus on the vowel in the article: [lə] vs [le].',
              feedback: 'Exact ! « Le panier » is singular ([lə]).',
            },
            {
              id: 'u3_l1_ex1_i3',
              audioId: 'u3_l1_ex1_a3',
              audioText: 'Tu vas chez le boulanger ?',
              audioVoice: 'charline',
              prompt: 'Which preposition and noun do you hear?',
              options: ['à la boulangerie', 'chez le boulanger'],
              answerIndex: 1,
              hint: 'Listen for "chez" + a person.',
              feedback: 'Bravo ! « Chez le boulanger » uses chez + person.',
            },
            {
              id: 'u3_l1_ex1_i4',
              audioId: 'u3_l1_ex1_a4',
              audioText: 'Pour le poisson, on va à la poissonnerie.',
              audioVoice: 'yvette',
              prompt: 'Which destination do you hear?',
              options: ['à la poissonnerie', 'chez la poissonnière'],
              answerIndex: 0,
              hint: 'Listen to the ending: -erie (shop) vs -ière (person).',
              feedback: 'Très bien ! « À la poissonnerie » is the shop itself.',
            },
          ],
        },
        {
          kind: 'match-pairs',
          id: 'u3_l1_ex2',
          source: 'Méthode p. 49 · Cahier p. 33 ex. 3',
          instruction: 'Match each French grocery quantity with its English meaning. Click the audio icon to hear each phrase.',
          pairs: [
            {
              id: 'u3_l1_ex2_p1',
              left: 'une boîte de thon',
              leftAudioId: 'u3_l1_ex2_a1',
              leftAudioText: 'une boîte de thon',
              right: 'a tin/can of tuna',
              explanation: 'Use « une boîte de… » for canned goods or boxed biscuits.',
            },
            {
              id: 'u3_l1_ex2_p2',
              left: 'un paquet de riz',
              leftAudioId: 'u3_l1_ex2_a2',
              leftAudioText: 'un paquet de riz',
              right: 'a packet of rice',
              explanation: 'Dry staples like pasta, flour, or rice come in « un paquet de… ».',
            },
            {
              id: 'u3_l1_ex2_p3',
              left: 'une bouteille de jus de pomme',
              leftAudioId: 'u3_l1_ex2_a3',
              leftAudioText: 'une bouteille de jus de pomme',
              right: 'a bottle of apple juice',
              explanation: '« Une bouteille de… » is feminine.',
            },
            {
              id: 'u3_l1_ex2_p4',
              left: 'un kilo de poires',
              leftAudioId: 'u3_l1_ex2_a4',
              leftAudioText: 'un kilo de poires',
              right: 'a kilo of pears',
              explanation: 'Notice « de poires » (never « des poires » after « un kilo »).',
            },
            {
              id: 'u3_l1_ex2_p5',
              left: 'un pot de crème',
              leftAudioId: 'u3_l1_ex2_a5',
              leftAudioText: 'un pot de crème',
              right: 'a pot/tub of cream',
              explanation: 'Dairy tubs like yogurt or crème fraîche use « un pot de… ».',
            },
          ],
        },
        {
          kind: 'fill-blank',
          id: 'u3_l1_ex3',
          source: 'Méthode p. 48 ex. 4 · Cahier p. 32 ex. 4',
          instruction: 'Complete each sentence with the right preposition: au, à la, à l’, aux, or chez.',
          wordBank: ['au', 'à la', "à l'", 'aux', 'chez'],
          items: [
            {
              id: 'u3_l1_ex3_i1',
              before: 'Pour acheter le poisson, je vais ',
              after: ' le poissonnier.',
              answers: ['chez'],
              audioId: 'u3_l1_ex3_a1',
              audioText: 'Pour acheter le poisson, je vais chez le poissonnier.',
              hint: '« Le poissonnier » is a person.',
              feedback: 'Oui ! Use « chez » before a person or profession.',
            },
            {
              id: 'u3_l1_ex3_i2',
              before: 'Les Français aiment aller ',
              after: ' boulangerie pour acheter le pain.',
              answers: ['à la'],
              audioId: 'u3_l1_ex3_a2',
              audioText: 'Les Français aiment aller à la boulangerie pour acheter le pain.',
              hint: '« La boulangerie » is a feminine place.',
              feedback: 'Exact ! Place + feminine singular = « à la boulangerie ».',
            },
            {
              id: 'u3_l1_ex3_i3',
              before: 'Tu vas ',
              after: ' marché pour acheter les produits frais ?',
              answers: ['au'],
              audioId: 'u3_l1_ex3_a3',
              audioText: 'Tu vas au marché pour acheter les produits frais ?',
              hint: '« Le marché » is masculine singular (à + le = ?).',
              feedback: 'Bravo ! à + le contracts to « au ».',
            },
            {
              id: 'u3_l1_ex3_i4',
              before: 'Pourquoi tu ne vas pas ',
              after: ' caisses automatiques ?',
              answers: ['aux'],
              audioId: 'u3_l1_ex3_a4',
              audioText: 'Pourquoi tu ne vas pas aux caisses automatiques ?',
              hint: '« Les caisses » is plural (à + les = ?).',
              feedback: 'Parfait ! à + les contracts to « aux ».',
            },
            {
              id: 'u3_l1_ex3_i5',
              before: 'Je vais ',
              after: ' épicerie demain.',
              answers: ["à l'"],
              audioId: 'u3_l1_ex3_a5',
              audioText: "Je vais à l'épicerie demain.",
              hint: '« Épicerie » begins with a vowel.',
              feedback: "Très bien ! Before a vowel or silent h, use « à l' ».",
            },
          ],
        },
        {
          kind: 'multiple-choice',
          id: 'u3_l1_ex4',
          source: 'Cahier p. 32 ex. 5 · p. 33 ex. 4',
          instruction: 'Choose the correct verb form or payment method.',
          items: [
            {
              id: 'u3_l1_ex4_i1',
              prompt: 'Elles ___ à la boulangerie ce matin.',
              options: ['va', 'allons', 'vont'],
              answerIndex: 2,
              hint: 'Conjugate « aller » with « elles » (they).',
              feedback: 'Exact ! « Elles vont à la boulangerie. »',
            },
            {
              id: 'u3_l1_ex4_i2',
              prompt: 'Mon fils ___ le pain au marché.',
              options: ['achète', 'achete', 'achètes'],
              answerIndex: 0,
              hint: 'Remember the grave accent è in singular forms of « acheter ».',
              feedback: 'Oui ! « Il achète » takes an è so the syllable opens cleanly.',
            },
            {
              id: 'u3_l1_ex4_i3',
              prompt: 'Vous ___ comment, Monsieur ?',
              options: ['paie', 'payez', 'payons'],
              answerIndex: 1,
              hint: 'Look at the subject « vous ».',
              feedback: 'Bravo ! « Vous payez comment ? »',
            },
            {
              id: 'u3_l1_ex4_i4',
              prompt:
                'You have 10 € in cash. The card minimum is 15 €. You buy 2 kg potatoes (1,50 €/kg), 2 kg tomatoes (2,50 €/kg), and 1 pack of spaghetti (1 €). How do you pay?',
              options: [
                'Par carte bancaire (total is 16 €)',
                'En espèces (total is 9 €)',
                'Impossible—you don’t have enough cash',
              ],
              answerIndex: 1,
              hint: 'Calculate: (2 × 1,50) + (2 × 2,50) + 1 = ?',
              feedback:
                'Bien calculé ! 3 € + 5 € + 1 € = 9 €. Since 9 € is under the 15 € card minimum, you pay *en espèces* with your 10 € note!',
            },
          ],
        },
        {
          kind: 'sort-categories',
          id: 'u3_l1_ex5',
          source: 'Méthode pp. 48–49 · Cahier p. 32',
          instruction: 'Sort each phrase depending on whether it uses a place preposition (au / à la / à l’ / aux) or a person preposition (chez).',
          categories: [
            { id: 'place', label: 'Place (au / à la / à l’ / aux)' },
            { id: 'person', label: 'Person / Artisan (chez…)' },
          ],
          items: [
            {
              id: 'u3_l1_ex5_i1',
              text: 'à la boulangerie',
              audioId: 'u3_l1_ex5_a1',
              categoryId: 'place',
              feedback: 'Boulangerie is a place → « à la boulangerie ».',
            },
            {
              id: 'u3_l1_ex5_i2',
              text: 'chez le boucher',
              audioId: 'u3_l1_ex5_a2',
              categoryId: 'person',
              feedback: 'Le boucher is a person → « chez le boucher ».',
            },
            {
              id: 'u3_l1_ex5_i3',
              text: 'au marché',
              audioId: 'u3_l1_ex5_a3',
              categoryId: 'place',
              feedback: 'Le marché is a place → « au marché ».',
            },
            {
              id: 'u3_l1_ex5_i4',
              text: 'chez la fromagère',
              audioId: 'u3_l1_ex5_a4',
              categoryId: 'person',
              feedback: 'La fromagère is the cheese seller → « chez la fromagère ».',
            },
            {
              id: 'u3_l1_ex5_i5',
              text: "à l'épicerie",
              audioId: 'u3_l1_ex5_a5',
              categoryId: 'place',
              feedback: "Épicerie is a shop → « à l'épicerie ».",
            },
            {
              id: 'u3_l1_ex5_i6',
              text: "chez l'épicier",
              audioId: 'u3_l1_ex5_a6',
              categoryId: 'person',
              feedback: "L'épicier is the grocer → « chez l'épicier ».",
            },
          ],
        },
      ],
      speaking: {
        repeatDrills: [
          {
            id: 'u3_l1_rep1',
            fr: "Je voudrais une bouteille d'huile d'olive, s'il vous plaît.",
            en: 'I would like a bottle of olive oil, please.',
            tip: 'Keep the rhythm smooth: « une bouteille d’huile d’olive » links cleanly with no pause.',
            audioId: 'u3_l1_rep_a1',
          },
          {
            id: 'u3_l1_rep2',
            fr: 'Combien coûte le fromage de chèvre ?',
            en: 'How much does the goat cheese cost?',
            tip: 'Notice « coûte » sounds like [kut]—the -e at the end is silent.',
            audioId: 'u3_l1_rep_a2',
          },
          {
            id: 'u3_l1_rep3',
            fr: 'Vous payez par carte ou en espèces ?',
            en: 'Are you paying by card or in cash?',
            tip: 'Make the nasal liaison « en‿espèces » [ɑ̃n‿ɛspɛs].',
            audioId: 'u3_l1_rep_a3',
          },
          {
            id: 'u3_l1_rep4',
            fr: 'Pour le poisson, je vais chez le poissonnier.',
            en: 'For fish, I go to the fishmonger.',
            tip: 'Remember « chez » + person; pronounce « poissonnier » [pwasɔnje].',
            audioId: 'u3_l1_rep_a4',
          },
        ],
        roleplay: {
          scenario:
            'You step up to the counter at a small organic grocery (*épicerie bio*) in France to buy olive oil and rice, ask the price, and pay.',
          turns: [
            {
              id: 'u3_l1_rp1',
              partnerLineFr: "Bonjour ! C'est à qui ? Je vous écoute !",
              partnerLineEn: "Hello! Who's next? I'm listening!",
              partnerAudioId: 'u3_l1_rp_p1',
              partnerVoice: 'yvette',
              userPromptEn:
                'Greet her politely and ask for a bottle of olive oil and a packet of rice.',
              modelAnswerFr:
                "Bonjour madame ! Je voudrais une bouteille d'huile d'olive et un paquet de riz, s'il vous plaît.",
              modelAnswerAudioId: 'u3_l1_rp_m1',
              hints: ['Bonjour madame !', 'Je voudrais…', "une bouteille d'huile d'olive", 'un paquet de riz'],
            },
            {
              id: 'u3_l1_rp2',
              partnerLineFr: "Voilà ! Ce sera tout, ou vous prenez autre chose ?",
              partnerLineEn: 'Here you are! Will that be all, or are you getting anything else?',
              partnerAudioId: 'u3_l1_rp_p2',
              partnerVoice: 'yvette',
              userPromptEn:
                'Say that is all, and ask how much it costs.',
              modelAnswerFr: "Ce sera tout, merci. Combien ça coûte, s'il vous plaît ?",
              modelAnswerAudioId: 'u3_l1_rp_m2',
              hints: ['Ce sera tout', 'Combien ça coûte ?'],
            },
            {
              id: 'u3_l1_rp3',
              partnerLineFr: 'Ça fait neuf euros cinquante. Vous payez par carte ou en espèces ?',
              partnerLineEn: 'That’s nine euros fifty. Are you paying by card or in cash?',
              partnerAudioId: 'u3_l1_rp_p3',
              partnerVoice: 'yvette',
              userPromptEn: 'Say you are paying in cash and thank her.',
              modelAnswerFr: 'Je paie en espèces, voilà dix euros. Merci beaucoup, bonne journée !',
              modelAnswerAudioId: 'u3_l1_rp_m3',
              hints: ['en espèces', 'Merci beaucoup'],
            },
          ],
        },
        practiceWithNico: {
          title: 'Grocery Run Roleplay with Nico (2 min)',
          scenario:
            'Tonight, pretend you and Nico are planning dinner and splitting up the neighborhood errands. Tell him which shops you are going to and what quantities to grab.',
          prompts: [
            {
              fr: 'Je vais à la boulangerie pour acheter une baguette.',
              en: "I'm going to the bakery to buy a baguette.",
              audioId: 'u3_l1_nico1',
            },
            {
              fr: 'Tu vas chez le fromager pour un fromage de chèvre ?',
              en: 'Can you go to the cheese shop for a goat cheese?',
              audioId: 'u3_l1_nico2',
            },
            {
              fr: 'N’oublie pas deux kilos de tomates et un pot de crème !',
              en: "Don't forget two kilos of tomatoes and a pot of cream!",
              audioId: 'u3_l1_nico3',
            },
          ],
          tipForNico:
            'Nico can play the shopkeeper for 60 seconds: ask "C’est à qui ?", "Ce sera tout ?", and "Vous payez comment ?".',
        },
      },
    },

    // =========================================================================
    // LESSON 3.2: Au bistrot & Commander
    // =========================================================================
    {
      id: 'u3-l2',
      unitNumber: 3,
      lessonNumber: 2,
      titleFr: 'Au bistrot & Commander',
      titleEn: 'At the bistro & Ordering food',
      durationMin: 25,
      sourceRef: 'Méthode pp. 52–53 · Cahier pp. 34–35',
      goal: {
        situation:
          'You are reading the daily specials at a French bistro, ordering food and drinks with partitive articles, and sharing your honest opinion about the meal.',
        objectives: [
          'Use partitive articles (`du, de la, de l’, des`) for unspecified amounts—and switch to `de / d’` after `ne… pas` or `beaucoup de`',
          'Conjugate 2nd-group `-ir` verbs (`choisir`, `finir`) alongside `manger` and `faire`',
          'Express food preferences (`C’est délicieux !`, `Je ne mange pas de viande`) and ask natural questions',
        ],
        teacherIntro:
          "Partitives (`du`, `de la`, `des`) are one of the biggest things that separate real French from literal English translation. In English you can say 'I want water' or 'I eat fish' with zero article. In French, an uncountable food *must* carry a partitive—until you say 'no' (`pas de viande`). Let's master that switch today inside a cozy Grenoble bistro!",
        cultureNote: {
          title: 'Le Plat du Jour & Sur Place ou à Emporter',
          body: 'Many neighborhood bistros post a chalkboard (*l’ardoise*) each morning with a *plat du jour* (around 12–15 €) and a *formule* combining starter + main or main + dessert. At casual cafés and bakeries, you’ll always hear *"Sur place ou à emporter ?"* (for here or to go).',
        },
      },
      dialogue: {
        id: 'u3-l2-dlg',
        title: 'Au Picknick Restaurant',
        context:
          'Claire and Sohan are having lunch at Picknick Restaurant in Grenoble and ordering with the waiter.',
        audioId: 'u3_l2_dlg',
        lines: [
          {
            id: 'u3_l2_l1',
            speaker: 'Le serveur',
            voice: 'fabrice',
            fr: 'Bonjour ! Vous avez choisi ?',
            en: 'Hello! Have you decided?',
            phoneticsHint: '[bɔ̃ʒuʁ | vuz‿ave ʃwazi]',
            liaisonMarkup: 'Bonjou{r} ! Vou{s}‿ave{z} choisi ?',
          },
          {
            id: 'u3_l2_l2',
            speaker: 'Claire',
            voice: 'yvette',
            fr: "Oui ! Pour moi, quel est le plat du jour, s'il vous plaît ?",
            en: 'Yes! For me, what is today’s special, please?',
            phoneticsHint: '[wi | puʁ mwa kɛl ɛ lə pla dy ʒuʁ]',
            liaisonMarkup: "Oui ! Pou{r} moi, quel e{st} l{e} pla{t} du jou{r}, s'il vou{s} plaî{t} ?",
          },
          {
            id: 'u3_l2_l3',
            speaker: 'Le serveur',
            voice: 'fabrice',
            fr: "Aujourd'hui, nous proposons du magret de canard avec du riz sauvage, ou des pâtes fraîches aux quatre fromages.",
            en: 'Today we are offering duck breast with wild rice, or fresh four-cheese pasta.',
            phoneticsHint: '[oʒuʁdɥi nu pʁopozɔ̃ dy maɡʁɛ də kanaʁ]',
            liaisonMarkup:
              "Aujourd'{h}ui, nou{s} proposon{s} du magre{t} d{e} canar{d} avec du ri{z} sauvag{e}, ou de{s} pât{es} fraîch{es} au{x} quatr{e} fromag{es}.",
          },
          {
            id: 'u3_l2_l4',
            speaker: 'Sohan',
            voice: 'yves',
            fr: "J'adore les pâtes aux quatre fromages ! Je choisis les pâtes, s'il vous plaît. Et toi, Claire ?",
            en: 'I love four-cheese pasta! I’m choosing the pasta, please. And you, Claire?',
            phoneticsHint: '[ʒadɔʁ le pat‿o katʁ fʁɔmaʒ | ʒə ʃwazi le pat]',
            liaisonMarkup:
              "J'ador{e} le{s} pâtes‿au{x} quatr{e} fromag{es} ! J{e} choisi{s} le{s} pât{es}, s'il vou{s} plaî{t}. E{t} toi, Clair{e} ?",
          },
          {
            id: 'u3_l2_l5',
            speaker: 'Claire',
            voice: 'yvette',
            fr: "Moi, je ne mange pas de viande aujourd'hui. Est-ce que vous avez du poisson ou une quiche aux légumes ?",
            en: "I'm not eating meat today. Do you have any fish or a vegetable quiche?",
            phoneticsHint: '[mwa ʒə nə mɑ̃ʒ pa də vjɑ̃d oʒuʁdɥi]',
            liaisonMarkup:
              "Moi, j{e} n{e} mang{e} pa{s} d{e} viand{e} aujourd'{h}ui. E{st}-c{e} qu{e} vou{s}‿ave{z} du poisso{n} ou un{e} quich{e} au{x} légum{es} ?",
          },
          {
            id: 'u3_l2_l6',
            speaker: 'Le serveur',
            voice: 'fabrice',
            fr: 'Nous avons une quiche aux courgettes avec un peu de salade verte. Et comme boisson ?',
            en: 'We have a zucchini quiche with a bit of green salad. And to drink?',
            phoneticsHint: '[nuz‿avɔ̃ yn kiʃ o kuʁʒɛt avɛk œ̃ pø də salad vɛʁt]',
            liaisonMarkup:
              'Nou{s}‿avon{s} un{e} quich{e} au{x} courgett{es} avec u{n} peu d{e} salad{e} vert{e}. E{t} comm{e} boisso{n} ?',
          },
          {
            id: 'u3_l2_l7',
            speaker: 'Claire',
            voice: 'yvette',
            fr: "Une carafe d'eau et un jus de pomme, s'il vous plaît. Et en dessert, nous prenons deux tartes aux pommes !",
            en: 'A carafe of tap water and an apple juice, please. And for dessert, we’ll take two apple tarts!',
            phoneticsHint: '[yn kaʁaf do e œ̃ ʒy də pɔm | dø taʁt‿o pɔm]',
            liaisonMarkup:
              "Un{e} caraf{e} d'eau e{t}‿u{n} ju{s} d{e} pomm{e}, s'il vou{s} plaî{t}. E{t}‿e{n} desser{t}, nou{s} prenon{s} deu{x} tartes‿au{x} pomm{es} !",
          },
        ],
        comprehension: [
          {
            id: 'u3_l2_comp1',
            prompt: 'What does Sohan order for his main dish?',
            options: [
              'Duck breast with wild rice',
              'Fresh four-cheese pasta',
              'A zucchini quiche',
            ],
            answerIndex: 1,
            hint: 'Check line 4 where Sohan replies to the waiter.',
            feedback: 'Exact ! Sohan says « Je choisis les pâtes » (four-cheese pasta).',
          },
          {
            id: 'u3_l2_comp2',
            prompt: 'Why does Claire ask for fish or a vegetable quiche?',
            options: [
              'She does not eat meat today',
              'She hates cheese',
              'She already ate lunch',
            ],
            answerIndex: 0,
            hint: 'Look at line 5: « je ne mange pas de… »',
            feedback:
              'Oui ! She says « Je ne mange pas de viande aujourd’hui »—notice how « de la viande » becomes « de viande » in the negative!',
          },
          {
            id: 'u3_l2_comp3',
            prompt: 'What do Claire and Sohan order for dessert?',
            options: [
              'Chocolate cake',
              'Two apple tarts',
              'Vanilla ice cream',
            ],
            answerIndex: 1,
            hint: 'Check the very last line of the dialogue.',
            feedback: 'Bravo ! They order « deux tartes aux pommes ».',
          },
        ],
      },
      teacherNotes: [
        {
          id: 'u3_l2_tn1',
          kind: 'grammar',
          title: 'Partitive Articles (du, de la, de l’, des) & the Negative Rule (pas de)',
          explanation:
            'When you talk about an unspecified amount of food or drink ("some fish", "some water", or just "pasta"), French requires a partitive article: **du** (masc.), **de la** (fem.), **de l’** (vowel/silent h), **des** (plural). However, in a negative sentence (**ne… pas**) or after quantity words (**un peu de, beaucoup de**), ALL four forms collapse into **de** or **d’**!',
          beyondDuolingo:
            'Duolingo drills *du pain* and *de la salade*, then suddenly hits you with *pas de pain*. The secret is simple: positive uncountable = *du / de la / de l’ / des*; zero or measured amount (*pas de*, *beaucoup de*, *un peu de*) = plain **de / d’**!',
          table: {
            headers: ['Category', 'Form', 'Example'],
            rows: [
              {
                cells: ['Masculine singular', 'du (de + le)', 'du poisson, du fromage'],
                audioId: 'u3_l2_tbl_p1',
                audioText: 'du poisson, du fromage',
              },
              {
                cells: ['Feminine singular', 'de la', 'de la viande, de la farine'],
                audioId: 'u3_l2_tbl_p2',
                audioText: 'de la viande, de la farine',
              },
              {
                cells: ['Before vowel / silent h', "de l'", "de l'eau, de l'huile d'olive"],
                audioId: 'u3_l2_tbl_p3',
                audioText: "de l'eau, de l'huile d'olive",
              },
              {
                cells: ['Plural', 'des (de + les)', 'des pâtes, des légumes'],
                audioId: 'u3_l2_tbl_p4',
                audioText: 'des pâtes, des légumes',
              },
              {
                cells: ['Negative / Quantity', "pas de / d' · beaucoup de", "pas de viande, pas d'eau, un peu de sel"],
                audioId: 'u3_l2_tbl_p5',
                audioText: "pas de viande, pas d'eau, un peu de sel",
              },
            ],
          },
          examples: [
            {
              fr: 'Il n’y a pas d’huile d’olive, mais on a du beurre.',
              en: "There isn't any olive oil, but we have some butter.",
              ipa: '[il n‿ja pa dɥil dɔliv mɛ ɔ̃n‿a dy bœʁ]',
              audioId: 'u3_l2_ex_tn1_1',
            },
            {
              fr: 'Une quiche avec beaucoup de poivre et pas beaucoup de sel.',
              en: 'A quiche with lots of pepper and not much salt.',
              ipa: '[yn kiʃ avɛk boku də pwavʁ e pa boku də sɛl]',
              audioId: 'u3_l2_ex_tn1_2',
            },
          ],
        },
        {
          id: 'u3_l2_tn2',
          kind: 'grammar',
          title: '2nd-Group -ir Verbs (choisir, finir) + manger & faire',
          explanation:
            'Regular **-ir** verbs (2nd group) like **choisir** (to choose) and **finir** (to finish) add **-iss-** in the plural forms (`nous choisissons, vous choisissez, ils choisissent`). Also watch **manger**, which keeps an extra `e` in `nous mangeons` to keep the `g` soft, and irregular **faire** (`je fais, nous faisons, vous faites, ils font`).',
          beyondDuolingo:
            'Two spelling/sound traps to watch: in `nous mangeons`, the `e` is only there so `g` sounds like `[ʒ]` (not hard "mang-on"). And in `nous faisons`, `ai` is pronounced `[ə]` ("fuh-zon"), even though it is spelled `ai`!',
          table: {
            headers: ['Pronoun', 'choisir', 'finir', 'manger', 'faire'],
            rows: [
              {
                cells: ['je', 'choisis', 'finis', 'mange', 'fais'],
                audioId: 'u3_l2_tbl_v1',
                audioText: 'je choisis, je finis, je mange, je fais',
              },
              {
                cells: ['tu', 'choisis', 'finis', 'manges', 'fais'],
                audioId: 'u3_l2_tbl_v2',
                audioText: 'tu choisis, tu finis, tu manges, tu fais',
              },
              {
                cells: ['il / elle / on', 'choisit', 'finit', 'mange', 'fait'],
                audioId: 'u3_l2_tbl_v3',
                audioText: 'elle choisit, il finit, on mange, il fait',
              },
              {
                cells: ['nous', 'choisissons', 'finissons', 'mangeons', 'faisons'],
                audioId: 'u3_l2_tbl_v4',
                audioText: 'nous choisissons, nous finissons, nous mangeons, nous faisons',
              },
              {
                cells: ['vous', 'choisissez', 'finissez', 'mangez', 'faites'],
                audioId: 'u3_l2_tbl_v5',
                audioText: 'vous choisissez, vous finissez, vous mangez, vous faites',
              },
              {
                cells: ['ils / elles', 'choisissent', 'finissent', 'mangent', 'font'],
                audioId: 'u3_l2_tbl_v6',
                audioText: 'ils choisissent, elles finissent, ils mangent, elles font',
              },
            ],
          },
          examples: [
            {
              fr: 'Mes enfants choisissent toujours le steak-frites.',
              en: 'My kids always choose steak and fries.',
              ipa: '[mez‿ɑ̃fɑ̃ ʃwazis tuʒuʁ lə stɛk fʁit]',
              audioId: 'u3_l2_ex_tn2_1',
            },
            {
              fr: 'Nous faisons la cuisine ensemble ce soir.',
              en: "We're cooking together tonight.",
              ipa: '[nu fəzɔ̃ la kɥizin ɑ̃sɑ̃bl sə swaʁ]',
              audioId: 'u3_l2_ex_tn2_2',
            },
          ],
        },
        {
          id: 'u3_l2_tn3',
          kind: 'vocab',
          title: 'Giving Your Opinion on Food (Donner une appréciation)',
          explanation:
            'To react naturally when tasting a dish, move beyond just *bon*: use **C’est délicieux !**, **C’est pas mal** ("pretty good / not bad"), **Ce n’est pas bon**, **C’est mauvais**, or **Ça n’a pas de goût** ("it’s tasteless").',
          examples: [
            {
              fr: "J'adore ta cuisine ! Tes plats et tes desserts sont délicieux !",
              en: 'I love your cooking! Your mains and desserts are delicious!',
              ipa: '[ʒadɔʁ ta kɥizin | te pla e te desɛʁ sɔ̃ delisjø]',
              audioId: 'u3_l2_ex_tn3_1',
            },
            {
              fr: "Ça n'a pas de goût, je préfère la cuisine de la maison.",
              en: 'It has no flavor, I prefer home cooking.',
              ipa: '[sa na pa də ɡu]',
              audioId: 'u3_l2_ex_tn3_2',
            },
          ],
        },
        {
          id: 'u3_l2_tn4',
          kind: 'grammar',
          title: 'Everyday Questions: Est-ce que… ? vs Qu’est-ce que… ?',
          explanation:
            'Put **Est-ce que** in front of any statement to make a clear yes/no question (`Est-ce qu’on a des tomates ?`). For "What…?", use **Qu’est-ce que** at the start (`Qu’est-ce qu’on mange ?`) or casual **quoi** at the end (`On mange quoi ?`).',
          beyondDuolingo:
            'With friends or your partner, *"On mange quoi ?"* or *"Tu prends quoi ?"* sounds warm and completely natural—save stiff verb-subject inversion for formal writing.',
          examples: [
            {
              fr: "Est-ce qu'on a des tomates pour la salade ?",
              en: 'Do we have any tomatoes for the salad?',
              ipa: '[ɛs kɔ̃n‿a de tɔmat puʁ la salad]',
              audioId: 'u3_l2_ex_tn4_1',
            },
            {
              fr: "Qu'est-ce qu'on mange ce soir ?",
              en: 'What are we eating tonight?',
              ipa: '[kɛs kɔ̃ mɑ̃ʒ sə swaʁ]',
              audioId: 'u3_l2_ex_tn4_2',
            },
          ],
        },
      ],
      exercises: [
        {
          kind: 'listening-choice',
          id: 'u3_l2_ex1',
          source: 'Cahier p. 34 ex. 1 · p. 35 ex. 4',
          instruction: 'Listen and pick the exact sentence or verb you hear.',
          items: [
            {
              id: 'u3_l2_ex1_i1',
              audioId: 'u3_l2_ex1_a1',
              audioText: "Je voudrais de l'eau, s'il vous plaît.",
              audioVoice: 'yvette',
              prompt: 'What does the speaker ask for?',
              options: ['un verre de vin', "de l'eau", 'du café'],
              answerIndex: 1,
              hint: "Listen after « Je voudrais »: do you hear « de l'eau »?",
              feedback: "Exact ! « Je voudrais de l'eau, s'il vous plaît. »",
            },
            {
              id: 'u3_l2_ex1_i2',
              audioId: 'u3_l2_ex1_a2',
              audioText: 'On finit les courses et on va à la maison !',
              audioVoice: 'yves',
              prompt: 'Which verb is used?',
              options: ['On choisit', 'On finit', 'On fait'],
              answerIndex: 1,
              hint: 'Listen to the first verb after « On ».',
              feedback: 'Oui ! « On finit les courses » (from finir).',
            },
            {
              id: 'u3_l2_ex1_i3',
              audioId: 'u3_l2_ex1_a3',
              audioText: 'Nous choisissons le croque-monsieur végétarien en entrée.',
              audioVoice: 'charline',
              prompt: 'Which ending do you hear on the verb?',
              options: ['choisit', 'choisissons', 'choisissent'],
              answerIndex: 1,
              hint: 'The subject is « nous ».',
              feedback: 'Bravo ! « Nous choisissons » with the -iss- plural stem.',
            },
            {
              id: 'u3_l2_ex1_i4',
              audioId: 'u3_l2_ex1_a4',
              audioText: 'Benoît achète du beurre, mais il n’achète pas de viande.',
              audioVoice: 'fabrice',
              prompt: 'What does Benoît NOT buy?',
              options: ['du beurre', 'de viande', 'des pâtes'],
              answerIndex: 1,
              hint: 'Listen to the negative clause at the end.',
              feedback: 'Parfait ! « Il n’achète pas de viande. »',
            },
          ],
        },
        {
          kind: 'fill-blank',
          id: 'u3_l2_ex2',
          source: 'Méthode p. 53 ex. 3 · Cahier p. 34 ex. 3',
          instruction: 'Complete with the right partitive or negative/quantity form: du, de la, de l’, des, de.',
          wordBank: ['du', 'de la', "de l'", 'des', 'de'],
          items: [
            {
              id: 'u3_l2_ex2_i1',
              before: 'Isa adore le poisson, elle mange ',
              after: ' poisson à la maison.',
              answers: ['du'],
              audioId: 'u3_l2_ex2_a1',
              audioText: 'Isa adore le poisson, elle mange du poisson à la maison.',
              hint: '« Poisson » is masculine singular in a positive sentence.',
              feedback: 'Oui ! Masculine singular positive = « du poisson ».',
            },
            {
              id: 'u3_l2_ex2_i2',
              before: 'Jean-Luc aime les pâtes, il mange beaucoup ',
              after: ' pâtes.',
              answers: ['de'],
              audioId: 'u3_l2_ex2_a2',
              audioText: 'Jean-Luc aime les pâtes, il mange beaucoup de pâtes.',
              hint: '« Beaucoup » is a quantity expression.',
              feedback: 'Exact ! After « beaucoup », always use plain « de » (never « des »).',
            },
            {
              id: 'u3_l2_ex2_i3',
              before: 'Je suis végétarienne, je ne mange pas ',
              after: ' viande.',
              answers: ['de'],
              audioId: 'u3_l2_ex2_a3',
              audioText: 'Je suis végétarienne, je ne mange pas de viande.',
              hint: 'Negative sentence: « ne… pas »!',
              feedback: 'Bravo ! Negative « ne… pas » turns « de la viande » into « pas de viande ».',
            },
            {
              id: 'u3_l2_ex2_i4',
              before: 'Mes enfants mangent ',
              after: ' glace après le repas.',
              answers: ['de la'],
              audioId: 'u3_l2_ex2_a4',
              audioText: 'Mes enfants mangent de la glace après le repas.',
              hint: '« La glace » is feminine singular.',
              feedback: 'Très bien ! Feminine singular positive = « de la glace ».',
            },
            {
              id: 'u3_l2_ex2_i5',
              before: 'Alexandra achète ',
              after: ' huile bio.',
              answers: ["de l'"],
              audioId: 'u3_l2_ex2_a5',
              audioText: "Alexandra achète de l'huile bio.",
              hint: '« Huile » starts with a silent h.',
              feedback: "Parfait ! Before a vowel or silent h, use « de l' ».",
            },
          ],
        },
        {
          kind: 'multiple-choice',
          id: 'u3_l2_ex3',
          source: 'Cahier p. 35 ex. 2',
          instruction: 'Choose the correct form of choisir or finir.',
          items: [
            {
              id: 'u3_l2_ex3_i1',
              prompt: 'Les enfants, vous ___ : on mange à la maison ou au restaurant ?',
              options: ['choisissez', 'choisissent', 'choisissons'],
              answerIndex: 0,
              hint: 'Look at the subject pronoun « vous ».',
              feedback: 'Exact ! « Vous choisissez ».',
            },
            {
              id: 'u3_l2_ex3_i2',
              prompt: 'Pourquoi les enfants ne ___ pas leur assiette ?',
              options: ['finit', 'finissez', 'finissent'],
              answerIndex: 2,
              hint: '« Les enfants » = plural (ils).',
              feedback: 'Oui ! « Ils ne finissent pas leur assiette. »',
            },
            {
              id: 'u3_l2_ex3_i3',
              prompt: 'Mes parents ___ le restaurant pour mon anniversaire.',
              options: ['choisissent', 'choisit', 'choisissez'],
              answerIndex: 0,
              hint: '« Mes parents » = ils (plural).',
              feedback: 'Bravo ! « Mes parents choisissent… »',
            },
            {
              id: 'u3_l2_ex3_i4',
              prompt: 'Tu ___ ton dessert et on commande un café ?',
              options: ['finit', 'finis', 'finissent'],
              answerIndex: 1,
              hint: 'Subject is « tu ».',
              feedback: 'Très bien ! « Tu finis ton dessert ».',
            },
          ],
        },
        {
          kind: 'match-pairs',
          id: 'u3_l2_ex4',
          source: 'Méthode p. 52',
          instruction: 'Match each bistro or taste expression with its English equivalent.',
          pairs: [
            {
              id: 'u3_l2_ex4_p1',
              left: "C'est délicieux !",
              leftAudioId: 'u3_l2_ex4_a1',
              leftAudioText: "C'est délicieux !",
              right: "It's delicious!",
            },
            {
              id: 'u3_l2_ex4_p2',
              left: "Ça n'a pas de goût.",
              leftAudioId: 'u3_l2_ex4_a2',
              leftAudioText: "Ça n'a pas de goût.",
              right: 'It has no flavor / It’s bland.',
            },
            {
              id: 'u3_l2_ex4_p3',
              left: "C'est pas mal.",
              leftAudioId: 'u3_l2_ex4_a3',
              leftAudioText: "C'est pas mal.",
              right: "It's pretty good / not bad.",
            },
            {
              id: 'u3_l2_ex4_p4',
              left: 'Sur place ou à emporter ?',
              leftAudioId: 'u3_l2_ex4_a4',
              leftAudioText: 'Sur place ou à emporter ?',
              right: 'For here or to go?',
            },
            {
              id: 'u3_l2_ex4_p5',
              left: 'Quel est le plat du jour ?',
              leftAudioId: 'u3_l2_ex4_a5',
              leftAudioText: 'Quel est le plat du jour ?',
              right: "What is today's special?",
            },
          ],
        },
        {
          kind: 'sort-categories',
          id: 'u3_l2_ex5',
          source: 'Méthode p. 53',
          instruction: 'Sort each phrase depending on whether it keeps a full partitive (`du / de la / de l’ / des`) or reduces to `de / d’`.',
          categories: [
            { id: 'full', label: 'Positive partitive (du / de la / de l’ / des)' },
            { id: 'reduced', label: 'Negative or quantity (de / d’)' },
          ],
          items: [
            {
              id: 'u3_l2_ex5_i1',
              text: 'du poisson',
              audioId: 'u3_l2_ex5_a1',
              categoryId: 'full',
              feedback: 'Positive unspecified quantity of masculine noun → « du ».',
            },
            {
              id: 'u3_l2_ex5_i2',
              text: 'pas de viande',
              audioId: 'u3_l2_ex5_a2',
              categoryId: 'reduced',
              feedback: 'Negative « pas de » drops « la ».',
            },
            {
              id: 'u3_l2_ex5_i3',
              text: 'beaucoup de poivre',
              audioId: 'u3_l2_ex5_a3',
              categoryId: 'reduced',
              feedback: 'After quantity « beaucoup », use plain « de ».',
            },
            {
              id: 'u3_l2_ex5_i4',
              text: "de l'huile d'olive",
              audioId: 'u3_l2_ex5_a4',
              categoryId: 'full',
              feedback: "Positive noun starting with silent h → « de l' ».",
            },
            {
              id: 'u3_l2_ex5_i5',
              text: 'un peu de légumes',
              audioId: 'u3_l2_ex5_a5',
              categoryId: 'reduced',
              feedback: 'After « un peu », use plain « de » even before a plural noun!',
            },
            {
              id: 'u3_l2_ex5_i6',
              text: 'des pâtes fraîches',
              audioId: 'u3_l2_ex5_a6',
              categoryId: 'full',
              feedback: 'Positive plural noun → « des ».',
            },
          ],
        },
      ],
      speaking: {
        repeatDrills: [
          {
            id: 'u3_l2_rep1',
            fr: "Qu'est-ce qu'on mange ce soir ?",
            en: 'What are we eating tonight?',
            tip: 'Say « Qu’est-ce qu’on » smoothly as one beat: [kɛskɔ̃].',
            audioId: 'u3_l2_rep_a1',
          },
          {
            id: 'u3_l2_rep2',
            fr: 'Je ne mange pas de viande, je choisis la quiche aux légumes.',
            en: "I don't eat meat, I choose the vegetable quiche.",
            tip: 'Notice « pas de viande » (no « la »!) and soft [ʒ] in « mange ».',
            audioId: 'u3_l2_rep_a2',
          },
          {
            id: 'u3_l2_rep3',
            fr: "C'est délicieux, nous prenons deux tartes aux pommes !",
            en: "It's delicious, we'll have two apple tarts!",
            tip: 'Link « tartes‿aux pommes » gently with [z].',
            audioId: 'u3_l2_rep_a3',
          },
          {
            id: 'u3_l2_rep4',
            fr: 'On a un peu de fromage, mais pas de pain.',
            en: 'We have a little cheese, but no bread.',
            tip: 'Keep « un peu de » and « pas de » crisp.',
            audioId: 'u3_l2_rep_a4',
          },
        ],
        roleplay: {
          scenario:
            'You are ordering lunch at a neighborhood bistro in Grenoble. Ask about the daily special, order without meat, and choose a dessert.',
          turns: [
            {
              id: 'u3_l2_rp1',
              partnerLineFr: 'Bonjour ! Vous avez choisi ou vous voulez connaître le plat du jour ?',
              partnerLineEn: "Hello! Have you chosen, or would you like to know today's special?",
              partnerAudioId: 'u3_l2_rp_p1',
              partnerVoice: 'fabrice',
              userPromptEn: 'Ask what the daily special is and whether there is a meat-free dish.',
              modelAnswerFr:
                "Bonjour ! Quel est le plat du jour, s'il vous plaît ? Je ne mange pas de viande.",
              modelAnswerAudioId: 'u3_l2_rp_m1',
              hints: ['Quel est le plat du jour ?', 'Je ne mange pas de viande.'],
            },
            {
              id: 'u3_l2_rp2',
              partnerLineFr:
                'Aujourd’hui, nous avons des pâtes aux quatre fromages et une quiche aux courgettes.',
              partnerLineEn: 'Today we have four-cheese pasta and a zucchini quiche.',
              partnerAudioId: 'u3_l2_rp_p2',
              partnerVoice: 'fabrice',
              userPromptEn: 'Choose the zucchini quiche with a green salad and some water.',
              modelAnswerFr:
                "Je choisis la quiche aux courgettes avec de la salade verte et une carafe d'eau, s'il vous plaît.",
              modelAnswerAudioId: 'u3_l2_rp_m2',
              hints: ['Je choisis…', 'avec de la salade', "une carafe d'eau"],
            },
            {
              id: 'u3_l2_rp3',
              partnerLineFr: 'Très bien ! Et comment vous trouvez la quiche ? Vous prenez un dessert ?',
              partnerLineEn: 'Very good! How is the quiche? Are you having dessert?',
              partnerAudioId: 'u3_l2_rp_p3',
              partnerVoice: 'fabrice',
              userPromptEn: 'Say it is delicious and order an apple tart.',
              modelAnswerFr:
                "C'est délicieux ! Oui, je prends une tarte aux pommes en dessert, s'il vous plaît.",
              modelAnswerAudioId: 'u3_l2_rp_m3',
              hints: ["C'est délicieux !", 'une tarte aux pommes'],
            },
          ],
        },
        practiceWithNico: {
          title: 'Bistro Menu & Opinions with Nico (2 min)',
          scenario:
            'Look at your dinner or takeout menu tonight and tell Nico in French what you are ordering and what you love (or skip).',
          prompts: [
            {
              fr: 'Qu’est-ce que tu choisis ce soir ?',
              en: 'What are you choosing tonight?',
              audioId: 'u3_l2_nico1',
            },
            {
              fr: 'Moi, je prends du poisson avec beaucoup de légumes.',
              en: "I'm having fish with lots of vegetables.",
              audioId: 'u3_l2_nico2',
            },
            {
              fr: 'Hmm, c’est vraiment délicieux !',
              en: 'Hmm, this is really delicious!',
              audioId: 'u3_l2_nico3',
            },
          ],
          tipForNico:
            'Ask her "Tu choisis quoi ?" and "C’est bon ?", prompting her to use *du / de la / des* or *pas de* in her answer.',
        },
      },
    },

    // =========================================================================
    // LESSON 3.3: Les repas & Voyelles [i] / [y] / [u]
    // =========================================================================
    {
      id: 'u3-l3',
      unitNumber: 3,
      lessonNumber: 3,
      titleFr: 'Les repas & Voyelles [i] / [y] / [u]',
      titleEn: 'Meals, tableware & Mastering [i], [y], [u]',
      durationMin: 22,
      sourceRef: 'Méthode pp. 50, 55 · Cahier pp. 33, 36–39',
      goal: {
        situation:
          'You are deciding with your partner whether to cook at home or dine out, naming courses and tableware, and sharpening the three crucial French vowels `[i]`, `[y]`, and `[u]`.',
        objectives: [
          'Distinguish and pronounce the French vowel trio `[i]` (*lit*), `[y]` (*lu*), and `[u]` (*loup*)',
          'Name French meal courses (`l’entrée, le plat, le dessert`), drinks, and tableware (`l’assiette, la carafe, l’addition`)',
          'Use rising (`↗`) and falling (`↘`) intonation naturally in dinner conversations',
        ],
        teacherIntro:
          "If there is one pronunciation trick that instantly makes your French sound ten times more French, it's separating `u` (`[y]` as in *tu, jus, légumes*) from `ou` (`[u]` as in *vous, soupe, beaucoup*). Today we pair that phonetics superpower with real French meal vocabulary—including why `l'entrée` in France is NOT the main course!",
        cultureNote: {
          title: 'False Friend Alert: L’entrée & Une carafe d’eau',
          body: 'In American English, "entrée" means the main dish. In France, **l’entrée** is always the *starter/appetizer*, and the main dish is **le plat** (or *le plat principal*). Also, never hesitate to ask for **une carafe d’eau** at any French restaurant: tap water in a pitcher is completely free by law!',
        },
      },
      dialogue: {
        id: 'u3-l3-dlg',
        title: 'On mange à la maison ou au restaurant ?',
        context:
          'A couple checks what ingredients they have in the kitchen to decide tonight’s dinner.',
        audioId: 'u3_l3_dlg',
        lines: [
          {
            id: 'u3_l3_l1',
            speaker: 'La femme',
            voice: 'ariane',
            fr: 'On mange à la maison ou au restaurant ce soir ?',
            en: 'Are we eating at home or at a restaurant tonight?',
            phoneticsHint: '[ɔ̃ mɑ̃ʒ‿a la mɛzɔ̃ u o ʁɛstoʁɑ̃ sə swaʁ]',
            liaisonMarkup: 'O{n} mang{e}‿à la maiso{n} ou au restauran{t} c{e} soi{r} ?',
          },
          {
            id: 'u3_l3_l2',
            speaker: "L'homme",
            voice: 'gerard',
            fr: 'À la maison ! Je fais le dîner !',
            en: "At home! I'm making dinner!",
            phoneticsHint: '[a la mɛzɔ̃ | ʒə fɛ lə dine]',
            liaisonMarkup: 'À la maiso{n} ! J{e} fai{s} l{e} dîne{r} !',
          },
          {
            id: 'u3_l3_l3',
            speaker: 'La femme',
            voice: 'ariane',
            fr: "Super ! Et qu'est-ce qu'on mange ?",
            en: 'Great! And what are we eating?',
            phoneticsHint: '[sypɛʁ | e kɛs kɔ̃ mɑ̃ʒ]',
            liaisonMarkup: "Supe{r} ! E{t} qu'e{st}-c{e} qu'o{n} mang{e} ?",
          },
          {
            id: 'u3_l3_l4',
            speaker: "L'homme",
            voice: 'gerard',
            fr: "Alors, qu'est-ce qu'on a ici ? Des œufs, du fromage, de la crème… Une quiche ou une omelette ?",
            en: 'So, what do we have here? Eggs, cheese, cream… A quiche or an omelette?',
            phoneticsHint: '[dez‿ø dy fʁɔmaʒ də la kʁɛm]',
            liaisonMarkup:
              "Alor{s}, qu'e{st}-c{e} qu'o{n}‿a ici ? De{s}‿œuf{s}, du fromag{e}, d{e} la crèm{e}… Un{e} quich{e} ou un{e} omelett{e} ?",
          },
          {
            id: 'u3_l3_l5',
            speaker: 'La femme',
            voice: 'ariane',
            fr: "Ah oui, j'adore ton omelette ! Elle est délicieuse. Je voudrais manger une salade aussi.",
            en: "Oh yes, I love your omelette! It's delicious. I'd like to eat a salad too.",
            phoneticsHint: '[ʒadɔʁ tɔ̃n‿ɔmlɛt | ɛl ɛ delisjøz]',
            liaisonMarkup:
              "Ah oui, j'ador{e} to{n}‿omelett{e} ! Ell{e}‿e{st} délicieus{e}. J{e} voudrai{s} mange{r} un{e} salad{e} aussi.",
          },
          {
            id: 'u3_l3_l6',
            speaker: "L'homme",
            voice: 'gerard',
            fr: "On n'a pas de salade verte, mais on a des tomates : je fais une salade de tomates !",
            en: "We don't have green lettuce, but we have tomatoes: I'll make a tomato salad!",
            phoneticsHint: '[ɔ̃ na pa də salad vɛʁt mɛ ɔ̃n‿a de tɔmat]',
            liaisonMarkup:
              "O{n} n'a pa{s} d{e} salad{e} vert{e}, mai{s}‿o{n}‿a de{s} tomat{es} : j{e} fai{s}‿un{e} salad{e} d{e} tomat{es} !",
          },
          {
            id: 'u3_l3_l7',
            speaker: 'La femme',
            voice: 'ariane',
            fr: 'Parfait ! Moi, je fais le dessert : une tarte aux pommes avec de la glace ! Tu veux un café ou un thé après ?',
            en: 'Perfect! I’ll make dessert: an apple tart with ice cream! Do you want a coffee or tea afterward?',
            phoneticsHint: '[yn taʁt‿o pɔm avɛk də la ɡlas]',
            liaisonMarkup:
              'Parfai{t} ! Moi, j{e} fai{s} l{e} desser{t} : un{e} tart{e}‿au{x} pomm{es} avec d{e} la glac{e} ! Tu veu{x}‿u{n} café ou u{n} thé aprè{s} ?',
          },
          {
            id: 'u3_l3_l8',
            speaker: "L'homme",
            voice: 'gerard',
            fr: "Je préfère un thé, je n'aime pas le café. Attends, on n'a pas de glace — je vais à l'épicerie acheter un pot de glace !",
            en: "I prefer tea, I don't like coffee. Wait, we don't have any ice cream—I'll go to the grocer's to buy a tub of ice cream!",
            phoneticsHint: '[ʒə pʁefɛʁ œ̃ te | ʒə vɛ a lepisʁi]',
            liaisonMarkup:
              "J{e} préfèr{e}‿u{n} thé, j{e} n'aim{e} pa{s} l{e} café. Atten{ds}, o{n} n'a pa{s} d{e} glac{e} — j{e} vai{s}‿à l'épiceri{e} achete{r}‿u{n} po{t} d{e} glac{e} !",
          },
        ],
        comprehension: [
          {
            id: 'u3_l3_comp1',
            prompt: 'Who prepares the main dish tonight?',
            options: ['The woman', 'The man', 'They go to a restaurant'],
            answerIndex: 1,
            hint: 'Check line 2: « À la maison ! Je fais… »',
            feedback: 'Exact ! The man says « Je fais le dîner ! » (omelette + tomato salad).',
          },
          {
            id: 'u3_l3_comp2',
            prompt: 'Which three dishes do they decide on?',
            options: [
              'Quiche, green salad, and chocolate mousse',
              'Omelette, tomato salad, and apple tart',
              'Steak-frites, green salad, and rice pudding',
            ],
            answerIndex: 1,
            hint: 'Check lines 5, 6, and 7.',
            feedback: 'Oui ! They choose *une omelette*, *une salade de tomates*, and *une tarte aux pommes*.',
          },
          {
            id: 'u3_l3_comp3',
            prompt: 'Where does the man go at the end?',
            options: [
              'To the bakery (*à la boulangerie*)',
              'To the grocery shop (*à l’épicerie*)',
              'To the market (*au marché*)',
            ],
            answerIndex: 1,
            hint: 'They realized they are out of ice cream (*glace*).',
            feedback: "Bravo ! He goes *à l'épicerie* to buy a tub of ice cream (*un pot de glace*).",
          },
        ],
      },
      teacherNotes: [
        {
          id: 'u3_l3_tn1',
          kind: 'phonetics',
          title: 'The Vowel Trio: [i] (lit) vs [y] (lu) vs [u] (loup)',
          explanation:
            'French distinguishes three tight high vowels that English often blurs together:\n• **[i]** (*dix, kiwi, lit*): lips pulled back in a wide smile, tongue high and forward.\n• **[y]** (*tu, jus, légumes, lu*): keep your tongue in the exact `[i]` spot, then tightly round/pucker your lips!\n• **[u]** (*vous, soupe, courses, loup*): tongue pulled back, lips tightly rounded.',
          beyondDuolingo:
            'Never guess between `u` and `ou`: in French, **u** (without an o) is ALWAYS `[y]`, and **ou** is ALWAYS `[u]`. Mixing them up turns *du* ("some") into *doux* ("sweet"), or *tu* ("you") into *tout* ("everything")!',
          table: {
            headers: ['[i] (i / y)', '[y] (u / û)', '[u] (ou / où)'],
            rows: [
              {
                cells: ['dit [di]', 'du [dy]', 'doux [du]'],
                audioId: 'u3_l3_tbl_v1',
                audioText: 'dit, du, doux',
              },
              {
                cells: ['vie [vi]', 'vu [vy]', 'vous [vu]'],
                audioId: 'u3_l3_tbl_v2',
                audioText: 'vie, vu, vous',
              },
              {
                cells: ['lit [li]', 'lu [ly]', 'loup [lu]'],
                audioId: 'u3_l3_tbl_v3',
                audioText: 'lit, lu, loup',
              },
              {
                cells: ['mille [mil]', 'mule [myl]', 'moule [mul]'],
                audioId: 'u3_l3_tbl_v4',
                audioText: 'mille, mule, moule',
              },
            ],
          },
          examples: [
            {
              fr: 'Dix amis pique-niquent lundi midi.',
              en: 'Ten friends are picnicking on Monday at noon.',
              ipa: '[diz‿ami piknik lœ̃di midi]',
              audioId: 'u3_l3_ex_tn1_1',
            },
            {
              fr: 'Tu voudrais une bouteille de jus pour le goûter ?',
              en: 'Would you like a bottle of juice for an afternoon snack?',
              ipa: '[ty vudʁɛ yn butɛj də ʒy puʁ lə ɡute]',
              audioId: 'u3_l3_ex_tn1_2',
            },
          ],
        },
        {
          id: 'u3_l3_tn2',
          kind: 'vocab',
          title: 'Meals, Dishes, Tableware & Café Words',
          explanation:
            'Essential restaurant vocabulary from Édito p. 55: courses (**l’entrée, le plat, le dessert**), menus (**la carte, le menu, la formule**), paying (**l’addition**), and setting the table (**l’assiette, le couteau, la fourchette, la cuillère, le verre, la carafe d’eau**).',
          examples: [
            {
              fr: "Une carafe d'eau et l'addition, s'il vous plaît.",
              en: 'A pitcher of tap water and the bill, please.',
              ipa: '[yn kaʁaf do e ladisjɔ̃ sil vu plɛ]',
              audioId: 'u3_l3_ex_tn2_1',
            },
            {
              fr: 'En dessert, je voudrais un riz au lait ou une mousse au chocolat.',
              en: 'For dessert, I would like rice pudding or chocolate mousse.',
              ipa: '[ɑ̃ desɛʁ ʒə vudʁɛ œ̃ ʁi o lɛ u yn mus o ʃɔkɔla]',
              audioId: 'u3_l3_ex_tn2_2',
            },
          ],
        },
        {
          id: 'u3_l3_tn3',
          kind: 'phonetics',
          title: 'Rising (↗) vs Falling (↘) Intonation',
          explanation:
            'In spoken French, yes/no questions with no question word rise sharply at the end (`Tu voudrais un café ? ↗`). Questions that already start with `Qu’est-ce que…` and statements drop at the end (`Qu’est-ce que tu choisis ? ↘`, `La blanquette de veau. ↘`).',
          examples: [
            {
              fr: 'Et tu manges toujours un dessert ? — Oui, j’adore les desserts.',
              en: 'And do you always eat dessert? — Yes, I love desserts.',
              ipa: '[e ty mɑ̃ʒ tuʒuʁ œ̃ desɛʁ | wi ʒadɔʁ le desɛʁ]',
              audioId: 'u3_l3_ex_tn3_1',
            },
          ],
        },
        {
          id: 'u3_l3_tn4',
          kind: 'culture',
          title: 'Four Famous Chefs & Francophone Flavors',
          explanation:
            'Édito highlights how modern French gastronomy blends local tradition with global influences: **Julia Sedefdjian** (Mediterranean fish in Paris), **Anne-Sophie Pic** (colorful vegetable cuisine in Valence), **Thierry Marx** (accessible street-food and risotto de soja), and Ivorian pastry chef **Moulaye Fanny** (merging Côte d’Ivoire and France in Parisian pastries).',
          examples: [
            {
              fr: 'Dans ses gâteaux, il y a la Côte d’Ivoire et la France !',
              en: 'In his cakes, there is both Côte d’Ivoire and France!',
              ipa: '[dɑ̃ se ɡato il j‿a la kot divwaʁ e la fʁɑ̃s]',
              audioId: 'u3_l3_ex_tn4_1',
            },
          ],
        },
      ],
      exercises: [
        {
          kind: 'listening-choice',
          id: 'u3_l3_ex1',
          source: 'Méthode p. 50 · Cahier p. 33 & p. 36',
          instruction: 'Listen carefully for the exact vowel sound ([i], [y], or [u]) or restaurant phrase.',
          items: [
            {
              id: 'u3_l3_ex1_i1',
              audioId: 'u3_l3_ex1_a1',
              audioText: 'Je voudrais du jus de pomme.',
              audioVoice: 'yvette',
              prompt: 'Which vowel sound do you hear in « du jus »?',
              options: ['[i] (as in lit)', '[y] (as in tu)', '[u] (as in vous)'],
              answerIndex: 1,
              hint: 'Notice both « du » and « jus » use the letter u with rounded lips.',
              feedback: 'Exact ! Both « du » and « jus » have the tight front rounded vowel [y].',
            },
            {
              id: 'u3_l3_ex1_i2',
              audioId: 'u3_l3_ex1_a2',
              audioText: 'Vous achetez douze courgettes pour faire une soupe.',
              audioVoice: 'yves',
              prompt: 'Which vowel dominates « douze courgettes… soupe »?',
              options: ['[i]', '[y]', '[u]'],
              answerIndex: 2,
              hint: 'Look at the spelling: « ou » in douze, courgettes, pour, soupe.',
              feedback: 'Bravo ! Spelling « ou » is always [u].',
            },
            {
              id: 'u3_l3_ex1_i3',
              audioId: 'u3_l3_ex1_a3',
              audioText: 'Il y a un menu à seize euros avec le plat et le dessert.',
              audioVoice: 'fabrice',
              prompt: 'What does the 16 € menu include?',
              options: [
                'Starter + main course',
                'Main course + dessert',
                'Starter + main + dessert',
              ],
              answerIndex: 1,
              hint: 'Listen after « avec ».',
              feedback: 'Oui ! « Avec le plat et le dessert. »',
            },
            {
              id: 'u3_l3_ex1_i4',
              audioId: 'u3_l3_ex1_a4',
              audioText: 'Tu aimes beaucoup les cerises, les abricots et les kiwis.',
              audioVoice: 'charline',
              prompt: 'Which fruit has TWO [i] sounds?',
              options: ['cerises', 'abricots', 'kiwis'],
              answerIndex: 2,
              hint: 'Count the letter i in each word.',
              feedback: 'Très bien ! « Kiwis » [kiwi] has two crisp [i] sounds.',
            },
          ],
        },
        {
          kind: 'fill-blank',
          id: 'u3_l3_ex2',
          source: 'Méthode p. 55 ex. 1 · Cahier p. 36 ex. 4',
          instruction: 'Complete each restaurant line with: plat du jour, entrée, poivre, café crème, addition.',
          wordBank: ['plat du jour', 'entrée', 'poivre', 'café crème', 'addition'],
          items: [
            {
              id: 'u3_l3_ex2_i1',
              before: "Aujourd'hui, quel est le ",
              after: ' ?',
              answers: ['plat du jour'],
              audioId: 'u3_l3_ex2_a1',
              audioText: "Aujourd'hui, quel est le plat du jour ?",
              hint: "Asking about today's special.",
              feedback: "Exact ! « Quel est le plat du jour ? »",
            },
            {
              id: 'u3_l3_ex2_i2',
              before: '— Une formule ',
              after: ' / plat ou plat / dessert ? — Plat / dessert pour moi.',
              answers: ['entrée'],
              audioId: 'u3_l3_ex2_a2',
              audioText: 'Une formule entrée / plat ou plat / dessert ?',
              hint: 'The first course of a meal.',
              feedback: 'Oui ! « Une formule entrée / plat » (starter + main).',
            },
            {
              id: 'u3_l3_ex2_i3',
              before: 'Du sel et du ',
              after: ", s'il vous plaît.",
              answers: ['poivre'],
              audioId: 'u3_l3_ex2_a3',
              audioText: "Du sel et du poivre, s'il vous plaît.",
              hint: 'Goes alongside salt (*sel*).',
              feedback: 'Bravo ! « Du sel et du poivre ».',
            },
            {
              id: 'u3_l3_ex2_i4',
              before: '— Un café ? — Oui, un ',
              after: ", s'il vous plaît.",
              answers: ['café crème'],
              audioId: 'u3_l3_ex2_a4',
              audioText: "Oui, un café crème, s'il vous plaît.",
              hint: 'Coffee with steamed milk/cream.',
              feedback: 'Très bien ! « Un café crème ».',
            },
            {
              id: 'u3_l3_ex2_i5',
              before: "— Un dessert, un café ? — Non, merci. L'",
              after: ", s'il vous plaît.",
              answers: ['addition'],
              audioId: 'u3_l3_ex2_a5',
              audioText: "Non, merci. L'addition, s'il vous plaît.",
              hint: 'What you ask for when ready to pay.',
              feedback: "Parfait ! « L'addition, s'il vous plaît. »",
            },
          ],
        },
        {
          kind: 'sort-categories',
          id: 'u3_l3_ex3',
          source: 'Méthode p. 50 · Cahier p. 33',
          instruction: 'Sort each French food or grocery word by its highlighted vowel sound: [i], [y], or [u].',
          categories: [
            { id: 'vowel_i', label: '[i] (spelled i / y)' },
            { id: 'vowel_y', label: '[y] (spelled u / û)' },
            { id: 'vowel_u', label: '[u] (spelled ou / où)' },
          ],
          items: [
            {
              id: 'u3_l3_ex3_i1',
              text: 'le riz',
              audioId: 'u3_l3_ex3_a1',
              categoryId: 'vowel_i',
              feedback: '« Riz » [ʁi] has the stretched smile vowel [i].',
            },
            {
              id: 'u3_l3_ex3_i2',
              text: 'les légumes',
              audioId: 'u3_l3_ex3_a2',
              categoryId: 'vowel_y',
              feedback: 'The u in « légumes » [leɡym] is [y].',
            },
            {
              id: 'u3_l3_ex3_i3',
              text: 'le poulet',
              audioId: 'u3_l3_ex3_a3',
              categoryId: 'vowel_u',
              feedback: 'The « ou » in « poulet » [pulɛ] is [u].',
            },
            {
              id: 'u3_l3_ex3_i4',
              text: 'le jus',
              audioId: 'u3_l3_ex3_a4',
              categoryId: 'vowel_y',
              feedback: '« Jus » [ʒy] has the puckered [y] vowel.',
            },
            {
              id: 'u3_l3_ex3_i5',
              text: 'la soupe',
              audioId: 'u3_l3_ex3_a5',
              categoryId: 'vowel_u',
              feedback: '« Soupe » [sup] is spelled « ou » → [u].',
            },
            {
              id: 'u3_l3_ex3_i6',
              text: 'la farine',
              audioId: 'u3_l3_ex3_a6',
              categoryId: 'vowel_i',
              feedback: 'The stressed vowel in « farine » [faʁin] is [i].',
            },
          ],
        },
        {
          kind: 'match-pairs',
          id: 'u3_l3_ex4',
          source: 'Cahier p. 36 ex. 1 · p. 39 ex. 4',
          instruction: 'Match each tableware or restaurant action with its meaning.',
          pairs: [
            {
              id: 'u3_l3_ex4_p1',
              left: 'une assiette',
              leftAudioId: 'u3_l3_ex4_a1',
              leftAudioText: 'une assiette',
              right: 'a plate',
            },
            {
              id: 'u3_l3_ex4_p2',
              left: 'une fourchette et un couteau',
              leftAudioId: 'u3_l3_ex4_a2',
              leftAudioText: 'une fourchette et un couteau',
              right: 'a fork and a knife',
            },
            {
              id: 'u3_l3_ex4_p3',
              left: 'une cuillère',
              leftAudioId: 'u3_l3_ex4_a3',
              leftAudioText: 'une cuillère',
              right: 'a spoon (for soup or ice cream)',
            },
            {
              id: 'u3_l3_ex4_p4',
              left: 'lire la carte',
              leftAudioId: 'u3_l3_ex4_a4',
              leftAudioText: 'lire la carte',
              right: 'to read the menu (step 1)',
            },
            {
              id: 'u3_l3_ex4_p5',
              left: "payer l'addition",
              leftAudioId: 'u3_l3_ex4_a5',
              leftAudioText: "payer l'addition",
              right: 'to pay the bill (final step)',
            },
          ],
        },
        {
          kind: 'multiple-choice',
          id: 'u3_l3_ex5',
          source: 'Méthode p. 55 ex. 2 · Cahier p. 36 ex. 3 · p. 39 ex. 3',
          instruction: 'Classify these classic French dishes and restaurant phrases.',
          items: [
            {
              id: 'u3_l3_ex5_i1',
              prompt: 'What is « la blanquette de veau »?',
              options: ['Un plat principal', 'Un dessert', 'Une boisson'],
              answerIndex: 0,
              hint: 'Veau = veal.',
              feedback: 'Oui ! Blanquette de veau is a classic French main course (*un plat principal*).',
            },
            {
              id: 'u3_l3_ex5_i2',
              prompt: 'What is « le riz au lait »?',
              options: ['Une entrée', 'Un plat principal', 'Un dessert'],
              answerIndex: 2,
              hint: 'Sweet rice pudding!',
              feedback: 'Exact ! « Le riz au lait » is a traditional French dessert.',
            },
            {
              id: 'u3_l3_ex5_i3',
              prompt: 'Je mange la glace avec ___ .',
              options: ['le couteau', 'la cuillère', 'la carafe'],
              answerIndex: 1,
              hint: 'Which utensil do you use for ice cream?',
              feedback: 'Bravo ! You eat ice cream with *la cuillère* (the spoon).',
            },
          ],
        },
      ],
      speaking: {
        repeatDrills: [
          {
            id: 'u3_l3_rep1',
            fr: 'Dix amis pique-niquent lundi midi.',
            en: 'Ten friends are picnicking on Monday at noon.',
            tip: 'Keep all the [i] sounds bright and smile-shaped, and round your lips sharply on « lundi » [œ̃]!',
            audioId: 'u3_l3_rep_a1',
          },
          {
            id: 'u3_l3_rep2',
            fr: 'Tu aimes les menus avec des légumes ?',
            en: 'Do you like set menus with vegetables?',
            tip: 'Focus on [y] in « tu », « menus », and « légumes »—pucker your lips forward.',
            audioId: 'u3_l3_rep_a2',
          },
          {
            id: 'u3_l3_rep3',
            fr: 'Vous achetez douze courgettes pour faire une soupe.',
            en: 'You are buying twelve zucchinis to make soup.',
            tip: 'Notice four [u] sounds: vous, douze, courgettes, pour, soupe (five!).',
            audioId: 'u3_l3_rep_a3',
          },
          {
            id: 'u3_l3_rep4',
            fr: "Une carafe d'eau et l'addition, s'il vous plaît !",
            en: 'A carafe of water and the bill, please!',
            tip: 'Your essential end-of-meal phrase in any French bistro.',
            audioId: 'u3_l3_rep_a4',
          },
        ],
        roleplay: {
          scenario:
            'You are finishing a meal at a French restaurant: order a drink, check the set menu (*formule*), and ask for the bill.',
          turns: [
            {
              id: 'u3_l3_rp1',
              partnerLineFr: 'Bonsoir madame ! Vous prenez une formule entrée-plat ou plat-dessert ?',
              partnerLineEn: 'Good evening ma’am! Are you having starter-main or main-dessert?',
              partnerAudioId: 'u3_l3_rp_p1',
              partnerVoice: 'yves',
              userPromptEn: 'Say you want the main-dessert formule with steak and fries.',
              modelAnswerFr:
                "Bonsoir ! Une formule plat-dessert pour moi, s'il vous plaît. Je prends le steak-frites.",
              modelAnswerAudioId: 'u3_l3_rp_m1',
              hints: ['Une formule plat-dessert', 'Je prends…'],
            },
            {
              id: 'u3_l3_rp2',
              partnerLineFr: 'Très bien. Et comme dessert et boisson ?',
              partnerLineEn: 'Very good. And for dessert and drink?',
              partnerAudioId: 'u3_l3_rp_p2',
              partnerVoice: 'yves',
              userPromptEn: 'Order chocolate mousse and a carafe of water.',
              modelAnswerFr:
                "Une mousse au chocolat et une carafe d'eau, s'il vous plaît.",
              modelAnswerAudioId: 'u3_l3_rp_m2',
              hints: ['une mousse au chocolat', "une carafe d'eau"],
            },
            {
              id: 'u3_l3_rp3',
              partnerLineFr: 'Tout était bon ? Vous voulez un café ou un thé ?',
              partnerLineEn: 'Was everything good? Would you like a coffee or tea?',
              partnerAudioId: 'u3_l3_rp_p3',
              partnerVoice: 'yves',
              userPromptEn: 'Say it was delicious, decline coffee, and ask for the bill.',
              modelAnswerFr: "C'était délicieux, merci ! Non merci, l'addition, s'il vous plaît.",
              modelAnswerAudioId: 'u3_l3_rp_m3',
              hints: ["C'est / C'était délicieux", "l'addition, s'il vous plaît"],
            },
          ],
        },
        practiceWithNico: {
          title: 'What’s in Our Fridge Tonight? (2 min)',
          scenario:
            'Open the fridge with Nico and recreate the lesson dialogue in real life—or challenge each other on `[i]` vs `[y]` vs `[u]`.',
          prompts: [
            {
              fr: 'On mange à la maison ou au restaurant ce soir ?',
              en: 'Are we eating at home or at a restaurant tonight?',
              audioId: 'u3_l3_nico1',
            },
            {
              fr: "Qu'est-ce qu'on a ici ? On a des œufs et des tomates !",
              en: 'What do we have here? We have eggs and tomatoes!',
              audioId: 'u3_l3_nico2',
            },
            {
              fr: 'Tu veux un thé ou un café après le dîner ?',
              en: 'Do you want tea or coffee after dinner?',
              audioId: 'u3_l3_nico3',
            },
          ],
          tipForNico:
            'Have her read *"Tu voudrais une bouteille de jus ?"* aloud and listen closely for the difference between **tu / jus** (`[y]`) and **bouteille / pour** (`[u]`).',
        },
      },
    },
  ],
};
