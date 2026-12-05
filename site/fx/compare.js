// IVN showcase effects: compare. One sample shown in Night and Marble at once, split by a line the reader moves
// ([data-fx-compare]). The control is a native range input over the whole box, so pointer, touch and keyboard all
// work and the split has a name. This script only copies the value into --fx-split, which clips the Marble pane.
(function () {
  'use strict';
  document.querySelectorAll('[data-fx-compare]').forEach((box) => {
    const range = box.querySelector('.fx-compare__range');
    if (!range) return;
    const sync = () => box.style.setProperty('--fx-split', range.value + '%');
    range.addEventListener('input', sync);
    sync();
  });
})();
