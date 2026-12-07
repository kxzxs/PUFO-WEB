// Keep all experiments available when JavaScript is disabled.
const switcher = document.querySelector('.experiment-switcher');
const experimentButtons = [...document.querySelectorAll('[data-experiment]')];
const panels = [...document.querySelectorAll('[data-experiment-panel]')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function selectExperiment(name) {
  for (const panel of panels) {
    const selected = panel.dataset.experimentPanel === name;
    const video = panel.querySelector('video');
    panel.hidden = !selected;
    video.autoplay = selected && !reducedMotion;
    if (!selected) {
      video.pause();
      continue;
    }
    video.muted = true;
    video.controls = true;
    video.currentTime = 0;
    if (!reducedMotion) {
      video.play().catch(error => {
        // Restore manual playback if the browser blocks autoplay.
        // Switching experiments can interrupt a pending play request normally.
        if (!panel.hidden && error.name !== 'AbortError') video.controls = true;
      });
    }
  }
  for (const button of experimentButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.experiment === name));
  }
}

selectExperiment('cruising');
switcher.hidden = false;
for (const button of experimentButtons) {
  button.addEventListener('click', () => selectExperiment(button.dataset.experiment));
}

const copyButton = document.querySelector('#copy-citation');
const citation = document.querySelector('#bibtex');
const copyStatus = document.querySelector('#copy-status');
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(citation.textContent);
    copyStatus.textContent = 'BibTeX copied.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(citation);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = 'Citation selected. Press Ctrl+C or ⌘C to copy.';
  }
});
