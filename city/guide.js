document.addEventListener('DOMContentLoaded', () => {
  const tabs = [...document.querySelectorAll('.tab-btn')];
  const tabList = document.querySelector('.tab-buttons');
  function showSelectedTab() {
    const active = tabList.querySelector('.active');
    if (!active) return;
    const start = active.offsetLeft;
    const end = start + active.offsetWidth;
    if (start < tabList.scrollLeft) tabList.scrollLeft = start;
    else if (end > tabList.scrollLeft + tabList.clientWidth) tabList.scrollLeft = end - tabList.clientWidth;
  }
  tabList.addEventListener('click', showSelectedTab);
  function openLinkedTab(hash) {
    const tab = tabs.find(button => button.dataset.tab === hash.slice(1));
    if (tab && !tab.classList.contains('active')) tab.click();
  }
  // The original handbook clears its fragment on reload. Restore tab links after it initializes.
  const initialHash = location.hash;
  window.addEventListener('DOMContentLoaded', () => {
    if (initialHash && !location.hash && tabs.some(tab => tab.dataset.tab === initialHash.slice(1))) {
      history.replaceState(history.state, '', initialHash);
    }
    openLinkedTab(location.hash);
  }, {once: true});
  window.addEventListener('hashchange', () => openLinkedTab(location.hash));

  function slidingMarker(list, activeSelector, trigger, isOpen) {
    let pendingSelection = 0;
    function positionMarker() {
      const selected = list.querySelector(activeSelector);
      if (!selected?.offsetHeight) {
        delete list.dataset.marker;
        return;
      }
      list.style.setProperty('--marker-top', selected.offsetTop + 'px');
      list.style.setProperty('--marker-height', selected.offsetHeight + 'px');
      list.dataset.marker = '';
    }
    function syncExpanded() {
      if (trigger) trigger.setAttribute('aria-expanded', String(isOpen() || list.hasAttribute('data-finishing')));
    }
    function finishSelection() {
      pendingSelection++;
      delete list.dataset.finishing;
      syncExpanded();
    }
    const sizes = new ResizeObserver(positionMarker);
    sizes.observe(list);
    function update() {
      for (const item of list.children) sizes.observe(item);
      positionMarker();
      syncExpanded();
    }
    if (!trigger) return update;
    // The mobile selector normally closes in the option's click handler.
    // Keep the list visible just long enough to show where the selection went.
    list.addEventListener('click', event => {
      const next = event.target.closest('button,[role=button]');
      if (next && !next.matches(activeSelector) && trigger.offsetHeight && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const selection = ++pendingSelection;
        list.dataset.finishing = '';
        requestAnimationFrame(async () => {
          if (selection !== pendingSelection) return;
          const slides = list.getAnimations({subtree: true}).filter(animation => animation.transitionProperty === 'transform');
          await Promise.allSettled(slides.map(animation => animation.finished));
          if (selection === pendingSelection) finishSelection();
        });
      }
    }, true);
    trigger.addEventListener('click', finishSelection);
    document.addEventListener('pointerdown', event => {
      if (list.hasAttribute('data-finishing') && !list.contains(event.target)) finishSelection();
    });
    trigger.parentElement.addEventListener('keydown', event => {
      if (event.key === 'Escape' && list.hasAttribute('data-finishing')) finishSelection();
    });
    return update;
  }

  for (const section of document.querySelectorAll('.org-section')) {
    const dropdown = section.querySelector('.org-dropdown');
    const trigger = dropdown.querySelector('.org-dropbtn');
    const list = dropdown.querySelector('.org-dropdown-content');
    const items = list.querySelectorAll('[data-section]');
    const updateMarker = slidingMarker(list, '[aria-current=true]', trigger, () => dropdown.classList.contains('active'));
    function syncIndex() {
      const current = section.querySelector('.org-tab-content.active');
      for (const item of items) {
        item.setAttribute('aria-current', String(Boolean(current?.classList.contains(item.dataset.section))));
      }
      updateMarker();
    }
    syncIndex();
    new MutationObserver(syncIndex).observe(section, {attributes: true, attributeFilter: ['class'], subtree: true});
    dropdown.addEventListener('keydown', event => {
      if (event.key === 'Escape' && dropdown.classList.contains('active')) {
        event.stopPropagation();
        trigger.click();
        trigger.focus();
      }
    });
    dropdown.addEventListener('click', event => {
      if (event.target.closest('[data-section]') && trigger.getClientRects().length) trigger.focus({preventScroll: true});
    });
  }

  const categoryButton = document.querySelector('.custom-pv-select-trigger');
  const roleTabs = document.getElementById('rolesSection');
  const roleMenu = document.getElementById('mobileCategoriesDropdown');
  const roleTrigger = document.getElementById('mobileCategoryBtn');
  const desktopRoles = document.getElementById('categoriesWrapper');
  const updateDesktopMarker = slidingMarker(desktopRoles, '.category.active');
  const updateMobileMarker = slidingMarker(roleMenu, '.mobile-category-item.active', roleTrigger, () => roleMenu.classList.contains('show'));
  roleTrigger.setAttribute('aria-controls', roleMenu.id);
  function syncRoleTabs() {
    for (const choice of roleTabs.querySelectorAll('.category,.mobile-category-item')) {
      // The original list renderer adds the category name as a bare text node.
      const name = choice.lastChild;
      if (name?.nodeType === Node.TEXT_NODE) {
        const label = document.createElement('span');
        label.className = 'category-label';
        name.replaceWith(label);
        label.append(name);
      }
      choice.tabIndex = 0;
      choice.setAttribute('role','button');
      choice.setAttribute('aria-pressed', String(choice.classList.contains('active')));
    }
    updateDesktopMarker();
    updateMobileMarker();
  }
  syncRoleTabs();
  for (const list of [desktopRoles, roleMenu]) {
    new MutationObserver(syncRoleTabs).observe(list, {subtree: true, childList: true, attributes: true, attributeFilter: ['class']});
  }
  roleTabs.addEventListener('keydown', event => {
    const choice = event.target.closest('.category,.mobile-category-item');
    if (choice && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      choice.click();
      if (roleMenu.contains(choice)) roleTrigger.focus({preventScroll: true});
    }
    if (event.key === 'Escape' && roleMenu.classList.contains('show')) {
      event.stopPropagation();
      roleTrigger.click();
      roleTrigger.focus();
    }
  });
  const categories = document.getElementById('customPvSelectOptions');
  new MutationObserver(() => {
    categoryButton.setAttribute('aria-expanded', String(categories.classList.contains('show')));
  }).observe(categories, {attributes: true, attributeFilter: ['class']});
  categories.addEventListener('click', () => categoryButton.focus({preventScroll: true}));
  document.getElementById('customLicenseSelect').addEventListener('keydown', event => {
    if (event.key === 'Escape' && categories.classList.contains('show')) {
      event.stopPropagation();
      categoryButton.click();
      categoryButton.focus({preventScroll: true});
    }
  });

  for (const image of document.querySelectorAll('.review-avatar')) {
    image.alt = '';
    function showInitial() {
      const name = image.closest('.review-card').querySelector('h4').textContent.trim();
      image.parentElement.setAttribute('aria-hidden', 'true');
      image.replaceWith(name.charAt(0).toUpperCase());
    }
    if (image.complete && !image.naturalWidth) showInitial();
    else image.addEventListener('error', showInitial, {once: true});
  }

  const faq = document.querySelector('.faq-section');
  const questions = faq.querySelectorAll('.faq-question');
  function syncQuestions() {
    for (const question of questions) {
      question.setAttribute('aria-expanded', String(question.closest('.faq-item').classList.contains('active')));
    }
  }
  syncQuestions();
  faq.addEventListener('click', syncQuestions);

  const modal = document.getElementById('ruleModal');
  const toolbar = modal.querySelector('.rule-toolbar');
  const closeButton = modal.querySelector('button.close');
  let opener;
  let dialogOpen = false;
  document.addEventListener('click', event => {
    if (!event.target.closest('.open-rule')) return;
    opener = event.target.closest('.open-rule');
    closeButton.focus({preventScroll: true});
  });
  function syncDialog() {
    if (modal.style.display === 'none') {
      dialogOpen = false;
      opener?.focus({preventScroll: true});
      opener = null;
      return;
    }
    if (!dialogOpen) {
      modal.scrollTop = 0;
      dialogOpen = true;
    }
    // The handbook recreates the share button whenever a different rule opens.
    const share = modal.querySelector('#modalShareLink');
    if (share && share.parentElement !== toolbar) {
      share.querySelector('button').textContent = 'Копіювати посилання';
      toolbar.prepend(share);
    }
    if (!modal.contains(document.activeElement)) closeButton.focus({preventScroll: true});
  }
  new MutationObserver(syncDialog).observe(modal, {attributes: true, attributeFilter: ['style'], childList: true});
  syncDialog();
  modal.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeButton.click();
      return;
    }
    if (event.key !== 'Tab') return;
    const controls = [...modal.querySelectorAll('button, a[href], input, select, textarea, [tabindex="0"]')]
      .filter(control => !control.disabled && control.getClientRects().length);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
});
