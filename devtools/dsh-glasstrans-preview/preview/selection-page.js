/**
 * Demo controls for the selection-card preview. The content script is real;
 * this script only selects a sample sentence and simulates hovering its
 * trigger so the card can be inspected without precise mouse work.
 */
(() => {
  const demoButton = document.getElementById('demoSelect');
  const dictButton = document.getElementById('demoDict');
  const target = document.getElementById('demoTarget');
  const word = document.getElementById('demoWord');
  if (!demoButton || !dictButton || !target || !word) return;

  const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const showCard = async (button, element) => {
    button.disabled = true;
    try {
      const targetRect = element.getBoundingClientRect();
      const needsScroll =
        targetRect.top < 120 || targetRect.bottom > window.innerHeight - 140;
      if (needsScroll) {
        element.scrollIntoView({ block: 'center', behavior: 'smooth' });
        await sleep(420);
      }

      const selection = window.getSelection();
      if (!selection) return;
      const range = document.createRange();
      range.selectNodeContents(element);
      selection.removeAllRanges();
      selection.addRange(range);

      // The content script observes document mouseup to raise its trigger.
      document.dispatchEvent(
        new MouseEvent('mouseup', {
          bubbles: true,
          cancelable: true,
          view: window,
          button: 0,
        })
      );

      await sleep(240);
      const host = document.querySelector('[data-glasstrans-root]');
      const trigger = host?.shadowRoot?.querySelector('.trigger');
      if (trigger && !trigger.hidden) {
        // pointerenter starts the same hover-translation path as a real hover.
        trigger.dispatchEvent(
          new PointerEvent('pointerenter', {
            bubbles: false,
            cancelable: false,
            pointerType: 'mouse',
          })
        );
      }

      await sleep(1800);
    } finally {
      button.disabled = false;
    }
  };

  demoButton.addEventListener('click', () => {
    void showCard(demoButton, target);
  });
  dictButton.addEventListener('click', () => {
    void showCard(dictButton, word);
  });
})();
