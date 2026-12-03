const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('#main-nav');
function closeMenu(focus = false) {
  navigation?.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  if (focus) menuButton?.focus();
}
menuButton?.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', String(navigation.classList.toggle('open')));
});
navigation?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) {
    closeMenu();
    document.querySelectorAll('.nav-group[open]').forEach(group => group.removeAttribute('open'));
  }
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (navigation?.classList.contains('open')) closeMenu(true);
  document.querySelectorAll('.nav-group[open]').forEach(group => {
    group.removeAttribute('open'); group.querySelector('summary').focus();
  });
});
matchMedia('(min-width: 981px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
document.querySelectorAll('[data-year]').forEach(element => element.textContent = new Date().getFullYear());
const filters = document.querySelectorAll('[data-filter]');
const galleryItems = document.querySelectorAll('[data-category]');
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  let count = 0;
  galleryItems.forEach(item => {
    item.hidden = button.dataset.filter !== 'all' && item.dataset.category !== button.dataset.filter;
    if (!item.hidden) count++;
  });
  const status = document.querySelector('#gallery-status');
  if (status) status.textContent = `${count} photos shown`;
}));
const lightbox = document.querySelector('#lightbox');
let photoTrigger;
document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
  if (!lightbox) return;
  photoTrigger = button;
  const image = button.querySelector('img');
  const preview = lightbox.querySelector('img');
  preview.src = image.src; preview.alt = image.alt;
  lightbox.querySelector('p').textContent = button.dataset.photo;
  lightbox.showModal();
}));
lightbox?.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
lightbox?.addEventListener('click', event => {
  if (event.target !== lightbox) return;
  const box = lightbox.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) lightbox.close();
});
lightbox?.addEventListener('close', () => photoTrigger?.focus());
