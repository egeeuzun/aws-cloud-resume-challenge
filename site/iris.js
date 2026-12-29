/* Iris sayfası: CSV'yi yükler, tabloları ve Plotly grafiklerini çizer.
   Tablolar ve grafikler dil ya da tema değişince yeniden çizilir. */
(async function () {
  'use strict';

  const FEATURES = [
    ['sepal_length', 'iris.sl'], ['sepal_width', 'iris.sw'],
    ['petal_length', 'iris.pl'], ['petal_width', 'iris.pw']
  ];
  const SPECIES = [
    { id: 'setosa', color: '--cat-1', symbol: 'circle' },
    { id: 'versicolor', color: '--cat-2', symbol: 'diamond' },
    { id: 'virginica', color: '--cat-3', symbol: 'square' }
  ];
  const t = window.i18n.t;
  const label = Object.fromEntries(FEATURES);

  let data;
  try {
    const res = await fetch('/data/iris.csv');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const [head, ...lines] = (await res.text()).trim().split(/\r?\n/);
    const keys = head.split(',');
    data = lines.map(line => Object.fromEntries(line.split(',').map((v, i) =>
      [keys[i], keys[i] === 'species' ? v : Number(v)])));
  } catch (e) {
    console.error('Iris verisi yüklenemedi:', e);
    const summary = document.getElementById('summary');
    summary.setAttribute('data-i18n', 'iris.error');
    summary.textContent = t('iris.error');
    return;
  }

  function num(v, digits) {
    return v.toLocaleString(window.i18n.locale(), { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function table(headers, rows) {
    const th = headers.map(h => `<th scope="col">${h}</th>`).join('');
    const body = rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('');
    return `<table class="numbers"><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table>`;
  }

  function renderTables() {
    document.getElementById('summary').innerHTML = table(
      ['feature', 'n', 'mean', 'std', 'min', 'max'].map(k => t('iris.col.' + k)),
      FEATURES.map(([key, name]) => {
        const v = data.map(d => d[key]);
        const mean = v.reduce((a, b) => a + b, 0) / v.length;
        const std = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (v.length - 1));
        return [t(name), v.length, num(mean, 2), num(std, 2), num(Math.min(...v), 1), num(Math.max(...v), 1)];
      })
    );
    document.getElementById('preview').innerHTML = table(
      [t('iris.col.species'), ...FEATURES.map(([, name]) => t(name))],
      data.slice(0, 10).map(d => [d.species, ...FEATURES.map(([key]) => num(d[key], 1))])
    );
  }

  function renderCharts() {
    const css = getComputedStyle(document.documentElement);
    const c = name => css.getPropertyValue(name).trim();

    const axis = title => ({
      title: { text: title, standoff: 12 }, gridcolor: c('--line'), linecolor: c('--line-strong'),
      zeroline: false, automargin: true
    });
    const layout = (x, y, extra) => Object.assign({
      paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
      font: { family: 'Overpass, sans-serif', size: 14, color: c('--ink') },
      separators: window.i18n.lang() === 'tr' ? ',.' : '.,',
      margin: { l: 48, r: 8, t: 8, b: 48 },
      legend: { orientation: 'h', traceorder: 'normal', x: 0, y: 1.02, yanchor: 'bottom' },
      hoverlabel: { bgcolor: c('--surface'), bordercolor: c('--line-strong'), font: { color: c('--ink') } },
      xaxis: axis(x), yaxis: axis(y)
    }, extra);
    const config = { displayModeBar: false, responsive: true };

    const draw = (id, trace, lay) => Plotly.react(id, SPECIES.map(s =>
      Object.assign({ name: s.id }, trace(data.filter(d => d.species === s.id), s))), lay, config);

    const scatter = (id, x, y) => draw(id, (rows, s) => ({
      type: 'scatter', mode: 'markers', x: rows.map(d => d[x]), y: rows.map(d => d[y]),
      marker: { size: 9, symbol: s.symbol, color: c(s.color), line: { width: 1, color: c('--bg') } }
    }), layout(t(label[x]) + ' (cm)', t(label[y]) + ' (cm)'));

    const histogram = (id, x) => draw(id, (rows, s) => ({
      type: 'histogram', x: rows.map(d => d[x]), xbins: { start: 1.95, end: 8.15, size: 0.2 },
      marker: { color: c(s.color), line: { width: 1, color: c('--bg') } }
    }), layout(t(label[x]) + ' (cm)', t('iris.freq'), { barmode: 'stack' }));

    scatter('scatterPetal', 'petal_length', 'petal_width');
    scatter('scatterSepal', 'sepal_length', 'sepal_width');
    histogram('histSepLen', 'sepal_length');
    histogram('histSepWid', 'sepal_width');
  }

  renderTables();
  document.addEventListener('langchange', renderTables);

  if (!window.Plotly) {
    const note = document.getElementById('charts-note');
    note.setAttribute('data-i18n', 'iris.error.charts');
    note.textContent = t('iris.error.charts');
    document.querySelector('.charts').hidden = true;
    return;
  }
  renderCharts();
  document.addEventListener('langchange', renderCharts);
  document.addEventListener('themechange', renderCharts);
})();
