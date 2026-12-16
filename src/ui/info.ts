import type { Player } from '../player';

const SECTIONS: [string, string][] = [
  ['Tokens', 'A token is a piece of text, here one move such as ← or ✓. To write a token, the model must pick one option from many.'],
  ['Embeddings', 'An embedding turns a token back into a vector (a list of numbers), so the network can read it on the next step.'],
  ['Hidden states', 'A hidden state is the vector of numbers the network holds after reading its input. It can hold several possibilities at once.'],
  ['Chain of thought (left)', 'The model writes its reasoning as tokens. Each step squeezes the hidden state into one token, then reads that token back in. You can read every step, but each one costs a full pass through the network and drops the options it did not pick.'],
  ['Latent reasoning (right)', 'The model feeds its last hidden state straight back in as the next input, without writing a token. Nothing is squeezed into words, so several routes can stay alive until the wrong ones fade.'],
  ['Cost', 'Here the left side writes one token per choice, while the right side needs only a few silent passes. Fewer tokens can mean less computing work, though each method has its own costs.'],
  ['Interpretability', 'Tokens can be read by people. Vectors cannot be read directly, so latent reasoning is harder to check.'],
  ['Coconut', 'Coconut (Chain of Continuous Thought) trains a model to reason with its own hidden states instead of words, which helped on logic problems that need planning and backtracking.'],
  ['Recurrent depth', 'Another approach repeats a block of layers many times on the same input, so the model can think longer without writing more tokens.'],
];

const LINKS: [string, string][] = [
  ['Training Large Language Models to Reason in a Continuous Latent Space (Coconut)', 'https://arxiv.org/abs/2412.06769'],
  ['Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach', 'https://arxiv.org/abs/2502.05171'],
  ['Chain-of-Thought Prompting Elicits Reasoning in Large Language Models', 'https://arxiv.org/abs/2201.11903'],
];

const NOTE = 'This run is simulated and simplified to show the idea. The networks, numbers and paths are illustrations, not measurements of a real model.';

/** The side panel with explanations and research links. Opening it pauses the animation. */
export function mountInfo(root: HTMLElement, player: Player): { toggle: () => void } {
  const panel = document.createElement('aside');
  panel.className = 'info';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'About this animation');
  const h = document.createElement('h2');
  h.textContent = 'Thinking in tokens vs thinking in vectors';
  panel.append(h);
  for (const [title, text] of SECTIONS) {
    const h3 = document.createElement('h3');
    h3.textContent = title;
    const p = document.createElement('p');
    p.textContent = text;
    panel.append(h3, p);
  }
  const h3 = document.createElement('h3');
  h3.textContent = 'Read more';
  panel.append(h3);
  for (const [title, href] of LINKS) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = title;
    p.append(a);
    panel.append(p);
  }
  const note = document.createElement('p');
  note.className = 'note';
  note.textContent = NOTE;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close';
  close.textContent = '✕';
  close.setAttribute('aria-label', 'Close');
  panel.append(note, close);
  root.append(panel);

  const toggle = (): void => {
    panel.hidden = !panel.hidden;
    if (!panel.hidden) player.setPlaying(false);
  };
  close.addEventListener('click', toggle);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) toggle();
  });
  return { toggle };
}
