'use strict';
(() => {
  const section = document.querySelector('#built-on');
  const get = (id) => section.querySelector('#' + id);
  const tabs = [...section.querySelectorAll('.metrics a')];
  const search = get('rank-search');
  const list = get('rankings');
  const number = (n) => n.toLocaleString('en-US');
  const limit = 10;
  let data, page = 0, all = false, local = true;
  const fields = {
    '#built-on': ['Built on My Work', 'Public repositories that credit me or use my work, ranked by GitHub stars.'],
    '#stars': ['Project stars', 'GitHub stars across the six repositories pinned on my profile.'],
    '#downloads': ['Total Downloads', 'Downloads of GitHub release assets across all my public repositories, including prereleases.'],
  };
  const mode = () => Object.hasOwn(fields, location.hash) ? location.hash : '#built-on';
  const text = (tag, value, cls) => {
    const el = document.createElement(tag);
    el.textContent = value;
    if (cls) el.className = cls;
    return el;
  };

  function render() {
    if (!data) return;
    const current = mode();
    const community = current === '#built-on';
    const downloads = current === '#downloads';
    const key = downloads ? 'downloads' : 'stars';
    const totals = data.downloads;
    const rows = [...(community ? data.community : downloads ? totals : data.projects)];
    rows.sort((a, b) => b[key] - a[key] || a.repo.localeCompare(b.repo, 'en'));
    for (const tab of tabs) {
      if (tab.hash === current) tab.setAttribute('aria-current', 'location');
      else tab.removeAttribute('aria-current');
      const total = tab.hash === '#built-on' ? data.community.length :
        (tab.hash === '#downloads' ? totals : data.projects).reduce((n, item) => n + item[tab.hash.slice(1)], 0);
      tab.querySelector('strong').textContent = number(total);
    }
    get('impact-title').textContent = fields[current][0];
    section.querySelector('.section-head a').href = 'https://github.com/mihawk-99/mihawk-99/blob/main/' +
      (community ? 'BUILT-ON.md' : 'metrics.json');
    const releases = totals.reduce((sum, row) => sum + row.releases, 0);
    get('rank-note').textContent = downloads
      ? 'Asset downloads from all ' + number(releases) + ' published releases and prereleases across ' +
        number(data.repositoryCount) + ' public repositories. Only projects with releases are listed.'
      : fields[current][1];
    search.hidden = !community;
    const query = community ? search.value.trim().toLowerCase() : '';
    const matches = rows.map((item, index) => ({item, rank: index + 1}))
      .filter(({item}) => item.repo.toLowerCase().includes(query));
    page = Math.min(page, Math.max(0, Math.ceil(matches.length / limit) - 1));
    const start = all ? 0 : page * limit;
    const end = all ? matches.length : Math.min(start + limit, matches.length);
    const fragment = document.createDocumentFragment();
    for (const {item, rank} of matches.slice(start, end)) {
      const row = document.createElement('li');
      const repo = community ? item.repo : 'mihawk-99/' + item.repo;
      const [owner, name] = repo.split('/');
      const url = 'https://github.com/' + repo;
      const link = text('a', '', 'repo-link');
      link.href = url;
      link.append(text('span', owner + ' / '), text('strong', name));
      const source = text('a', community ? 'Source' : downloads ? 'Releases' : 'Stargazers', 'text-link');
      source.href = community ? url + '/blob/' + item.evidence : url + (downloads ? '/releases' : '/stargazers');
      source.setAttribute('aria-label', source.textContent + ' for ' + repo);
      source.insertAdjacentHTML('beforeend', icon('ne'));
      const value = text('span', number(item[key]), 'rank-value');
      value.setAttribute('aria-label', number(item[key]) + ' ' + key);
      value.insertAdjacentHTML('afterbegin', icon(downloads ? 'down' : 'star'));
      row.append(text('span', String(rank).padStart(2,'0'), 'rank-order'), link,
                 text('span', downloads ? number(item.releases) + (item.releases === 1 ? ' release' : ' releases') : item.language || item.name || '', 'language'), source, value);
      fragment.append(row);
    }
    list.replaceChildren(fragment);
    get('range').textContent = (matches.length ? (start+1) + '–' + end + ' of ' + number(matches.length) :
      'No matching repositories') + (local ? ' · Saved snapshot' : '');
    get('pages').hidden = matches.length <= limit;
    get('expand').textContent = all ? 'Show fewer' : 'Show all';
    get('back').hidden = get('forward').hidden = all;
    get('back').disabled = page === 0;
    get('forward').disabled = end === matches.length;
  }
  function move(next) {
    page = next;
    render();
    section.scrollIntoView({block:'start', behavior:'instant'});
  }
  get('back').onclick = () => move(page-1);
  get('forward').onclick = () => move(page+1);
  get('expand').onclick = () => { all = !all; move(0); };
  search.oninput = () => { page = 0; render(); };
  window.addEventListener('hashchange', () => {
    if (!Object.hasOwn(fields, location.hash)) return;
    page = 0;
    all = false;
    search.value = '';
    render();
    section.scrollIntoView({block:'start',behavior:'instant'});
  });

  async function load(url, fallback) {
    const response = await fetch(url, {credentials:'omit', referrerPolicy:'no-referrer'});
    if (!response.ok) throw Error('Metrics unavailable');
    const result = await response.json();
    if (!result.community?.length || !result.projects?.length || !result.downloads?.length) throw Error('Empty metrics');
    if (fallback && data) return;
    local = fallback;
    data = result;
    render();
  }
  // Restore the requested section after the cards and web fonts settle.
  if (Object.hasOwn(fields, location.hash)) {
    window.addEventListener('load', () => {
      if (Object.hasOwn(fields, location.hash)) section.scrollIntoView({block:'start',behavior:'instant'});
    }, {once:true});
  }
  const live = 'https://raw.githubusercontent.com/mihawk-99/mihawk-99/main/metrics.json';
  Promise.any([load('metrics.json?v=2', true), load(live, false)]).catch(() => {
    get('range').textContent = 'Data unavailable. Open Sources for the GitHub list.';
  });
})();
