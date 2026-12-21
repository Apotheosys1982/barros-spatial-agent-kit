const copyButton = document.querySelector('#copy');
const label = copyButton.querySelector('span');
const promptText = document.querySelector('#prompt');
const originalLabel = label.textContent;
let reset;
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  clearTimeout(reset);
  try {
    await navigator.clipboard.writeText(promptText.value);
    label.textContent = 'Prompt copied';
    reset = setTimeout(() => { label.textContent = originalLabel; }, 2400);
  } catch {
    label.textContent = originalLabel;
    document.querySelector('dialog').showModal();
    promptText.focus();
    promptText.select();
  }
});
