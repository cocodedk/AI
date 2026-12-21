import type { Strings } from './en';

export const da: Strings = {
  hints: {
    problem: 'Én labyrint, to ens netværk',
    inside: 'Begge netværk læser labyrinten på samme måde',
    bottleneck: 'Med ord: hvert skridt presses ned i ét token, et stykke tekst',
    continuous: 'Uden ord: den skjulte tilstand, alt det netværket rummer, føres direkte ind igen',
    comparison: 'Venstre side skriver hvert skridt ned, højre side tænker i stilhed',
    exploration: 'Venstre side prøver én vej ad gangen, højre side vejer flere på én gang',
    answer: 'Forskellige veje, samme svar',
    conclusion: 'Mennesker kan læse ord; vektorer, lister af tal, gemmer mere',
  },
  scenes: {
    problem: 'opgaven', inside: 'indeni', bottleneck: 'flaskehals', continuous: 'uden ord',
    comparison: 'sammenligning', exploration: 'udforskning', answer: 'svaret', conclusion: 'konklusion',
  },
  labels: {
    findPath: 'Find vejen',
    decode: 'Afkod',
    embed: 'Indlejr',
    continuousState: 'Kontinuerlig tilstand',
    sameAnswer: 'Samme svar',
    thinkTokens: 'Tænk i tokens',
    thinkVectors: 'Tænk i vektorer',
    hiddenState: 'Skjult tilstand',
    explicit: 'Eksplicit ræsonnering',
    latent: 'Latent ræsonnering',
    tokens: 'Tokens',
  },
  controls: {
    labels: 'Vis eller skjul tekster',
    resetView: 'Nulstil visning',
    maze: 'Labyrint',
    difficulty: { simple: 'Let', medium: 'Middel', complex: 'Svær' },
  },
  info: {
    title: 'At tænke i tokens og at tænke i vektorer',
    sections: [
      ['Tokens', 'Et token er et stykke tekst, her ét træk som ← eller ✓. For at skrive et token skal modellen vælge én mulighed blandt mange. At skrive et token kaldes at afkode.'],
      ['Indlejringer', 'En indlejring (embedding) gør et token til en vektor igen (en liste af tal), så netværket kan læse det i næste skridt.'],
      ['Skjulte tilstande', 'En skjult tilstand er den vektor af tal, netværket har, efter det har læst sit input. Den kan rumme flere muligheder på én gang.'],
      ['Tankekæde (venstre)', 'Modellen skriver sin ræsonnering som tokens. Hvert skridt presser den skjulte tilstand ned i ét token og læser så det token ind igen. Du kan læse hvert skridt, men hvert skridt koster et helt gennemløb af netværket og smider de muligheder væk, der ikke blev valgt.'],
      ['Latent ræsonnering (højre)', 'Modellen sender sin sidste skjulte tilstand direkte ind igen som næste input uden at skrive et token. Intet presses ned i ord, så flere veje kan holdes åbne, til de forkerte forsvinder.'],
      ['Omkostning', 'Her skriver venstre side ét token for hvert valg, mens højre side kun behøver nogle få stille gennemløb. Færre tokens kan betyde mindre regnearbejde, men hver metode har sine egne omkostninger.'],
      ['Kan mennesker læse det?', 'Tokens kan læses af mennesker. Vektorer kan ikke læses direkte, så latent ræsonnering er sværere at kontrollere.'],
      ['Coconut', 'Coconut (Chain of Continuous Thought) træner en model i at ræsonnere med sine egne skjulte tilstande i stedet for ord. Det hjalp på logiske opgaver, der kræver planlægning og at gå tilbage og prøve igen.'],
      ['At tænke længere uden ord', 'En anden metode, kaldet gentaget dybde, gentager en del af netværket mange gange på det samme input, så modellen kan tænke længere uden at skrive flere tokens.'],
    ],
    note: 'Dette forløb er simuleret og forenklet for at vise idéen. Netværkene, tallene og vejene er illustrationer, ikke målinger af en rigtig model.',
  },
};
