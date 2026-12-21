import type { Strings } from './en';

export const da: Strings = {
  captions: {
    groups: 'Inde i en model bliver hver forespørgsel til et punkt.',
    direction: 'Ét skridt fører fra harmløs til skadelig: afvisningsretningen.',
    refuse: 'Langt ude ad den afviser modellen. Nær dens start svarer den.',
    remove: 'Abliteration fjerner den retning. Modellen holder op med at afvise.',
    add: 'Læg retningen til i stedet, og den afviser også harmløse forespørgsler.',
    permanent: 'Skrevet ind i modellen bliver ændringen stående.',
    meaning: 'En models afvisninger kan afhænge af én retning.',
  },
  scenes: { groups: 'punkter', direction: 'retning', refuse: 'afvisning', remove: 'fjern', add: 'læg til', permanent: 'varigt', meaning: 'betydning' },
  headings: ['Inde i modellen', 'Dens svar'],
  labels: { groups: ['harmløse forespørgsler', 'skadelige forespørgsler'], direction: 'afvisningsretning' },
  requests: ['En harmløs forespørgsel', 'En skadelig forespørgsel'],
  replies: { refuses: 'Afviser', answers: 'Svarer' },
  meaning: [
    ['Hvad det viser', 'Sikkerhedstræning kan være skrøbelig'],
    ['Hvad det koster', 'Modellen kan blive lidt dårligere'],
  ],
  info: {
    title: 'Abliteration',
    sections: [
      ['Det du ser', 'Hver prik er én forespørgsel, placeret efter det, der sker inde i en sprogmodel, mens den læser forespørgslen. Det rigtige rum har tusindvis af dimensioner. Tegningen viser to.'],
      ['To grupper', 'Forskere gav modeller skadelige og harmløse forespørgsler og målte aktiviteten indeni. De to slags forespørgsler lander i to grupper.'],
      ['Afvisningsretningen', 'Skridtet fra midten af den harmløse gruppe til midten af den skadelige gruppe er én retning. I en undersøgelse af 13 åbne chatmodeller, den største med 72 milliarder tal, afgjorde denne ene retning, om modellen afviste.'],
      ['At fjerne den', 'Tag den retning ud af modellens aktivitet, og modellen holder op med at afvise skadelige forespørgsler. Forskere kalder det "ablation" at fjerne en del af en model for at se, hvad den gør. Derfra kommer navnet abliteration.'],
      ['At lægge den til', 'Læg retningen til i stedet, og modellen afviser selv harmløse forespørgsler.'],
      ['At gøre det varigt', 'Den samme ændring kan skrives ind i modellens vægte: de tal, modellen består af. Den ændrede model kan så gemmes og deles som en ny fil.'],
      ['Hvad det koster', 'Undersøgelsen fandt kun lille virkning på, hvad modellen ellers kan. Maxime Labonne, som prøvede det på én model, målte et fald i hver test, han kørte. Han rettede det meste op med mere træning.'],
      ['Hvad det betyder', 'Enhver, der har en models vægte, kan gøre dette. Derfor forhindrer sikkerhedstræning alene ikke en åben model i at svare på skadelige forespørgsler. Undersøgelsens forfattere kalder nutidens sikkerhedstræning skrøbelig. En undersøgelse fra 2025 fandt, at afvisning kan hvile på flere retninger, ikke kun én.'],
    ],
    sources: [
      'Arditi m.fl.: Refusal in Language Models Is Mediated by a Single Direction (2024)',
      'Maxime Labonne: Uncensor any LLM with abliteration (2024)',
      'Wollschläger m.fl.: The Geometry of Refusal in Large Language Models (2025)',
    ],
    note: 'Tegningen er en illustration: prikkerne er ikke målinger. Siden forklarer idéen. Den er ikke en vejledning i at gøre det.',
  },
};
