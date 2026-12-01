/* Controle de Leilões — comportamento das telas (sem dependências). */
(function () {
    'use strict';

    // ---------- contagem regressiva ----------
    // <strong data-countdown="2026-12-03T13:12:00">…</strong>
    // O texto renderizado pelo servidor fica como fallback sem JavaScript.
    function parseLocal(iso) {
        // LocalDateTime do Java pode vir com microssegundos; o Date só entende até milissegundos.
        return new Date(String(iso).replace(/(\.\d{3})\d+$/, '$1'));
    }

    function formatRemaining(ms) {
        if (ms <= 0) return 'Encerrado';
        var min = Math.floor(ms / 60000);
        var d = Math.floor(min / 1440);
        var h = Math.floor((min % 1440) / 60);
        var m = min % 60;
        if (d > 0) return d + 'd ' + h + 'h ' + m + 'min';
        if (h > 0) return h + 'h ' + m + 'min';
        return Math.max(m, 1) + 'min';
    }

    function tickCountdowns() {
        var now = Date.now();
        document.querySelectorAll('[data-countdown]').forEach(function (el) {
            var end = parseLocal(el.getAttribute('data-countdown'));
            if (!isNaN(end)) el.textContent = formatRemaining(end.getTime() - now);
        });
    }

    // ---------- campo de valor em reais ----------
    // <input data-money-for="valor"> espelha o número em <input type="hidden" id="valor">.
    var brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

    function parseMoney(text) {
        var val = String(text).replace(/[R$\s]/g, '').trim();
        if (!val) return null;
        if (val.indexOf(',') >= 0) val = val.replace(/\./g, '').replace(',', '.');
        var num = parseFloat(val);
        return isNaN(num) || num < 0 ? null : num;
    }

    function bindMoney(display) {
        var hidden = document.getElementById(display.getAttribute('data-money-for'));
        if (!hidden) return;
        function sync() {
            var num = parseMoney(display.value);
            hidden.value = num === null ? '' : num.toFixed(2);
            return num;
        }
        if (hidden.value) display.value = brl.format(parseFloat(hidden.value));
        display.addEventListener('focus', function () {
            if (hidden.value) display.value = hidden.value.replace('.', ',');
        });
        display.addEventListener('blur', function () {
            var num = sync();
            display.value = num === null ? '' : brl.format(num);
        });
        var form = display.closest('form');
        if (form) form.addEventListener('submit', sync);
    }

    // ---------- filtros da lista de leilões ----------
    function normalize(text) {
        return String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    }

    function bindFilters(scope) {
        var cards = Array.prototype.slice.call(scope.querySelectorAll('[data-card]'));
        var checks = Array.prototype.slice.call(scope.querySelectorAll('[data-filter]'));
        var count = scope.querySelector('[data-count]');
        var empty = scope.querySelector('[data-empty-filter]');
        var raw = new URLSearchParams(window.location.search).get('q') || '';
        var query = normalize(raw.trim());
        var search = document.getElementById('busca');
        if (search && raw) search.value = raw;

        function apply() {
            var wanted = {};
            checks.forEach(function (c) {
                var key = c.getAttribute('data-filter');
                wanted[key] = wanted[key] || [];
                if (c.checked) wanted[key].push(c.value);
            });
            var visible = 0;
            cards.forEach(function (card) {
                var ok = Object.keys(wanted).every(function (key) {
                    return wanted[key].indexOf(card.getAttribute('data-' + key)) >= 0;
                });
                if (ok && query) ok = normalize(card.getAttribute('data-texto')).indexOf(query) >= 0;
                card.hidden = !ok;
                if (ok) visible++;
            });
            if (count) count.textContent = visible === 1 ? '1 encontrado' : visible + ' encontrados';
            if (empty) empty.hidden = visible > 0 || cards.length === 0;
        }

        checks.forEach(function (c) { c.addEventListener('change', apply); });
        apply();
    }

    document.addEventListener('DOMContentLoaded', function () {
        tickCountdowns();
        if (document.querySelector('[data-countdown]')) setInterval(tickCountdowns, 30000);
        document.querySelectorAll('[data-money-for]').forEach(bindMoney);
        document.querySelectorAll('[data-filter-scope]').forEach(bindFilters);
    });
})();
