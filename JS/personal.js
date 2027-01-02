/* Renders the Personal page. */
(function () {
  'use strict';

  var SECTIONS = [
    { id: 'section-01', num: '01', label: 'Top', icon: 'fa-rocket' },
    { id: 'section-02', num: '02', label: 'Focus', icon: 'fa-cogs' },
    { id: 'section-03', num: '03', label: 'Hobbies', icon: 'fa-heart' },
    { id: 'section-04', num: '04', label: 'Languages', icon: 'fa-comments' },
    { id: 'section-05', num: '05', label: 'Activity', icon: 'fa-bolt' },
    { id: 'section-06', num: '06', label: 'Coding', icon: 'fa-terminal' },
    { id: 'section-07', num: '07', label: 'Books', icon: 'fa-graduation-cap' },
    { id: 'section-08', num: '08', label: 'Travel', icon: 'fa-star' },
    { id: 'section-09', num: '09', label: 'YouTube', icon: 'fa-youtube-play' },
    { id: 'section-10', num: '10', label: 'Blog', icon: 'fa-font' }
  ];
  var CHART_DAYS = 30;

  var esc = function (value) { return Components.escapeAttr(value); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var byId = function (id) { return document.getElementById(id); };
  // Building a formatter is slow and the heatmaps need over a thousand dates, so reuse them.
  var dateFormats = {};
  var formatDate = function (iso, options) {
    var key = JSON.stringify(options || null);
    if (!dateFormats[key]) {
      dateFormats[key] = new Intl.DateTimeFormat('en-GB',
        Object.assign({ timeZone: 'UTC' }, options || { day: 'numeric', month: 'short', year: 'numeric' }));
    }
    return dateFormats[key].format(new Date(iso + 'T00:00:00Z'));
  };

  function renderHeroStats() {
    var d = PERSONAL_DATA;
    var stats = [
      [d.countries.explored.length, 'Countries explored'],
      [d.hobbies.reduce(function (sum, g) { return sum + g.items.length; }, 0), 'Hobbies & passions'],
      [d.languages.length, 'Languages']
    ];
    byId('hero-stats').innerHTML = stats.map(function (s) {
      return '<div class="hero-stat"><span class="hero-stat-value">' + s[0] + '</span><span class="hero-stat-label">' + esc(s[1]) + '</span></div>';
    }).join('');
  }

  function renderFocus() {
    var f = PERSONAL_DATA.focus;
    byId('focus-container').innerHTML =
      '<div class="focus-card">' +
        '<div class="focus-intro">' +
          '<h3>' + esc(f.title) + '</h3>' +
          '<p>' + esc(f.summary) + '</p>' +
          '<div class="personal-links">' + f.links.map(function (link) {
            return '<a class="focus-link" href="' + link.href + '" target="_blank" rel="noopener"><i class="fa ' + link.icon + '" aria-hidden="true"></i> ' + esc(link.label) + '</a>';
          }).join('') + '</div>' +
        '</div>' +
        '<ol class="timeline">' + f.now.map(function (item) {
          return '<li class="' + (item.label === 'Done' ? 'is-done' : 'is-next') + '"><strong>' + esc(item.label) + '</strong><span>' + esc(item.text) + '</span></li>';
        }).join('') + '</ol>' +
      '</div>';
  }

  function bookCover(book) {
    return '<li class="book">' +
      '<div class="book-cover"><strong>' + esc(book.title) + '</strong>' +
        (book.tag ? '<em>' + esc(book.tag) + '</em>' : '') +
        '<small>' + esc(book.author) + '</small></div>' +
      (book.note ? '<p class="book-note">' + esc(book.note) + '</p>' : '') +
      '</li>';
  }

  function renderBooks() {
    var shelves = [['Business books', PERSONAL_DATA.books], ['Novels', PERSONAL_DATA.novels], ['On my list', PERSONAL_DATA.readingList, true]];
    byId('books-container').innerHTML = shelves.map(function (shelf) {
      return '<h3 class="group-label">' + shelf[0] + '</h3>' +
        '<ul class="book-grid' + (shelf[2] ? ' book-grid--list' : '') + '">' + shelf[1].map(bookCover).join('') + '</ul>';
    }).join('');
  }

  // Obviously artificial numbers, for previewing the layout on this machine only.
  function sampleSteps() {
    var days = [];
    var end = new Date();
    for (var i = CHART_DAYS - 1; i >= 0; i--) {
      var d = new Date(end.getTime() - i * 86400000);
      days.push({ date: d.toISOString().slice(0, 10), steps: 4000 + ((i * 7) % 11) * 800, distance: 3000 + ((i * 7) % 11) * 600, calories: 160 + ((i * 7) % 11) * 30 });
    }
    return { days: days, sample: true };
  }

  function axisMax(value) {
    var step = value > 20000 ? 10000 : value > 8000 ? 5000 : 2000;
    return Math.max(step, Math.ceil(value / step) * step);
  }

  var METRICS = [
    { key: 'steps', label: 'Steps', format: num, unit: ' steps', goal: true },
    { key: 'distance', label: 'Distance', format: function (m) { return (m / 1000).toFixed(1) + ' km'; }, unit: '' },
    { key: 'calories', label: 'Calories', format: function (c) { return num(c) + ' kcal'; }, unit: '' }
  ];

  // The last CHART_DAYS calendar days ending at the newest record; gaps stay empty.
  function calendarWindow(days) {
    var lookup = {};
    days.forEach(function (d) { lookup[d.date] = d; });
    var end = Date.parse(days[days.length - 1].date + 'T00:00:00Z');
    var out = [];
    for (var i = CHART_DAYS - 1; i >= 0; i--) {
      var date = new Date(end - i * 86400000).toISOString().slice(0, 10);
      out.push(lookup[date] || { date: date });
    }
    return out;
  }

  // Used only where the app's distance is missing, or too small to be real for the steps.
  var STRIDE_M = 0.807; // calibrated against Samsung Health: 9.79 km for about 12,137 steps
  var MIN_STRIDE_M = 0.3;

  function fillDistance(day) {
    if (!has(day, 'steps') || day.distance >= day.steps * MIN_STRIDE_M) return day;
    return Object.assign({}, day, { distance: Math.round(day.steps * STRIDE_M), estimated: true });
  }

  // Samsung Health does not have the gym sessions, so their calories are estimated:
  // each set takes about 45 s plus its rest, at about 6.5 kcal a minute (5 METs, average adult).
  var SET_MINUTES = 0.75;
  var DEFAULT_REST_MINUTES = 2;
  var GYM_KCAL_PER_MINUTE = 6.5;

  function sessionCalories(session) {
    var minutes = session.exercises.reduce(function (total, e) {
      var range = (e.rest || '').match(/\d+/g);
      var rest = range ? range.reduce(function (sum, n) { return sum + Number(n); }, 0) / range.length : DEFAULT_REST_MINUTES;
      return total + parseInt(e.sets, 10) * (SET_MINUTES + rest);
    }, 0);
    return Math.round(minutes * GYM_KCAL_PER_MINUTE / 10) * 10;
  }

  // Assumes every scheduled session happened.
  function addGymCalories(day) {
    var session = PERSONAL_DATA.gym[(new Date(day.date + 'T00:00:00Z').getUTCDay() + 6) % 7];
    var gym = sessionCalories(session);
    return gym ? Object.assign({}, day, { calories: (day.calories || 0) + gym, gym: gym, focus: session.focus }) : day;
  }

  function has(day, key) { return typeof day[key] === 'number'; }

  function average(days, key) {
    var known = days.filter(function (d) { return has(d, key); });
    return known.length ? known.reduce(function (sum, d) { return sum + d[key]; }, 0) / known.length : null;
  }

  function show(metric, value) {
    return value === null || value === undefined ? '&mdash;' : metric.format(value);
  }

  function metricChart(metric, windowDays) {
    var values = windowDays.map(function (d) { return d[metric.key] || 0; });
    var goal = metric.goal ? PERSONAL_DATA.stepGoal : 0;
    var peak = Math.max.apply(null, values.concat(goal));
    // Distance is stored in metres and labelled in kilometres.
    var max = metric.key === 'distance' ? Math.max(1, Math.ceil(peak / 2000)) * 2000
      : metric.key === 'calories' ? Math.max(1, Math.ceil(peak / 200)) * 200
      : axisMax(peak);

    return '<p class="chart-averages"><span>7-day average <strong>' + show(metric, average(windowDays.slice(-7), metric.key)) + '</strong></span>' +
        '<span>30-day average <strong>' + show(metric, average(windowDays, metric.key)) + '</strong></span></p>' +
      '<div class="step-plot">' +
        '<div class="step-grid" aria-hidden="true">' + [1, 0.5, 0].map(function (f) {
          var tick = max * f;
          var text = metric.key === 'distance' ? (tick / 1000) + ' km' : num(tick);
          return '<span style="bottom:' + f * 100 + '%"><em>' + text + '</em></span>';
        }).join('') + '</div>' +
        (goal ? '<div class="step-goal" style="bottom:' + (goal / max) * 100 + '%" aria-hidden="true"><em>Goal</em></div>' : '') +
        '<div class="step-bars">' + windowDays.map(function (d, i) {
          var label = formatDate(d.date) + ': ' + (has(d, metric.key) ? metric.format(d[metric.key]) + metric.unit : 'no record') +
            (metric.key === 'distance' && d.estimated ? ' (estimated)' : '') +
            (metric.key === 'calories' && d.gym ? ' (includes about ' + num(d.gym) + ' kcal gym estimate)' : '');
          return '<button type="button" class="step-bar" aria-label="' + label + '" data-label="' + label + '">' +
            '<span style="height:' + (values[i] / max) * 100 + '%"></span></button>';
        }).join('') + '</div>' +
        '<div class="step-tooltip" role="status" hidden></div>' +
      '</div>';
  }

  function renderSteps(data) {
    var root = byId('steps-container');
    var days = (data.days || []).map(fillDistance).map(data.sample ? function (d) { return d; } : addGymCalories).sort(function (a, b) { return a.date < b.date ? -1 : 1; });

    if (!days.length) {
      var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
      root.innerHTML = '<div class="personal-card steps-empty">' +
        '<div class="steps-ring" aria-hidden="true"><span>&mdash;</span><small>steps</small></div>' +
        '<div><h3 class="personal-card-title">No activity synced yet</h3>' +
        '<p>Daily steps, distance and calories from Samsung Health will show up here.</p>' +
        (local ? '<p><a href="?demo=1#section-05">Preview the chart with sample data</a> (only offered on localhost)</p>' : '') +
        '</div></div>';
      return;
    }

    var windowDays = calendarWindow(days);
    var latest = days[days.length - 1];
    var shortDate = { day: 'numeric', month: 'short' };
    var available = METRICS.filter(function (m) { return days.some(function (d) { return has(d, m.key); }); });

    root.innerHTML =
      (data.sample ? '<p class="sample-flag">Sample data for layout preview. These are not real numbers.</p>' : '') +
      '<div class="step-tiles">' + METRICS.map(function (m) {
        return '<div class="step-tile"><span class="step-tile-value">' + show(m, latest[m.key]) + '</span>' +
          '<span class="step-tile-label">' + m.label + (m.key === 'distance' && latest.estimated ? ' (estimated)' : '') +
          (m.key === 'calories' && latest.gym ? ' (with gym estimate)' : '') + ', ' + formatDate(latest.date, shortDate) + '</span></div>';
      }).join('') + '</div>' +
      (latest.gym ? '<p class="personal-meta">Gym, ' + esc(latest.focus) + ': about ' + num(latest.gym) + ' kcal (estimate), added to ' + num(latest.calories - latest.gym) + ' kcal from Samsung Health.</p>' : '') +
      '<figure class="personal-card step-chart">' +
        '<figcaption><span>Last ' + CHART_DAYS + ' days</span><span class="metric-switch">' + available.map(function (m, i) {
          return '<button type="button" data-metric="' + m.key + '" aria-pressed="' + (i === 0) + '">' + m.label + '</button>';
        }).join('') + '</span></figcaption>' +
        '<div class="metric-chart">' + metricChart(available[0], windowDays) + '</div>' +
        '<div class="step-axis"><span>' + formatDate(windowDays[0].date, shortDate) + '</span><span>' + formatDate(latest.date, shortDate) + '</span></div>' +
        '<details><summary>View as table</summary><table><thead><tr><th>Date</th>' +
          METRICS.map(function (m) { return '<th>' + m.label + '</th>'; }).join('') + '</tr></thead><tbody>' +
          windowDays.filter(function (d) { return has(d, 'steps'); }).reverse().map(function (d) {
            return '<tr><td>' + formatDate(d.date) + '</td>' + METRICS.map(function (m) { return '<td>' + ((m.key === 'distance' && d.estimated) || (m.key === 'calories' && d.gym) ? '~' : '') + show(m, d[m.key]) + '</td>'; }).join('') + '</tr>';
          }).join('') +
        '</tbody></table></details>' +
      '</figure>' +
      (days.some(function (d) { return d.estimated; }) ? '<p class="personal-meta">Estimated distance is worked out from steps, at ' + STRIDE_M + ' m a step.</p>' : '') +
      (days.some(function (d) { return d.gym; }) ? '<p class="personal-meta">Calories on gym days include an estimate for the scheduled session.</p>' : '') +
      (data.updated ? '<p class="personal-meta">Synced from Samsung Health on ' + formatDate(data.updated) + '</p>' : '');

    var chart = root.querySelector('.metric-chart');
    var hideTip = function () {
      var tip = chart.querySelector('.step-tooltip');
      if (tip) tip.hidden = true;
    };
    var showTip = function (event) {
      var bar = event.target.closest('.step-bar');
      if (!bar) return;
      var plot = chart.querySelector('.step-plot');
      var tip = chart.querySelector('.step-tooltip');
      tip.textContent = bar.dataset.label;
      tip.hidden = false;
      var left = bar.offsetLeft + bar.parentNode.offsetLeft + bar.offsetWidth / 2 - tip.offsetWidth / 2;
      tip.style.left = Math.max(0, Math.min(left, plot.clientWidth - tip.offsetWidth)) + 'px';
    };
    chart.addEventListener('pointerover', showTip);
    chart.addEventListener('focusin', showTip);
    chart.addEventListener('pointerleave', hideTip);
    chart.addEventListener('focusout', hideTip);

    root.querySelector('.metric-switch').addEventListener('click', function (event) {
      var button = event.target.closest('button');
      if (!button) return;
      Array.prototype.forEach.call(button.parentNode.children, function (other) {
        other.setAttribute('aria-pressed', String(other === button));
      });
      chart.innerHTML = metricChart(METRICS.filter(function (m) { return m.key === button.dataset.metric; })[0], windowDays);
    });
  }

  function renderHobbies() {
    byId('hobbies-container').innerHTML = PERSONAL_DATA.hobbies.map(function (group, index) {
      return '<h3 class="group-label">' + esc(group.title) + '</h3>' +
        '<ul class="hobby-grid' + (index === 0 ? ' hobby-grid--primary' : '') + '" style="--columns:' + group.items.length + '">' +
        group.items.map(function (item) {
          return '<li class="hobby"><i class="fa ' + item.icon + '" aria-hidden="true"></i><strong>' + esc(item.label) + '</strong></li>';
        }).join('') + '</ul>';
    }).join('');
  }

  function renderLanguages() {
    byId('languages-container').innerHTML = '<ul class="language-grid">' + PERSONAL_DATA.languages.map(function (l) {
      var learning = l.status === 'Learning';
      return '<li class="language' + (learning ? ' language--learning' : '') + '">' +
        '<span class="language-hello" lang="' + l.lang + '">' + esc(l.hello) + '</span>' +
        '<strong>' + esc(l.name) + '</strong>' +
        '<em>' + (learning ? 'Currently learning' : 'I speak it') + '</em></li>';
    }).join('') + '</ul>';
  }

  function renderTravel() {
    var c = PERSONAL_DATA.countries;
    var stop = function (country, next) {
      return '<li class="stop' + (next ? ' stop--next' : '') + '"><span class="stop-stamp" aria-hidden="true">' + country.flag + '</span>' +
        '<strong>' + esc(country.name) + '</strong><small>' + (next ? 'Next stop' : 'Explored') + '</small></li>';
    };
    byId('travel-container').innerHTML = '<div class="personal-card"><ol class="route" style="--stops:' + (c.explored.length + (c.next ? 1 : 0)) + '">' +
      c.explored.map(function (country) { return stop(country); }).join('') + (c.next ? stop(c.next, true) : '') + '</ol></div>';
  }

  function renderBlog() {
    byId('blog-container').innerHTML =
      '<a class="blog-banner" href="https://medium.com/@eqan" target="_blank" rel="noopener">' +
        '<i class="fa fa-font" aria-hidden="true"></i>' +
        '<span><strong>Read my blog</strong><small>medium.com/@eqan</small></span>' +
        '<i class="fa fa-arrow-right" aria-hidden="true"></i></a>';
  }

  // Opens on today's session.
  function renderGym() {
    var week = PERSONAL_DATA.gym;
    var today = (new Date().getDay() + 6) % 7;
    var root = byId('gym-container');

    function session(d) {
      if (!d.exercises.length) return '<p class="gym-rest">Rest day.</p>';
      return '<h3 class="personal-card-title">' + esc(d.focus) + '</h3>' +
        '<p class="personal-meta">About ' + num(sessionCalories(d)) + ' kcal (estimate)</p>' +
        '<table><thead><tr><th>Exercise</th><th>Weight</th><th>Sets × reps</th><th>Rest between sets</th></tr></thead><tbody>' +
        d.exercises.map(function (e) {
          return '<tr><td>' + esc(e.name) + '</td><td>' + esc(e.weight || '—') + '</td><td>' + esc(e.sets) + '</td><td>' + esc(e.rest || '—') + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    root.innerHTML = '<div class="personal-card gym-card">' +
      '<div class="metric-switch gym-days">' + week.map(function (d, i) {
        return '<button type="button" data-day="' + i + '" aria-pressed="' + (i === today) + '"' +
          (d.exercises.length ? '' : ' class="is-rest"') + '>' + d.day + '</button>';
      }).join('') + '</div>' +
      '<div class="gym-session" aria-live="polite">' + session(week[today]) + '</div></div>';

    root.addEventListener('click', function (event) {
      var button = event.target.closest('[data-day]');
      if (!button) return;
      Array.prototype.forEach.call(root.querySelectorAll('[data-day]'), function (b) { b.setAttribute('aria-pressed', b === button); });
      root.querySelector('.gym-session').innerHTML = session(week[button.dataset.day]);
    });
  }

  // Pins the newest upload; data/videos.json is refreshed daily by CI.
  function renderVideos(data) {
    var v = (data.videos || [])[0];
    var channel = 'https://www.youtube.com/@eqanio';
    byId('videos-container').innerHTML = v ?
      '<div class="video-feature">' +
        '<a class="video-thumb" href="https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + '" target="_blank" rel="noopener" aria-label="Watch ' + esc(v.title) + '">' +
          '<img srcset="' + [['mqdefault', 320], ['sddefault', 640], ['maxresdefault', 1280]].map(function (size) {
            return 'https://i.ytimg.com/vi_webp/' + encodeURIComponent(v.id) + '/' + size[0] + '.webp ' + size[1] + 'w';
          }).join(', ') + '" sizes="(max-width: 991px) 90vw, 520px" src="https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/mqdefault.jpg" alt="" loading="lazy" width="1280" height="720">' +
          '<i class="fa fa-youtube-play" aria-hidden="true"></i></a>' +
        '<div class="video-info"><span class="group-label">Latest upload</span>' +
          '<h3>' + esc(v.title) + '</h3><small>' + formatDate(v.published) + '</small>' +
          '<a class="hero-cta-secondary" href="' + channel + '" target="_blank" rel="noopener"><span>Visit the channel</span></a></div>' +
      '</div>' :
      '<a class="hero-cta-primary" href="' + channel + '" target="_blank" rel="noopener"><span>Visit the channel</span></a>';

    // Not every upload has the larger sizes: fall back to the one that always exists.
    var img = byId('videos-container').querySelector('img');
    if (img) {
      var fallback = function () {
        if (!img.hasAttribute('srcset')) return;
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
      };
      img.addEventListener('error', fallback);
      img.addEventListener('load', function () { if (img.naturalWidth <= 120) fallback(); });
    }
  }

  var HEAT_WEEKS = 53;
  var PLATFORMS = [
    { key: 'github', name: 'GitHub', icon: 'fa-github', url: 'https://github.com/eqan', unit: 'contribution',
      stats: function (d) { return [[d.total, 'Contributions, past year'], [Object.keys(d.days).length, 'Active days']]; } },
    { key: 'neetcode', name: 'NeetCode', icon: 'fa-code', url: 'https://neetcode.io/user/IonicBlaze749', unit: 'activity', units: 'activities',
      stats: function (d) { return [[d.solved, 'Problems solved'], [d.maxStreak, 'Longest streak (days)']]; },
      note: function (d) { return 'NeetCode All: ' + d.difficulty.easy + ' easy, ' + d.difficulty.medium + ' medium, ' + d.difficulty.hard + ' hard'; } },
    { key: 'leetcode', name: 'LeetCode', icon: 'fa-check-circle', url: 'https://leetcode.com/u/eqan/', unit: 'submission',
      stats: function (d) { return [[d.solved.all, 'Problems solved']]; },
      note: function (d) { return d.solved.easy + ' easy, ' + d.solved.medium + ' medium, ' + d.solved.hard + ' hard'; } }
  ];

  // Week columns, Sunday first, ending on the day the data was fetched.
  function heatDays(end) {
    var last = Date.parse(end + 'T00:00:00Z');
    var count = (HEAT_WEEKS - 1) * 7 + new Date(last).getUTCDay() + 1;
    var days = [];
    for (var i = count - 1; i >= 0; i--) days.push(new Date(last - i * 86400000).toISOString().slice(0, 10));
    return days;
  }

  function heatLevels(values) {
    var sorted = values.slice().sort(function (a, b) { return a - b; });
    var cut = [0.25, 0.5, 0.75].map(function (q) { return sorted[Math.floor(q * (sorted.length - 1))]; });
    return function (n) { return !n ? 0 : 1 + cut.filter(function (c) { return n > c; }).length; };
  }

  function platformCard(p, data, end) {
    var days = heatDays(end);
    var level = heatLevels(Object.keys(data.days).map(function (k) { return data.days[k]; }));
    var months = {};
    var cells = days.map(function (date) {
      var n = data.days[date] || 0;
      var month = date.slice(0, 7);
      months[month] = (months[month] || 0) + n;
      var label = formatDate(date) + ': ' + n + ' ' + (n === 1 ? p.unit : p.units || p.unit + 's');
      return '<span class="heat heat-' + level(n) + '" data-label="' + label + '"></span>';
    }).join('');

    return '<article class="personal-card code-card">' +
      '<header><h3 class="personal-card-title"><i class="fa ' + p.icon + '" aria-hidden="true"></i> ' + p.name + '</h3>' +
        '<a href="' + p.url + '" target="_blank" rel="noopener">View profile <i class="fa fa-external-link" aria-hidden="true"></i></a></header>' +
      '<div class="code-stats">' + p.stats(data).map(function (s) {
        return '<div><strong>' + num(s[0]) + '</strong><span>' + s[1] + '</span></div>';
      }).join('') + '</div>' +
      (p.note ? '<p class="personal-meta">' + p.note(data) + '</p>' : '') +
      '<div class="heat-scroll" role="img" aria-label="' + p.name + ' activity calendar for the past year"><div class="heatmap">' + cells + '</div></div>' +
      '<div class="heat-foot"><span>' + formatDate(days[0]) + ' to ' + formatDate(end) + '</span>' +
        '<span class="heat-key">Less <i class="heat heat-0"></i><i class="heat heat-1"></i><i class="heat heat-2"></i><i class="heat heat-3"></i><i class="heat heat-4"></i> More</span></div>' +
      '<details><summary>View by month</summary><table><thead><tr><th>Month</th><th>Count</th></tr></thead><tbody>' +
        Object.keys(months).reverse().map(function (m) {
          return '<tr><td>' + formatDate(m + '-01', { month: 'long', year: 'numeric' }) + '</td><td>' + num(months[m]) + '</td></tr>';
        }).join('') + '</tbody></table></details>' +
      '</article>';
  }

  function renderCoding(data) {
    var root = byId('coding-container');
    var cards = PLATFORMS.filter(function (p) { return data[p.key] && data.updated; })
      .map(function (p) { return platformCard(p, data[p.key], data.updated); });
    if (!cards.length) {
      root.innerHTML = '<p class="personal-card">Coding activity is not available right now.</p>';
      return;
    }
    root.innerHTML = cards.join('') + '<p class="personal-meta">Last changed ' + formatDate(data.updated) + '</p>' +
      '<div class="heat-tooltip" hidden></div>';

    var tip = root.querySelector('.heat-tooltip');
    root.addEventListener('pointerover', function (event) {
      var cell = event.target.closest('.heatmap .heat');
      tip.hidden = !cell;
      if (!cell) return;
      tip.textContent = cell.dataset.label;
      var box = cell.getBoundingClientRect();
      tip.style.left = Math.max(8, Math.min(box.left - tip.offsetWidth / 2, window.innerWidth - tip.offsetWidth - 8)) + 'px';
      tip.style.top = (box.top - tip.offsetHeight - 6) + 'px';
    });
    root.addEventListener('pointerleave', function () { tip.hidden = true; });
    window.addEventListener('scroll', function () { tip.hidden = true; }, { passive: true });

    // On narrow screens, start at the most recent weeks.
    Array.prototype.forEach.call(root.querySelectorAll('.heat-scroll'), function (el) { el.scrollLeft = el.scrollWidth; });
  }

  function loadJson(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (response) {
      if (!response.ok) throw new Error(url + ' ' + response.status);
      return response.json();
    });
  }

  // Registered after components.js, so this replaces the Work navigation it renders.
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelector('.sections-nav-container').innerHTML = Components.navigation(SECTIONS, PORTFOLIO_DATA.contacts);
    renderHeroStats();
    renderFocus();
    renderBooks();
    renderHobbies();
    renderGym();
    renderTravel();
    renderLanguages();
    renderBlog();

    var demo = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]demo=1/.test(location.search);
    (demo ? Promise.resolve(sampleSteps()) : loadJson('./data/steps.json'))
      .catch(function () { return { days: [] }; })
      .then(renderSteps);
    loadJson('./data/coding.json')
      .catch(function () { return {}; })
      .then(renderCoding);
    loadJson('./data/videos.json')
      .catch(function () { return { videos: [] }; })
      .then(renderVideos);
  });
})();
