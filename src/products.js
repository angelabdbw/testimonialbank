/*
 * Testimonialbank – teksten per product
 * --------------------------------------
 * Iedere sleutel (bijv. "fsb") is ook het korte webadres:
 *   ervaring.angelabruinedebruin.nl/fsb
 *
 * Per product kun je aanpassen:
 *   name      – productnaam zoals die in de Sheet komt (moet gelijk zijn aan PRODUCTEN in Code.gs)
 *   tag       – het gele labeltje boven de titel
 *   title     – de kop; zet het deel tussen *sterretjes* om het roze en cursief te maken
 *   intro     – de introductietekst (lege regel = nieuwe alinea)
 *   questions – maximaal 6 vragen. counts:false = telt niet mee voor "minimaal één antwoord"
 *   thanks    – de bedanktekst
 *
 * Een nieuw product toevoegen: kopieer een blok, geef het een nieuwe korte sleutel,
 * voeg dezelfde sleutel toe aan PRODUCTEN in Code.gs en voeg een map toe in build.py.
 */
window.TB_PRODUCTS = {
  fsb: {
    name: "Fiscaal Slim Beleggen",
    tag: "Fiscaal Slim Beleggen",
    title: "Jouw verhaal kan een *andere vrouw* helpen ❤️",
    intro:
      "Ik ben ontzettend benieuwd wat Fiscaal Slim Beleggen jou heeft gebracht. Zou je vijf minuutjes de tijd willen nemen om jouw ervaring met mij te delen?\n\nJe hoeft er geen mooi verhaal van te maken. Schrijf gewoon zoals je het aan een vriendin zou vertellen.",
    questions: [
      { id: "tegenhouden", label: "Wat hield je tegen om eerder met beleggen te beginnen?" },
      { id: "verrast", label: "Wat heeft je tijdens de cursus het meest verrast of geholpen?" },
      { id: "stap", label: "Welke concrete stap heb je inmiddels gezet?" },
      { id: "aanraden", label: "Zou je Fiscaal Slim Beleggen aanraden aan een vriendin? En waarom?" },
      { id: "verbeter", label: "Heb je nog verbeterpunten of andere opmerkingen?", counts: false, small: true }
    ],
    thanks:
      "Dankjewel! Wat ontzettend fijn dat je de tijd hebt genomen om jouw ervaring met mij te delen."
  },

  fsu: {
    name: "Fiscaal Slim Uitkeren",
    tag: "Fiscaal Slim Uitkeren",
    title: "Jouw verhaal kan een *andere vrouw* helpen ❤️",
    intro:
      "Ik ben ontzettend benieuwd wat Fiscaal Slim Uitkeren jou heeft gebracht. Zou je vijf minuutjes de tijd willen nemen om jouw ervaring met mij te delen?\n\nJe hoeft er geen mooi verhaal van te maken. Schrijf gewoon zoals je het aan een vriendin zou vertellen.",
    questions: [
      { id: "tegenhouden", label: "Waar liep je tegenaan voordat je met Fiscaal Slim Uitkeren begon?" },
      { id: "verrast", label: "Wat heeft je tijdens de cursus het meest verrast of geholpen?" },
      { id: "stap", label: "Wat heb je inmiddels anders geregeld of in gang gezet?" },
      { id: "aanraden", label: "Zou je Fiscaal Slim Uitkeren aanraden aan een vriendin? En waarom?" },
      { id: "verbeter", label: "Heb je nog verbeterpunten of andere opmerkingen?", counts: false, small: true }
    ],
    thanks:
      "Dankjewel! Wat ontzettend fijn dat je de tijd hebt genomen om jouw ervaring met mij te delen."
  },

  geldplan: {
    name: "Mijn Geldplan",
    tag: "Mijn Geldplan",
    title: "Jouw verhaal kan een *andere vrouw* helpen ❤️",
    intro:
      "Ik ben benieuwd wat Mijn Geldplan jou tot nu toe heeft gebracht. Zou je een paar minuutjes de tijd willen nemen om jouw ervaring met mij te delen?\n\nJe hoeft er geen mooi verhaal van te maken. Schrijf gewoon zoals je het aan een vriendin zou vertellen.",
    questions: [
      { id: "voorheen", label: "Hoe voelde je je over je geldzaken voordat je met Mijn Geldplan begon?" },
      { id: "geholpen", label: "Wat helpt je het meest in Mijn Geldplan?" },
      { id: "veranderd", label: "Wat is er sindsdien veranderd in hoe je met je geld omgaat?" },
      { id: "aanraden", label: "Zou je Mijn Geldplan aanraden aan een vriendin? En waarom?" },
      { id: "verbeter", label: "Heb je nog verbeterpunten of andere opmerkingen?", counts: false, small: true }
    ],
    thanks:
      "Dankjewel! Wat ontzettend fijn dat je de tijd hebt genomen om jouw ervaring met mij te delen."
  },

  vermogensmoves: {
    name: "Vermogensmoves",
    tag: "Vermogensmoves",
    title: "Jouw verhaal kan een *andere vrouw* helpen ❤️",
    intro:
      "Ik ben benieuwd wat Vermogensmoves jou heeft gebracht. Zou je een paar minuutjes de tijd willen nemen om jouw ervaring met mij te delen?\n\nJe hoeft er geen mooi verhaal van te maken. Schrijf gewoon zoals je het aan een vriendin zou vertellen.",
    questions: [
      { id: "reden", label: "Waarom wilde je meedoen met Vermogensmoves?" },
      { id: "geholpen", label: "Welk inzicht of welke move heeft je het meest geholpen?" },
      { id: "stap", label: "Welke concrete stap heb je inmiddels gezet?" },
      { id: "aanraden", label: "Zou je Vermogensmoves aanraden aan een vriendin? En waarom?" },
      { id: "verbeter", label: "Heb je nog verbeterpunten of andere opmerkingen?", counts: false, small: true }
    ],
    thanks:
      "Dankjewel! Wat ontzettend fijn dat je de tijd hebt genomen om jouw ervaring met mij te delen."
  },

  training: {
    name: "Gratis training",
    tag: "Gratis training",
    title: "Wat heeft de training *jou* gebracht? ❤️",
    intro:
      "Fijn dat je erbij was! Zou je een paar minuutjes de tijd willen nemen om te vertellen wat je ervan vond?\n\nJe hoeft er geen mooi verhaal van te maken. Schrijf gewoon zoals je het aan een vriendin zou vertellen.",
    questions: [
      { id: "inzicht", label: "Wat was voor jou het belangrijkste inzicht?" },
      { id: "doen", label: "Wat ga je doen, of wat heb je al gedaan, met wat je hebt geleerd?" },
      { id: "aanraden", label: "Zou je de training aanraden aan een vriendin? En waarom?" },
      { id: "verbeter", label: "Heb je nog tips of andere opmerkingen?", counts: false, small: true }
    ],
    thanks:
      "Dankjewel! Wat ontzettend fijn dat je de tijd hebt genomen om jouw ervaring met mij te delen."
  },

  overig: {
    name: "Overig",
    tag: "Jouw ervaring",
    title: "Jouw verhaal kan een *andere vrouw* helpen ❤️",
    intro:
      "Ik ben ontzettend benieuwd wat het samenwerken met mij jou heeft gebracht. Zou je een paar minuutjes de tijd willen nemen om jouw ervaring te delen?\n\nJe hoeft er geen mooi verhaal van te maken. Schrijf gewoon zoals je het aan een vriendin zou vertellen.",
    questions: [
      { id: "waarover", label: "Over welke cursus, training of welk programma gaat je ervaring?", counts: false, small: true },
      { id: "gebracht", label: "Wat heeft het jou gebracht?" },
      { id: "stap", label: "Welke concrete stap heb je inmiddels gezet?" },
      { id: "aanraden", label: "Zou je het aanraden aan een vriendin? En waarom?" },
      { id: "verbeter", label: "Heb je nog verbeterpunten of andere opmerkingen?", counts: false, small: true }
    ],
    thanks:
      "Dankjewel! Wat ontzettend fijn dat je de tijd hebt genomen om jouw ervaring met mij te delen."
  }
};
