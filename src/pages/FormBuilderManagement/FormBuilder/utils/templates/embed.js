(function () {
    var DATA = {
        title: '${escapedTitle}',
        description: '${escapedDescription}',
        successMessage: '${escapedSuccessMessage}',
        fieldsHTML: '${fieldsHTML}',
        css: '${shadowStyles}'
    };

    function renderForm(container, formId, width, styles) {
        if (!container) return;
        var shadow = container.shadowRoot || container.attachShadow({ mode: 'open' });

        shadow.innerHTML = '<style>' + DATA.css + '</style>' +
            '<div class="lm-container">' +
            '<div class="lm-header"><h1>' + DATA.title + '</h1><p>' + DATA.description + '</p></div>' +
            '<form id="lm-form"><div class="lm-row">' + DATA.fieldsHTML + '</div><button type="submit" class="lm-submit">Submit</button></form>' +
            '<div id="lm-success" class="lm-success">' +
            '<div class="lm-success-icon">✅</div>' +
            '<h3>Message Sent!</h3>' +
            '<p>' + DATA.successMessage + '</p>' +
            '<div id="lm-preview" class="lm-preview"></div>' +
            '<button type="button" id="lm-reset" class="lm-btn">Send another message</button>' +
            '</div>' +
            '</div>';

        var form = shadow.getElementById('lm-form');
        var success = shadow.getElementById('lm-success');
        var preview = shadow.getElementById('lm-preview');
        var reset = shadow.getElementById('lm-reset');

        var canvas = shadow.getElementById('lm-canvas');
        var aEl = shadow.getElementById('lm-a');
        var ref = shadow.getElementById('lm-ref');
        var cText = '';

        function gen() {
            var ctx = canvas.getContext('2d');
            var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
            cText = '';
            for (var i = 0; i < 6; i++) cText += chars.charAt(Math.floor(Math.random() * chars.length));
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (var i = 0; i < 20; i++) {
                ctx.strokeStyle = 'rgba(0,0,0,0.1)';
                ctx.beginPath();
                ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
                ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
                ctx.stroke();
            }
            ctx.font = 'bold 24px sans-serif';
            ctx.textBaseline = 'middle';
            for (var i = 0; i < cText.length; i++) {
                var x = 20 + i * 20, y = 25 + (Math.random() * 10 - 5), a = (Math.random() * 0.4 - 0.2);
                ctx.save(); ctx.translate(x, y); ctx.rotate(a);
                ctx.fillStyle = '#374151'; ctx.fillText(cText[i], 0, 0); ctx.restore();
            }
            var err = shadow.getElementById('lm-err');
            if (err) err.classList.add('hidden');
        }

        if (canvas) {
            gen();
            var hRef = function () {
                gen();
                var err = shadow.getElementById('lm-err');
                if (err) err.classList.add('hidden');
            };
            canvas.onclick = hRef;
            ref.onclick = hRef;
        }

        form.onsubmit = function (e) {
            e.preventDefault();

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            if (canvas) {
                var errEl = shadow.getElementById('lm-err');
                if (aEl.value.trim() !== cText) {
                    errEl.classList.remove('hidden');
                    gen(); aEl.value = ''; return;
                } else {
                    errEl.classList.add('hidden');
                }
            }

            var data = {};
            new FormData(form).forEach(function (v, k) {
                // Exclude captcha_answer and Terms & Conditions from payload
                if (k !== 'captcha_answer' && k !== 'I agree to the Terms and Conditions') {
                    if (data.hasOwnProperty(k)) {
                        data[k] = data[k] + ', ' + v;
                    } else {
                        data[k] = v;
                    }
                }
            });
            form.classList.add('hidden');

            // Show loading state
            if (preview) {
                preview.style.display = 'block';
                preview.innerHTML = '<div class="lm-loading">Submitting...</div>';
            }

            // Submit to API if tenantId and formUuid are provided
            var apiTenantId = '${apiTenantId}';
            var apiFormUuid = '${apiFormUuid}';
            var baseUrl = '${baseUrl}';

            if (apiTenantId && apiFormUuid && baseUrl) {
                fetch(baseUrl + '/api/v1/form/external/lead-submission/' + apiTenantId + '/' + apiFormUuid, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                })
                    .then(function (response) {
                        if (!response.ok) throw new Error('Submission failed');
                        return response.json();
                    })
                    .then(function (result) {
                        success.style.display = 'block';
                        if (preview) preview.innerHTML = '';
                        container.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    })
                    .catch(function (error) {
                        success.style.display = 'block';
                        if (preview) {
                            preview.innerHTML = '<div class="lm-error">Submission failed. Please try again.</div>';
                        }
                        container.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    });
            } else {
                // Fallback: show JSON output if no tenantId/formUuid
                success.style.display = 'block';
                if (preview) {
                    preview.style.display = 'block';
                    preview.textContent = JSON.stringify(data, null, 2);
                }
                container.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        };

        reset.onclick = function () {
            form.reset();
            success.style.display = 'none';
            form.classList.remove('hidden');
        };
        // Initialize searchable dropdown in shadow DOM
        (function (root) {
            root.querySelectorAll('.lm-dd').forEach(function (c) {
                var t = c.querySelector('.lm-dd-trigger'), m = c.querySelector('.lm-dd-menu'), s = c.querySelector('.lm-dd-search'),
                    o = c.querySelectorAll('.lm-dd-opt'), sl = c.querySelector('.lm-dd-select'), l = c.querySelector('.lm-dd-label'),
                    nr = c.querySelector('.lm-dd-nores'), isM = sl.hasAttribute('multiple');
                t.onclick = function (e) { e.stopPropagation(); var open = !m.classList.contains('hidden'); root.querySelectorAll('.lm-dd-menu').forEach(function (el) { el.classList.add('hidden'); }); if (!open) { m.classList.remove('hidden'); s.value = ''; o.forEach(function (opt) { opt.classList.remove('hidden'); }); s.focus(); } };
                s.onclick = function (e) { e.stopPropagation(); };
                s.oninput = function (e) { var v = e.target.value.toLowerCase(), any = false; o.forEach(function (opt) { var match = opt.textContent.toLowerCase().indexOf(v) > -1; opt.classList.toggle('hidden', !match); if (match) any = true; }); nr.classList.toggle('hidden', any); };
                o.forEach(function (opt) { opt.onclick = function (e) { e.stopPropagation(); var v = opt.getAttribute('data-value'); if (isM) { var option = Array.from(sl.options).find(function (so) { return so.value === v; }); option.selected = !option.selected; opt.classList.toggle('selected', option.selected); var selected = Array.from(sl.options).filter(function (so) { return so.selected; }).map(function (so) { return so.text; }); l.textContent = selected.length > 0 ? selected.join(', ') : 'Select...'; l.style.color = selected.length > 0 ? '#111827' : '#6b7280'; } else { sl.value = v; l.textContent = opt.textContent; l.style.color = '#111827'; m.classList.add('hidden'); } sl.dispatchEvent(new Event('change')); }; });
            });
            root.addEventListener('click', function () { root.querySelectorAll('.lm-dd-menu').forEach(function (m) { m.classList.add('hidden'); }); });
        })(shadow);
        // Load Flatpickr and init date inputs in shadow DOM
        if (shadow.querySelectorAll('.lm-flatpickr').length) {
            var fpCss = document.createElement('link'); fpCss.rel = 'stylesheet'; fpCss.href = 'https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css'; document.head.appendChild(fpCss);
            var fpCustom = document.createElement('style'); fpCustom.textContent = '${flatpickrCustomCSS}'; document.head.appendChild(fpCustom);
            var fpJs = document.createElement('script'); fpJs.src = 'https://cdn.jsdelivr.net/npm/flatpickr'; fpJs.onload = function () {
                shadow.querySelectorAll('.lm-flatpickr').forEach(function (el) { flatpickr(el, { dateFormat: 'Y-m-d', allowInput: true, monthSelectorType: 'static', disableMobile: true }); });
            }; document.head.appendChild(fpJs);
        }
    }

    function init() {
        var script = document.currentScript || (function () {
            var scripts = document.getElementsByTagName('script');
            for (var i = scripts.length - 1; i >= 0; i--) {
                if (scripts[i].getAttribute('data-form-id')) return scripts[i];
            }
            return scripts[scripts.length - 1];
        })();

        var formId = script.getAttribute('data-form-id');
        var mode = script.getAttribute('data-mode') || 'inline';
        var width = script.getAttribute('data-width') || '100%';
        var trigger = script.getAttribute('data-trigger') || 'On Page Load';
        var buttonText = script.getAttribute('data-button-text') || 'Open Form';
        var styles = {
            buttonBgColor: '${styles.buttonBgColor}',
            backgroundColor: '${styles.backgroundColor}',
            textColor: '${styles.textPrimaryColor}'
        };

        if (mode === 'popup' || mode === 'slide-in') {
            renderOverlay(formId, mode, trigger, buttonText, styles);
        } else {
            mountInline(formId, width, styles);
        }
    }

    function mountInline(formId, width, styles) {
        var targetId = 'leadmanager-form-' + formId;
        var attempt = function () {
            var target = document.getElementById(targetId);
            if (target) {
                if (width !== 'Custom') target.style.width = width;
                renderForm(target, formId, width, styles);
                return true;
            }
            return false;
        };
        if (!attempt()) {
            var obs = new MutationObserver(function () { if (attempt()) obs.disconnect(); });
            obs.observe(document.body, { childList: true, subtree: true });
        }
    }

    function renderOverlay(formId, mode, trigger, buttonText, styles) {
        var overlayId = 'lm-ov-' + formId;
        if (document.getElementById(overlayId)) return;

        var overlay = document.createElement('div');
        overlay.id = overlayId;
        var isSlide = mode === 'slide-in';

        Object.assign(overlay.style, {
            position: 'fixed', zIndex: '99999', inset: '0', display: 'none', background: isSlide ? 'transparent' : 'rgba(0,0,0,0.5)',
            opacity: '0', transition: 'opacity 0.3s', pointerEvents: 'none'
        });

        var wrapper = document.createElement('div');
        Object.assign(wrapper.style, {
            position: 'absolute', background: styles.backgroundColor, color: styles.textColor, borderRadius: '12px', boxShadow: '0 20px 25px rgba(0,0,0,0.1)',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)', pointerEvents: 'auto', overflow: 'hidden',
            display: 'flex', flexDirection: 'column'
        });

        if (isSlide) {
            Object.assign(wrapper.style, {
                top: '50%', bottom: 'auto', right: '20px', width: '90%', maxWidth: '450px',
                height: 'auto', maxHeight: '90vh', borderRadius: '12px',
                transform: 'translateY(-50%) translateX(110%)'
            });
        } else {
            Object.assign(wrapper.style, {
                top: '50%', bottom: 'auto', left: '50%',
                transform: 'translate(-50%, -45%) scale(0.95)', width: '90%', maxWidth: '600px'
            });
        }

        var close = document.createElement('button');
        close.innerHTML = '&times;';
        Object.assign(close.style, { position: 'absolute', top: '10px', right: '15px', fontSize: '30px', border: 'none', background: 'none', cursor: 'pointer', zIndex: '10', color: styles.textColor });

        var hide = function () {
            overlay.style.opacity = '0';
            if (isSlide) wrapper.style.transform = 'translateY(-50%) translateX(110%)';
            else wrapper.style.transform = 'translate(-50%, -45%) scale(0.95)';
            setTimeout(function () { overlay.style.display = 'none'; }, 400);
        };

        close.onclick = hide;

        var content = document.createElement('div');
        Object.assign(content.style, { overflowY: 'auto', flex: '1', padding: '0' });

        wrapper.appendChild(close);
        wrapper.appendChild(content);
        overlay.appendChild(wrapper);
        document.body.appendChild(overlay);

        var hasShown = false;
        var show = function () {
            if (hasShown && trigger !== 'On Button Click') return;
            hasShown = true;
            overlay.style.display = 'block';
            overlay.offsetHeight;
            overlay.style.opacity = '1';
            overlay.style.pointerEvents = 'auto';
            if (isSlide) wrapper.style.transform = 'translateY(-50%) translateX(0)';
            else wrapper.style.transform = 'translate(-50%, -50%) scale(1)';
            renderForm(content, formId, '100%', styles);
        };

        if (trigger === 'On Page Load') {
            if (document.readyState === 'complete') setTimeout(show, 100);
            else window.addEventListener('load', function () { setTimeout(show, 100); });
        } else if (trigger === 'On Button Click') {
            var btn = document.createElement('button');
            btn.innerText = buttonText;
            Object.assign(btn.style, { background: styles.buttonBgColor, color: 'white', padding: '12px 24px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '500' });
            btn.onclick = show;

            var targetId = 'leadmanager-form-' + formId;
            var attemptMount = function () {
                var t = document.getElementById(targetId);
                if (t) { t.innerHTML = ''; t.appendChild(btn); return true; }
                return false;
            };
            if (!attemptMount()) {
                var obs = new MutationObserver(function () { if (attemptMount()) obs.disconnect(); });
                obs.observe(document.body, { childList: true, subtree: true });
            }
        } else if (trigger === 'After Delay (5s)') {
            setTimeout(show, 5000);
        } else if (trigger === 'On Scroll (50%)') {
            var onScroll = function () {
                var h = document.documentElement, b = document.body, st = 'scrollTop', sh = 'scrollHeight';
                var percent = (h[st] || b[st]) / ((h[sh] || b[sh]) - h.clientHeight) * 100;
                if (percent >= 50) { show(); window.removeEventListener('scroll', onScroll); }
            };
            window.addEventListener('scroll', onScroll);
        }
    }

    if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', init);
    else init();
})();
