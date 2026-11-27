import { marriedList } from './marriedlist.js';

const list = document.getElementById('married-list');
const count = document.getElementById('married-total');
const totalLabel = document.getElementById('married-count').firstChild;
const search = document.getElementById('searchInput');

// Registry entries store the day before the month (YYYY-DD-MM).
const couples = marriedList.map(pair => {
  const [year, day, month] = pair.date.split('-');
  return {...pair, calendarDate: year + '-' + month + '-' + day, displayDate: day + '.' + month + '.' + year};
}).sort((a, b) => b.calendarDate.localeCompare(a.calendarDate));

function partner(username, photo) {
  const row = document.createElement('div');
  row.className = 'pair';
  const avatar = document.createElement('img');
  avatar.alt = '';
  avatar.loading = 'lazy';
  avatar.addEventListener('error', () => {
    const initial = document.createElement('span');
    initial.className = 'initial';
    initial.setAttribute('aria-hidden', 'true');
    initial.textContent = username[0].toUpperCase();
    avatar.replaceWith(initial);
  }, {once: true});
  avatar.src = photo;
  row.append(avatar, document.createTextNode(username));
  return row;
}

function showCouples() {
  const term = search.value.trim().toLowerCase();
  const matches = couples.filter(pair => [pair.username1, pair.username2].some(name => name.toLowerCase().includes(term)));
  totalLabel.textContent = term ? 'Знайдено пар · ' : 'Одружених пар · ';
  count.textContent = matches.length;
  list.replaceChildren();
  for (const pair of matches) {
    const card = document.createElement('article');
    card.className = 'married-card';
    const date = document.createElement('p');
    date.className = 'date';
    date.textContent = 'Дата одруження · ' + pair.displayDate;
    card.append(partner(pair.username1, pair.photo1), partner(pair.username2, pair.photo2), date);
    list.append(card);
  }
  if (!matches.length) list.textContent = 'Нічого не знайдено';
}
search.addEventListener('input', showCouples);
showCouples();

const rows = document.querySelectorAll('.toggle-row');
for (const row of rows) {
  row.addEventListener('click', () => {
    const open = !row.classList.contains('open');
    for (const other of rows) {
      const selected = other === row && open;
      other.classList.toggle('open', selected);
      other.querySelector('button').setAttribute('aria-expanded', String(selected));
      other.nextElementSibling.hidden = !selected;
    }
  });
}
