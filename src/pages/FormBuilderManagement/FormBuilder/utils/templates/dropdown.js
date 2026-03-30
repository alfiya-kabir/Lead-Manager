(function (root) {
    root.querySelectorAll('.dd-wrap, .lm-dd').forEach(function (c) {
        var t = c.querySelector('.dd-trigger, .lm-dd-trigger'),
            m = c.querySelector('.dd-menu, .lm-dd-menu'),
            s = c.querySelector('.dd-search, .lm-dd-search'),
            o = c.querySelectorAll('.dd-opt, .lm-dd-opt'),
            sl = c.querySelector('.dd-select, .lm-dd-select'),
            l = c.querySelector('.dd-label, .lm-dd-label'),
            nr = c.querySelector('.dd-nores, .lm-dd-nores'),
            isM = sl.hasAttribute('multiple');
        t.onclick = function (e) {
            e.stopPropagation();
            var open = !m.classList.contains('hidden');
            root.querySelectorAll('.dd-menu, .lm-dd-menu').forEach(function (el) { el.classList.add('hidden'); });
            if (!open) { m.classList.remove('hidden'); s.value = ''; o.forEach(function (opt) { opt.classList.remove('hidden'); }); s.focus(); }
        };
        s.onclick = function (e) { e.stopPropagation(); };
        s.oninput = function (e) {
            var v = e.target.value.toLowerCase(), any = false;
            o.forEach(function (opt) { var match = opt.textContent.toLowerCase().indexOf(v) > -1; opt.classList.toggle('hidden', !match); if (match) any = true; });
            nr.classList.toggle('hidden', any);
        };
        o.forEach(function (opt) {
            opt.onclick = function (e) {
                e.stopPropagation();
                var v = opt.getAttribute('data-value');
                if (isM) {
                    var option = Array.from(sl.options).find(function (so) { return so.value === v; });
                    option.selected = !option.selected;
                    opt.classList.toggle('selected', option.selected);
                    var selected = Array.from(sl.options).filter(function (so) { return so.selected; }).map(function (so) { return so.text; });
                    l.textContent = selected.length > 0 ? selected.join(', ') : 'Select...';
                    l.style.color = selected.length > 0 ? '#111827' : '#6b7280';
                } else {
                    sl.value = v; l.textContent = opt.textContent; l.style.color = '#111827'; m.classList.add('hidden');
                }
                sl.dispatchEvent(new Event('change'));
            };
        });
    });
    root.addEventListener('click', function () { root.querySelectorAll('.dd-menu, .lm-dd-menu').forEach(function (m) { m.classList.add('hidden'); }); });
})(typeof shadow !== 'undefined' ? shadow : document);
