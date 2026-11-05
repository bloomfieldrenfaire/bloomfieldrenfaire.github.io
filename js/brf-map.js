(function () {
    var wrap  = document.querySelector('.brf-map-wrap');
    var card  = document.getElementById('card');
    var zones = document.querySelectorAll('.brf-zone');
    var nameEl = card.querySelector('h2');
    var timeEl = card.querySelector('.time');
    var infoEl = card.querySelector('.info');
    var moreEl = card.querySelector('.more');
    var current = null;
    var phone = window.matchMedia('(max-width: 600px)');

    /* the card replaces the browser tooltip, so drop the <title> elements */
    for (var i = 0; i < zones.length; i++) {
        var t = zones[i].querySelector('title');
        if (t) { zones[i].removeChild(t); }
        zones[i].setAttribute('aria-label', zones[i].getAttribute('data-name'));
    }

    function place() {
        if (!current) { return; }
        if (phone.matches) { card.style.left = ''; card.style.top = ''; return; }

        var z = current.getBoundingClientRect();
        var w = wrap.getBoundingClientRect();
        var cw = card.offsetWidth, ch = card.offsetHeight;

        var left = z.left - w.left + z.width / 2 - cw / 2;
        left = Math.max(0, Math.min(left, w.width - cw));

        var top = z.bottom - w.top + 8;                 /* try below the icon */
        if (top + ch > w.height) { top = z.top - w.top - ch - 8; }  /* else above */
        top = Math.max(0, top);

        card.style.left = left + 'px';
        card.style.top = top + 'px';
    }

    function open(zone) {
        if (current) { current.classList.remove('active'); }
        current = zone;
        zone.classList.add('active');

        nameEl.textContent = zone.getAttribute('data-name');
        timeEl.textContent = zone.getAttribute('data-time') || '';
        infoEl.textContent = zone.getAttribute('data-info') || '';
        moreEl.href = zone.getAttribute('href');
        moreEl.textContent = 'More about ' + zone.getAttribute('data-name');

        card.hidden = false;
        place();
        card.focus({ preventScroll: true });
    }

    function close(returnFocus) {
        if (!current) { return; }
        current.classList.remove('active');
        card.hidden = true;
        if (returnFocus) { current.focus(); }
        current = null;
    }

    for (var n = 0; n < zones.length; n++) {
        zones[n].addEventListener('click', function (e) {
            e.preventDefault();               /* without JS, the link just works */
            if (current === this) { close(false); } else { open(this); }
        });
    }

    card.querySelector('.close').addEventListener('click', function () { close(true); });

    /* tap or click anywhere else closes the card */
    document.addEventListener('click', function (e) {
        if (!current) { return; }
        if (card.contains(e.target) || current.contains(e.target)) { return; }
        for (var m = 0; m < zones.length; m++) {
        if (zones[m].contains(e.target)) { return; }   /* switching zones is handled above */
        }
        close(false);
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' || e.key === 'Esc') { close(true); }
    });

    window.addEventListener('resize', place);
})();