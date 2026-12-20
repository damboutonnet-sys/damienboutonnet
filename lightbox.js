(function () {
  if (document.body.hasAttribute('data-nozoom')) return;
  var imgs = Array.prototype.filter.call(
    document.querySelectorAll('main img'),
    function (img) { return !img.closest('a') && !img.closest('[data-nozoom]'); }
  );
  if (!imgs.length) return;

  var box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo agrandie');
  box.hidden = true;
  box.innerHTML =
    '<figure class="lb-fig"><img class="lb-img" alt=""><figcaption class="lb-cap"></figcaption></figure>' +
    '<button type="button" class="lb-btn lb-close" aria-label="Fermer">×</button>' +
    '<button type="button" class="lb-btn lb-prev" aria-label="Photo précédente">‹</button>' +
    '<button type="button" class="lb-btn lb-next" aria-label="Photo suivante">›</button>' +
    '<span class="lb-count" aria-live="polite"></span>';
  document.body.appendChild(box);

  var big = box.querySelector('.lb-img');
  var cap = box.querySelector('.lb-cap');
  var count = box.querySelector('.lb-count');
  var current = 0, opener = null;

  function show(i) {
    current = (i + imgs.length) % imgs.length;
    var img = imgs[current];
    big.src = img.currentSrc || img.src;
    big.alt = img.alt || '';
    var fc = img.closest('figure') && img.closest('figure').querySelector('figcaption');
    cap.textContent = fc ? fc.textContent : '';
    cap.hidden = !fc;
    count.textContent = imgs.length > 1 ? (current + 1) + ' / ' + imgs.length : '';
  }
  function open(i) {
    opener = document.activeElement;
    show(i);
    box.hidden = false;
    document.documentElement.classList.add('lb-open');
    box.querySelector('.lb-close').focus();
  }
  function close() {
    box.hidden = true;
    document.documentElement.classList.remove('lb-open');
    big.removeAttribute('src');
    if (opener && opener.focus) opener.focus();
  }

  imgs.forEach(function (img, i) {
    img.classList.add('zoomable');
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Agrandir la photo' + (img.alt ? ' : ' + img.alt : ''));
    img.addEventListener('click', function () { open(i); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });

  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); show(current - 1); });
  box.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); show(current + 1); });
  box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('lb-fig')) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
  });

  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
