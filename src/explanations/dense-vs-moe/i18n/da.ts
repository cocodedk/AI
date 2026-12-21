import type { Strings } from './en';

export const da: Strings = {
  captions: {
    parts: 'Den tætte bruger alle dele. MoE vælger få.',
    memory: 'Ubrugte dele fylder stadig i hukommelsen.',
    reading: 'Den tætte læser spørgsmålet hurtigere.',
    writing: 'MoE skriver mere end dobbelt så hurtigt.',
    checking: 'Det meste af tiden går med at tjekke svaret.',
    whole: 'Så hele opgaven bliver kun lidt hurtigere.',
    use: 'Vælg efter dit arbejde og din computer.',
  },
  scenes: { parts: 'dele', memory: 'hukommelse', reading: 'læsning', writing: 'skrivning', checking: 'tjek', whole: 'hele opgaven', use: 'brug' },
  headings: ['Tæt model', 'Blanding af eksperter (MoE)'],
  advice: [
    ['Til at læse meget', 'gennemgang af kode, mange filer · 16 til 32 GB hukommelse'],
    ['Til at skrive meget', 'lange svar, mange trin · 48 GB hukommelse eller mere'],
  ],
  units: { memory: 'GB hukommelse', tokens: 'tokens i sekundet', seconds: 'sekunder', faster: 'hurtigere' },
  info: {
    title: 'Tæt model vs. blanding af eksperter',
    sections: [
      ['Det, du ser', 'Hver lille firkant er én del af en sprogmodel. En firkant lyser, når den arbejder. De hvide brikker er tokens: de stykker af ord, som en model læser og skriver.'],
      ['Tæt model', 'En tæt model sender hvert token gennem alle sine dele.'],
      ['Blanding af eksperter (MoE)', 'En model med blanding af eksperter er delt op i mange små eksperter. Til hvert token vælger den nogle få: her 8 af 256, plus én, der altid arbejder. Det er cirka 3 af dens 35 milliarder tal ad gangen.'],
      ['Hukommelse', 'Alle eksperter skal være indlæst, uanset om de bliver brugt. Her fylder MoE-modellen 35,5 GB og den tætte model 16,94 GB.'],
      ['Læsning og skrivning', 'Når spørgsmålet læses, klarer den tætte model 255 tokens i sekundet og MoE-modellen 159. Når svaret skrives, klarer den tætte model 50 tokens i sekundet og MoE-modellen 110.'],
      ['Hele opgaven', 'Testen var 110 programmeringsopgaver. Et program kørte og tjekkede hvert svar. Fra spørgsmål til tjekket svar brugte den tætte model 289,7 sekunder og MoE-modellen 243,0. Det meste af tiden gik med at tjekke, og den tid bliver ikke kortere af en hurtigere model.'],
      ['Hvor godt de klarede sig', 'Den tætte model løste 97 af de 110 opgaver og MoE-modellen 96.'],
      ['Hvad hver model er til', 'Forfatteren foreslår den tætte model, når der er meget at læse, for eksempel gennemgang af kode i mange filer, og til computere med 16 til 32 GB hukommelse. Han foreslår MoE-modellen, når der er meget at skrive, for eksempel lange svar og opgaver med mange trin, og til computere med 48 GB hukommelse eller mere.'],
    ],
    source: 'Joshua Warren: Dense vs MoE on Real GPU Work (på engelsk)',
    note: 'Tallene kommer fra én test af Joshua Warren, offentliggjort 20. december 2026: modellerne SelfForge-30B-Dense og SelfForge-35B på ét A100-grafikkort. Andre modeller og computere giver andre tal. Tegningen er en illustration og er ikke i målestok.',
  },
};
