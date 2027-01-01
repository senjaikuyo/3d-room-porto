// Penolong kecil untuk membuat elemen.
export const el = (t, p = {}, ...a) => { const e = Object.assign(document.createElement(t), p); e.append(...a); return e; };
export const tautan = (label, url) => el('a', { className: 'buka', href: url, target: '_blank', rel: 'noopener', textContent: label });
