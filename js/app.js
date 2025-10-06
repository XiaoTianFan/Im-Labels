
(function () {
  function initAOS() {
    AOS.init({
      duration: 1200,
      easing: 'cubic-bezier(0.2, 0.6, 0.2, 1)',
      once: false,
      mirror: true
    });
  }

  function pickRandom(min, max) {
    return Math.random() * (max - min) + min;
  }

  function assignRandomStylesAndPositions() {
    var labels = Array.prototype.slice.call(document.querySelectorAll('.bg-label'));
    if (!labels.length) return;

    var tokenProbabilities = [
      { cls: 'thin', prob: 0.25 },
      { cls: 'bold', prob: 0.18 },
      { cls: 'italic', prob: 0.15 },
      { cls: 'underline', prob: 0.10 },
      { cls: 'strike', prob: 0.07 },
      { cls: 'hollow', prob: 0.12 },
      { cls: 'wide', prob: 0.10 },
      { cls: 'compressed', prob: 0.10 },
      { cls: 'soft', prob: 0.20 },
      { cls: 'caps', prob: 0.12 }
    ];

    var viewportW = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);
    var viewportH = Math.max(document.documentElement.clientHeight, window.innerHeight || 0);

    labels.forEach(function (el, idx) {
      var leftP = pickRandom(2, 88); // percent
      var topP = pickRandom(-150, 250);
      el.style.left = leftP + '%';
      el.style.top = topP + '%';

      // Slight random font size variation
      var fontScale = pickRandom(0.7, 1.3);
      el.style.fontSize = 'calc(clamp(0.8rem, 1.5vw, 1.35rem) * ' + fontScale.toFixed(3) + ')';

      // Assign up to 2-3 style tokens based on probabilities
      var applied = [];
      tokenProbabilities.forEach(function (tp) {
        if (applied.length >= 3) return;
        if (Math.random() < tp.prob) {
          applied.push(tp.cls);
        }
      });
      if (!applied.length) {
        applied.push(Math.random() < 0.5 ? 'thin' : 'regular');
      }
      applied.forEach(function (cls) { el.classList.add(cls); });
    });
  }

  function densifyBgLabelsOnce() {
    var root = document.getElementById('bg-planes');
    if (!root || root.getAttribute('data-densified') === 'true') return;
    var originals = Array.prototype.slice.call(root.querySelectorAll('.bg-label'));
    if (!originals.length) return;

    originals.forEach(function (el) {
      // Create 3 clones per original to reach ~4x density
      for (var i = 0; i < 3; i++) {
        var clone = el.cloneNode(true);
        clone.removeAttribute('style');
        clone.className = 'bg-label';
        el.parentNode.appendChild(clone);
      }
    });

    root.setAttribute('data-densified', 'true');
  }

  function setupFinaleClearing() {
    var finale = document.getElementById('finale');
    if (!('IntersectionObserver' in window) || !finale) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          document.body.classList.add('is-clearing');
        } else {
          document.body.classList.remove('is-clearing');
        }
      });
    }, { root: null, threshold: 0.35 });

    observer.observe(finale);
  }

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  onReady(function () {
    initAOS();
    densifyBgLabelsOnce();
    assignRandomStylesAndPositions();
    if (typeof AOS !== 'undefined' && AOS.refreshHard) {
      AOS.refreshHard();
    } else if (typeof AOS !== 'undefined' && AOS.refresh) {
      AOS.refresh();
    }
    setupFinaleClearing();

    // Recalculate on resize (debounced)
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        assignRandomStylesAndPositions();
        if (typeof AOS !== 'undefined' && AOS.refresh) AOS.refresh();
      }, 150);
    });
  });
})();


