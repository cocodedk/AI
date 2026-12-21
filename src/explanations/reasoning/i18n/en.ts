/** Every text a person sees, in English; the other languages follow this shape. */
export const en = {
  hints: {
    problem: 'One maze, two identical networks',
    inside: 'Both networks read the maze the same way',
    bottleneck: 'With words: each step is squeezed into one token, a piece of text',
    continuous: 'Without words: the hidden state, all the network holds, goes straight back in',
    comparison: 'Left writes every step down, right thinks silently',
    exploration: 'Left tries one path at a time, right weighs several at once',
    answer: 'Different routes, same answer',
    conclusion: 'People can read words; vectors, lists of numbers, keep more',
  },
  scenes: {
    problem: 'problem', inside: 'inside', bottleneck: 'bottleneck', continuous: 'continuous',
    comparison: 'comparison', exploration: 'exploration', answer: 'answer', conclusion: 'conclusion',
  },
  labels: {
    findPath: 'Find the path',
    decode: 'Decode',
    embed: 'Embed',
    continuousState: 'Continuous state',
    sameAnswer: 'Same answer',
    thinkTokens: 'Think in tokens',
    thinkVectors: 'Think in vectors',
    hiddenState: 'Hidden state',
    explicit: 'Explicit reasoning',
    latent: 'Latent reasoning',
    tokens: 'Tokens',
  },
  controls: {
    labels: 'Show or hide labels',
    resetView: 'Reset view',
    maze: 'Maze',
    difficulty: { simple: 'Simple', medium: 'Medium', complex: 'Complex' },
  },
  info: {
    title: 'Thinking in tokens vs thinking in vectors',
    sections: [
      ['Tokens', 'A token is a piece of text, here one move such as ← or ✓. To write a token, the model must pick one option from many. Writing a token is called decoding.'],
      ['Embeddings', 'An embedding turns a token back into a vector (a list of numbers), so the network can read it on the next step.'],
      ['Hidden states', 'A hidden state is the vector of numbers the network holds after reading its input. It can hold several possibilities at once.'],
      ['Chain of thought (left)', 'The model writes its reasoning as tokens. Each step squeezes the hidden state into one token, then reads that token back in. You can read every step, but each one costs a full pass through the network and drops the options it did not pick.'],
      ['Latent reasoning (right)', 'The model feeds its last hidden state straight back in as the next input, without writing a token. Nothing is squeezed into words, so several routes can stay alive until the wrong ones fade.'],
      ['Cost', 'Here the left side writes one token per choice, while the right side needs only a few silent passes. Fewer tokens can mean less computing work, though each method has its own costs.'],
      ['Can people read it?', 'Tokens can be read by people. Vectors cannot be read directly, so latent reasoning is harder to check.'],
      ['Coconut', 'Coconut (Chain of Continuous Thought) trains a model to reason with its own hidden states instead of words. In the research, this helped on logic problems that need planning and going back to try again.'],
      ['Thinking longer without words', 'Another approach, called recurrent depth, repeats a part of the network many times on the same input, so the model can think longer without writing more tokens.'],
    ] as [string, string][],
    note: 'This run is simulated and simplified to show the idea. The networks, numbers and paths are illustrations, not measurements of a real model.',
  },
};

export type Strings = typeof en;
