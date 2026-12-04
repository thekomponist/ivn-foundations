// Scripts of the showcase site. The package ships CSS for these parts and no plain HTML script in v0.1,
// so the site writes its own: examples in two themes, tabs, copy buttons, toasts, the dialog fallback,
// the phone menu, and the motion sample. Loaded with defer, after the page is parsed.

(function () {
  'use strict';

  // 1. Examples. Each <script type="text/html" data-site-source> holds the markup of one example, written once.
  //    It is rendered into every [data-site-render] of the same .site-example (one per theme panel), with ids
  //    made unique per panel, and its text fills the code block of the example.
  var ID_ATTRS = ['id', 'for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'commandfor', 'popovertarget'];

  function dedent(text) {
    var lines = text.replace(/^\n+|\s+$/g, '').split('\n');
    var indent = Infinity;
    lines.forEach(function (line) {
      if (line.trim()) indent = Math.min(indent, line.match(/^ */)[0].length);
    });
    return lines
      .map(function (line) {
        return line.slice(indent);
      })
      .join('\n');
  }

  // Only ids defined inside the example change; references to ids outside it stay as they are.
  function suffixIds(root, suffix) {
    var own = {};
    root.querySelectorAll('[id]').forEach(function (el) {
      own[el.id] = true;
    });
    var rename = function (id) {
      return own[id] ? id + '-' + suffix : id;
    };
    root.querySelectorAll('*').forEach(function (el) {
      ID_ATTRS.forEach(function (name) {
        var value = el.getAttribute(name);
        if (value) el.setAttribute(name, value.split(/\s+/).map(rename).join(' '));
      });
      var href = el.getAttribute('href');
      if (href && href.charAt(0) === '#' && own[href.slice(1)]) el.setAttribute('href', '#' + rename(href.slice(1)));
    });
  }

  document.querySelectorAll('.site-example').forEach(function (example) {
    var source = example.querySelector('script[data-site-source]');
    if (!source) return;
    var markup = dedent(source.textContent);
    example.querySelectorAll('[data-site-render]').forEach(function (target) {
      var template = document.createElement('template');
      template.innerHTML = markup;
      suffixIds(template.content, target.getAttribute('data-site-render'));
      target.replaceChildren(template.content);
    });
    var code = example.querySelector('code[data-site-code]');
    if (code) code.textContent = markup;
  });

  // 2. Tabs (rule 22): automatic activation, arrow keys, Home and End.
  function selectTab(tab, focus) {
    var list = tab.closest('[role="tablist"]');
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  }

  document.addEventListener('click', function (event) {
    var tab = event.target.closest && event.target.closest('.ivn-tabs [role="tab"]');
    if (tab && !tab.disabled) selectTab(tab, false);
  });

  document.addEventListener('keydown', function (event) {
    var tab = event.target.closest && event.target.closest('.ivn-tabs [role="tab"]');
    if (!tab) return;
    var tabs = Array.prototype.slice
      .call(tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]'))
      .filter(function (t) {
        return !t.disabled;
      });
    var i = tabs.indexOf(tab);
    var rtl = getComputedStyle(tab).direction === 'rtl';
    var next = null;
    if (event.key === 'ArrowRight') next = tabs[(i + (rtl ? -1 : 1) + tabs.length) % tabs.length];
    else if (event.key === 'ArrowLeft') next = tabs[(i + (rtl ? 1 : -1) + tabs.length) % tabs.length];
    else if (event.key === 'Home') next = tabs[0];
    else if (event.key === 'End') next = tabs[tabs.length - 1];
    if (next) {
      event.preventDefault();
      selectTab(next, true);
    }
  });

  // 3. Copy buttons of code blocks: copy the code, then say "Copied" or "Couldn't copy" for 2 seconds.
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('.ivn-code-block-copy');
    if (!button) return;
    var block = button.closest('.ivn-code-block');
    var code = block.querySelector('pre code');
    var status = block.querySelector('[data-site-copy-status]');
    var show = function (state) {
      button.setAttribute('data-copy-state', state);
      if (status) status.textContent = state === 'done' ? 'Copied' : "Couldn't copy";
      clearTimeout(button._siteTimer);
      button._siteTimer = setTimeout(function () {
        button.removeAttribute('data-copy-state');
        if (status) status.textContent = '';
      }, 2000);
    };
    try {
      navigator.clipboard.writeText(code.textContent.replace(/\n+$/, '')).then(
        function () {
          show('done');
        },
        function () {
          show('error');
        },
      );
    } catch {
      show('error');
    }
  });

  // 4. Toasts (rule 26). The toaster is in the HTML from the start; a button with data-site-toast adds a message.
  var ICONS = {
    neutral:
      '<svg class="ivn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
    success:
      '<svg class="ivn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></svg>',
    x: '<svg class="ivn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  };
  var toastList = document.querySelector('.ivn-toaster .ivn-toast-list');

  function removeToast(item) {
    clearTimeout(item._siteTimer);
    item.remove();
  }

  function showToast(tone, title, id) {
    if (!toastList) return;
    var existing = id && toastList.querySelector('[data-site-toast-id="' + id + '"]');
    if (existing) removeToast(existing);
    var item = document.createElement('li');
    item.className = 'ivn-toast';
    item.setAttribute('data-surface', 'plate');
    if (tone !== 'neutral') item.setAttribute('data-tone', tone);
    if (id) item.setAttribute('data-site-toast-id', id);
    item.innerHTML =
      '<span class="ivn-toast-icon" aria-hidden="true">' +
      (ICONS[tone] || ICONS.neutral) +
      '</span><div class="ivn-toast-body"><p class="ivn-toast-title"></p></div>' +
      '<button class="ivn-button ivn-focus-ripple ivn-toast-close" type="button" data-variant="ghost" data-icon-only' +
      ' aria-label="Dismiss notification"><span class="ivn-button-icon" aria-hidden="true">' +
      ICONS.x +
      '</span></button>';
    item.querySelector('.ivn-toast-title').textContent = title;
    toastList.appendChild(item);
    while (toastList.children.length > 3) removeToast(toastList.firstElementChild);
    item._siteLeft = 8000;
    startTimer(item);
  }

  function startTimer(item) {
    item._siteStart = Date.now();
    item._siteTimer = setTimeout(function () {
      removeToast(item);
    }, item._siteLeft);
  }

  function pauseAll() {
    if (!toastList) return;
    Array.prototype.forEach.call(toastList.children, function (item) {
      clearTimeout(item._siteTimer);
      item._siteLeft -= Date.now() - item._siteStart;
    });
  }

  function resumeAll() {
    if (!toastList) return;
    Array.prototype.forEach.call(toastList.children, startTimer);
  }

  if (toastList) {
    var toaster = toastList.closest('.ivn-toaster');
    var paused = false;
    var update = function () {
      var hold = toaster.matches(':hover') || toaster.contains(document.activeElement) || document.hidden;
      if (hold && !paused) pauseAll();
      if (!hold && paused) resumeAll();
      paused = hold;
    };
    toaster.addEventListener('pointerenter', update);
    toaster.addEventListener('pointerleave', update);
    toaster.addEventListener('focusin', update);
    toaster.addEventListener('focusout', function () {
      setTimeout(update, 0);
    });
    document.addEventListener('visibilitychange', update);
  }

  document.addEventListener('click', function (event) {
    var close = event.target.closest && event.target.closest('.ivn-toast-close');
    if (close) {
      var item = close.closest('.ivn-toast');
      if (item && item.parentElement === toastList) removeToast(item);
      else if (item) item.hidden = true;
      return;
    }
    var trigger = event.target.closest && event.target.closest('[data-site-toast]');
    if (trigger) {
      showToast(trigger.getAttribute('data-site-toast'), trigger.getAttribute('data-site-toast-title'), 'site-sample');
    }
  });

  // 5. Dialog fallback for browsers without command and commandfor: showModal() and close().
  if (!('command' in HTMLButtonElement.prototype)) {
    document.addEventListener('click', function (event) {
      var button = event.target.closest && event.target.closest('button[commandfor]');
      if (!button) return;
      var dialog = document.getElementById(button.getAttribute('commandfor'));
      if (!dialog || typeof dialog.showModal !== 'function') return;
      var command = button.getAttribute('command');
      if (command === 'show-modal' && !dialog.open) dialog.showModal();
      if (command === 'close' && dialog.open) dialog.close();
    });
  }

  // 6. Phone menu: close the panel after a link in it is followed (the popover itself needs no script).
  var menu = document.getElementById('ivn-page-menu');
  if (menu && typeof menu.hidePopover === 'function') {
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a[href]')) menu.hidePopover();
    });
  }

  // 7. Motion sample on the Tokens page: the button sends the dots to the other end and back.
  document.querySelectorAll('[data-site-motion-play]').forEach(function (button) {
    var sample = document.getElementById(button.getAttribute('aria-controls'));
    if (!sample) return;
    button.addEventListener('click', function () {
      sample.toggleAttribute('data-played');
    });
  });
})();
