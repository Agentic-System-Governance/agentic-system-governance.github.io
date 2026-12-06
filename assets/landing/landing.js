(function () {
  var bar = document.getElementById('topbar');
  var onScroll = function () { bar.classList.toggle('scrolled', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (el.parentElement && el.parentElement.children.length > 3 ? (i % 7) * 60 : 0) + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  var box = document.getElementById('lightbox');
  var boxImg = box.querySelector('img');
  var fig = document.getElementById('overview-img');
  var open = function (e) {
    e.preventDefault();
    boxImg.src = 'assets/landing/overview.jpg';
    boxImg.alt = fig.alt;
    box.classList.add('open');
  };
  fig.addEventListener('click', open);
  document.querySelector('.figure-card .zoom').addEventListener('click', open);
  box.addEventListener('click', function () { box.classList.remove('open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.classList.remove('open'); });

  var btn = document.getElementById('copy-bib');
  btn.addEventListener('click', function () {
    var text = document.getElementById('bibtex').textContent;
    var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy BibTeX'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
  });
})();
