
(function () {
  var planes = [];
  var pointerX = 0;
  var pointerY = 0;
  var hasPointer = false;

  function collectPlanes() {
    planes = Array.prototype.slice.call(document.querySelectorAll('.plane'))
      .map(function (el) {
        var depth = parseFloat(el.getAttribute('data-depth') || '0.5');
        return { el: el, depth: depth };
      });
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function update() {
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

    for (var i = 0; i < planes.length; i++) {
      var p = planes[i];
      var y = Math.round(scrollY * p.depth * -0.50);
      var tiltX = hasPointer ? (pointerX * (1 - p.depth)) : 0;
      var tiltY = hasPointer ? (pointerY * (1 - p.depth)) : 0;
      p.el.style.transform = 'translate3d(' + tiltX.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
    }

    requestAnimationFrame(update);
  }

  function throttle(fn, wait) {
    var last = 0;
    return function (arg) {
      var now = Date.now();
      if (now - last >= wait) {
        last = now;
        fn(arg);
      }
    };
  }

  function setupPointerTilt() {
    var onMove = throttle(function (ev) {
      var vw = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);
      var vh = Math.max(document.documentElement.clientHeight, window.innerHeight || 0);
      var nx = (ev.clientX / vw) * 2 - 1;
      var ny = (ev.clientY / vh) * 2 - 1;

      pointerX = clamp(nx * 12, -12, 12);
      pointerY = clamp(ny * 8, -8, 8);
      hasPointer = true;
    }, 16);

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerleave', function () { hasPointer = false; });
  }

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  onReady(function () {
    collectPlanes();
    setupPointerTilt();
    requestAnimationFrame(update);
  });
})();


