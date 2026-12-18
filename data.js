/* Alle gegevens die vaak veranderen staan hier.
   Tekst tussen [haken] is nog niet bekend en moet worden ingevuld.
   Prijzen en tijden zijn voorbeelden zolang "voorbeeld: true" staat. */
window.ZAAK = {
  naam: "Othman Barbershop",
  straat: "Rembrandtstraat 8",
  postcode: "2671 GD",
  plaats: "Naaldwijk",
  telefoon: "06 3407 3351",           // staat in Othmans eigen TikTok-bio
  telefoonLink: "+31634073351",
  whatsapp: "",                        // pas invullen als Othman akkoord is: "31634073351". Leeg = demo, bericht wordt alleen getoond.
  instagram: "othman.barbershop",
  tiktok: "othman.barbershop",
  email: "[e-mailadres]",

  tijdenVoorbeeld: true,
  // 0 = zondag ... 6 = zaterdag. null = gesloten. Tijden als "uu:mm".
  tijden: {
    1: null,
    2: ["10:00", "19:00"],
    3: ["10:00", "19:00"],
    4: ["10:00", "21:00"],
    5: ["10:00", "19:00"],
    6: ["09:00", "17:00"],
    0: null
  },

  prijzenVoorbeeld: true,
  behandelingen: [
    { groep: "Knippen", naam: "Knippen", fotos: ["zaak-tondeuse", "zaak-avond", "zaak-binnen", "knippen-kam", "barber-zaak"], duur: 30, prijs: 25,
      tekst: "Wassen, knippen en stylen. Klassiek of modern, kort of lang." },
    { groep: "Knippen", naam: "Skin fade", fotos: ["zaak-fade", "fade-strak", "fade"], duur: 40, prijs: 30,
      tekst: "Strak uitlopend tot op de huid, met een scherpe lijn." },
    { groep: "Knippen", naam: "Kinderen t/m 12 jaar", fotos: ["zaak-raam", "zaak-tondeuse", "knippen-kam"], duur: 25, prijs: 18,
      tekst: "Rustig aan, met geduld. Ook voor de eerste knipbeurt." },

    { groep: "Baard", naam: "Baard trimmen", fotos: ["zaak-binnen", "knippen-baard", "detail-tondeuse"], duur: 20, prijs: 15,
      tekst: "In model gebracht en strak gelijnd met tondeuse en mes." },
    { groep: "Baard", naam: "Baard met hete handdoek", fotos: ["scheren", "gereedschap", "zaak-raam"], duur: 30, prijs: 20,
      tekst: "Eerst een warme handdoek, dan trimmen, lijnen en verzorgen met olie." },
    { groep: "Baard", naam: "Turks scheren (ustura)", fotos: ["scheren", "gereedschap", "scharen"], duur: 30, prijs: 22,
      tekst: "Glad met het open mes. Hete handdoek ervoor, kolonya erna." },

    { groep: "Combi", naam: "Knippen + baard", fotos: ["zaak-tondeuse", "zaak-fade", "scheren", "barber-zaak"], duur: 50, prijs: 38,
      tekst: "Haar en baard in één keer op elkaar afgestemd." },
    { groep: "Combi", naam: "Het hele ritueel", fotos: ["zaak-avond", "zaak-binnen", "scheren", "zaak-fade", "gereedschap"], duur: 70, prijs: 48,
      tekst: "Knippen, baard, hete handdoek en een gezichtsmassage. Even helemaal uit." },

    { groep: "Extra", naam: "Wenkbrauwen", fotos: ["zaak-raam", "detail-tondeuse"], duur: 10, prijs: 5,
      tekst: "Netjes bijgewerkt, zonder dat het opvalt." },
    { groep: "Extra", naam: "Oor- en neushaar met vuur", fotos: ["zaak-binnen", "gereedschap"], duur: 5, prijs: 5,
      tekst: "De Turkse methode met een vlammetje. Snel en schoon." },
    { groep: "Extra", naam: "Haar wassen en stylen", fotos: ["zaak-tondeuse", "stoel", "knippen-kam"], duur: 15, prijs: 8,
      tekst: "Voor een avond uit of een belangrijke dag." }
  ]
,
  // Alle foto's met korte uitleg. eigen: true = van Othmans eigen TikTok.
  fotoInfo: {
    "zaak-avond": ["De zaak 's avonds, Rembrandtstraat 8", true],
    "zaak-binnen": ["Othman Barbershop van binnen", true],
    "zaak-tondeuse": ["Aan het werk in de zaak", true],
    "zaak-fade": ["Fade in de maak", true],
    "zaak-raam": ["De zaak aan de Rembrandtstraat", true],
    "zaak-paal": ["De barberpaal in de zaak", true],
    "zaak-straat": ["Naaldwijk centrum", true],
    "fade": ["Mid fade, voorbeeld", false], "fade-strak": ["Strakke fade, voorbeeld", false], "fade-hart": ["Fade met baard, voorbeeld", false],
    "knippen-kam": ["Knippen met schaar en kam, voorbeeld", false], "barber-zaak": ["Knippen, voorbeeld", false],
    "knippen-baard": ["Tondeuse, voorbeeld", false], "detail-tondeuse": ["Contouren, voorbeeld", false],
    "scheren": ["Scheren met het mes, voorbeeld", false], "gereedschap": ["Het gereedschap, voorbeeld", false],
    "scharen": ["Scharen, voorbeeld", false], "stoel": ["De stoel, voorbeeld", false]
  }
};
