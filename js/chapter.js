/* Chapter scrollytelling: keeps the sticky panel, scene index and phone bar in step with the scene being read.
   Everything it fills is decorative or a duplicate of the scene text, so the page works without it. */
(function () {
  var scenes = [].slice.call(document.querySelectorAll('.scene[data-year]'));
  var panel = document.querySelector('.panel');
  if (!scenes.length || !panel || !('IntersectionObserver' in window)) return;

  var year = panel.querySelector('.panel-year');
  var visual = panel.querySelector('.panel-visual');
  var links = [].slice.call(document.querySelectorAll('.scene-index a'));
  var barYear = document.querySelector('.cb-year');
  var barCount = document.querySelector('.cb-count');
  var calm = window.matchMedia('(prefers-reduced-motion: no-preference)');
  var current = -1;
  var timer = 0;

  function span(cls, text) {
    var s = document.createElement('span');
    s.className = cls;
    s.textContent = text;
    return s;
  }

  function fill(i) {
    var el = scenes[i];
    var to = el.getAttribute('data-year-to');
    var src = el.querySelector('.scene-visual');
    year.textContent = '';
    year.appendChild(span('y1', el.getAttribute('data-year')));
    if (to) year.appendChild(span('y2', 'to ' + to));
    while (visual.firstChild) visual.removeChild(visual.firstChild);
    if (src) {
      [].forEach.call(src.childNodes, function (n) {
        var c = n.cloneNode(true);
        if (c.nodeType === 1) {
          c.removeAttribute('id');
          [].forEach.call(c.querySelectorAll('[id]'), function (x) { x.removeAttribute('id'); });
        }
        visual.appendChild(c);
      });
    }
  }

  function show(i) {
    if (i === current) return;
    var first = current < 0;
    current = i;
    clearTimeout(timer);
    if (first || !calm.matches) {
      fill(i);
    } else {
      panel.classList.add('swap');
      timer = setTimeout(function () {
        fill(i);
        panel.classList.remove('swap');
      }, 80);
    }
    links.forEach(function (a, n) {
      if (n === i) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
    });
    if (barYear) barYear.textContent = scenes[i].getAttribute('data-year');
    if (barCount) barCount.textContent = (i + 1) + ' / ' + scenes.length;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) show(scenes.indexOf(e.target));
    });
  }, { rootMargin: '-45% 0px -54% 0px' });
  scenes.forEach(function (s) { io.observe(s); });

  var start = 0;
  var hash = decodeURIComponent(location.hash.slice(1));
  scenes.forEach(function (s, n) { if (hash && s.id === hash) start = n; });
  show(start);
})();
