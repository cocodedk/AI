/** Every text a person sees in this explanation, in English; the other languages follow this shape. */
export const en = {
  captions: {
    parts: 'Dense uses every part. MoE picks a few.',
    memory: 'Unused parts still take up memory.',
    reading: 'Dense reads the question faster.',
    writing: 'MoE writes more than twice as fast.',
    checking: 'Checking the answer takes most of the time.',
    whole: 'So the whole job is only a little faster.',
    use: 'Choose by your work and your computer.',
  },
  scenes: { parts: 'parts', memory: 'memory', reading: 'reading', writing: 'writing', checking: 'checking', whole: 'whole job', use: 'use' },
  headings: ['Dense', 'Mixture of experts (MoE)'],
  advice: [
    ['For reading a lot', 'reviewing code, many files · 16 to 32 GB of memory'],
    ['For writing a lot', 'long answers, many steps · 48 GB of memory or more'],
  ],
  units: { memory: 'GB of memory', tokens: 'tokens a second', seconds: 'seconds', faster: 'faster' },
  info: {
    title: 'Dense vs mixture of experts',
    sections: [
      ['What you see', 'Each small square is one part of a language model. A square lights up when it is at work. The white tiles are tokens: the pieces of words that a model reads and writes.'],
      ['Dense', 'A dense model sends every token through all of its parts.'],
      ['Mixture of experts (MoE)', 'A mixture-of-experts model is split into many small experts. For each token it picks a few: here 8 of 256, plus one that always works. That is about 3 of its 35 billion numbers at a time.'],
      ['Memory', 'Every expert must be loaded, whether it is used or not. Here the MoE model takes 35.5 GB and the dense model 16.94 GB.'],
      ['Reading and writing', 'Reading the question, the dense model handles 255 tokens a second and the MoE model 159. Writing the answer, the dense model manages 50 tokens a second and the MoE model 110.'],
      ['The whole job', 'The test was 110 programming tasks. A program ran and checked each answer. From question to checked answer, the dense model needed 289.7 seconds and the MoE model 243.0. Checking took most of that time, and a faster model does not shorten it.'],
      ['How well they did', 'The dense model solved 97 of the 110 tasks and the MoE model 96.'],
      ['What each one is for', 'The author suggests the dense model when there is a lot to read, such as reviewing code across many files, and for computers with 16 to 32 GB of memory. He suggests the MoE model when there is a lot to write, such as long answers and tasks with many steps, and for computers with 48 GB of memory or more.'],
    ] as [string, string][],
    source: 'Joshua Warren: Dense vs MoE on Real GPU Work',
    note: 'The numbers come from one test by Joshua Warren, published on 20 December 2026: the models SelfForge-30B-Dense and SelfForge-35B on one A100 graphics card. Other models and computers will give other numbers. The drawing is an illustration and is not to scale.',
  },
};

export type Strings = typeof en;
