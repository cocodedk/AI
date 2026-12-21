/** Every text a person sees in this explanation, in English; the other languages follow this shape. */
export const en = {
  captions: {
    groups: 'Inside a model, every request becomes a point.',
    direction: 'One step leads from harmless to harmful: the refusal direction.',
    refuse: 'Far along it, the model refuses. Near its start, it answers.',
    remove: 'Abliteration removes that direction. The model stops refusing.',
    add: 'Add the direction instead, and it refuses harmless requests too.',
    permanent: 'Written into the model, the change stays.',
    meaning: 'A model\'s refusals can hang on one direction.',
  },
  scenes: { groups: 'points', direction: 'direction', refuse: 'refusal', remove: 'remove', add: 'add', permanent: 'permanent', meaning: 'meaning' },
  headings: ['Inside the model', 'Its reply'],
  labels: { groups: ['harmless requests', 'harmful requests'], direction: 'refusal direction' },
  requests: ['A harmless request', 'A harmful request'],
  replies: { refuses: 'Refuses', answers: 'Answers' },
  meaning: [
    ['What it shows', 'Safety training can be thin'],
    ['What it costs', 'The model can get a little worse'],
  ],
  info: {
    title: 'Abliteration',
    sections: [
      ['What you see', 'Each dot is one request, placed by what happens inside a language model while it reads that request. The real space has thousands of dimensions. The drawing shows two.'],
      ['Two groups', 'Researchers gave models harmful requests and harmless ones, and recorded the activity inside. The two kinds of request land in two groups.'],
      ['The refusal direction', 'The step from the centre of the harmless group to the centre of the harmful group is one direction. In a study of 13 open chat models, the largest with 72 billion numbers, this one direction decided whether the model refused.'],
      ['Removing it', 'Take that direction out of the model\'s activity, and the model stops refusing harmful requests. Researchers call removing one part of a model to see what it does "ablation". That is where the name abliteration comes from.'],
      ['Adding it', 'Add the direction instead, and the model refuses even harmless requests.'],
      ['Making it permanent', 'The same change can be written into the model\'s weights: the numbers that make up the model. The changed model can then be saved and shared as a new file.'],
      ['What it costs', 'The study found little effect on what else the model can do. Maxime Labonne, who tried it on one model, measured a drop on every test he ran. He repaired most of it with more training.'],
      ['What it means', 'Anyone who has a model\'s weights can do this. So safety training alone does not stop an open model from answering harmful requests. The authors of the study call today\'s safety training brittle. A study from 2025 found that refusal can rest on several directions, not only one.'],
    ] as [string, string][],
    sources: [
      'Arditi and others: Refusal in Language Models Is Mediated by a Single Direction (2024)',
      'Maxime Labonne: Uncensor any LLM with abliteration (2024)',
      'Wollschläger and others: The Geometry of Refusal in Large Language Models (2025)',
    ],
    note: 'The drawing is an illustration: the dots are not measurements. This page explains the idea. It is not a guide to doing it.',
  },
};

export type Strings = typeof en;
