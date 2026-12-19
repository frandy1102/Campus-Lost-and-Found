// 统一的 24 × 24 线形图标
const paths = {
  search:'M20.5 20.5 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z',
  down:'m6 9 6 6 6-6', left:'m14 6-6 6 6 6', right:'m9 6 6 6-6 6',
  back:'M20 12H4m7-7-7 7 7 7', plus:'M12 4v16M4 12h16', close:'M6 6l12 12m0-12L6 18',
  grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  list:'M4 5h.5M4 12h.5M4 19h.5M9 5h12M9 12h12M9 19h12',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  status:'M21 12a9 9 0 1 1-9-9m4 1 .1.1M20 8l.1.1M8 12l3 3 9-11',
  reset:'M4 4v6h6M4 10a8.5 8.5 0 1 1 .6 6',
  box:'m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M8 4l9 5v4',
  layers:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  check:'m5 12 4 4L19 6', badge:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-13 0 3 3 5-6',
  sparkle:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6m-3 12v4m-2-2h4',
  edit:'M14 5l5 5M4 20l5-1L21 7q1-1-4-5L4 15ZM12 21h9',
  bin:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  claim:'M5 4h14v17H5ZM9 2h6v4H9zM9 11h6m-6 5h3',
  user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
  lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
};
function icon(key) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(i => i.outerHTML = icon(i.dataset.icon));
