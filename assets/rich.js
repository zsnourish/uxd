// Renders Notion rich text segments ({ text, href }) as safe HTML with links,
// and turns bare URLs in plain text into links too.
(function () {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeHref = (h) => (/^(https?:|mailto:)/i.test(h || '') ? h : null);
  const link = (href, text) =>
    '<a href="' + esc(href) + '"' + (/^mailto:/i.test(href) ? '' : ' target="_blank" rel="noopener"') + '>' + esc(text) + '</a>';
  const linkify = (text) =>
    esc(text).replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)'"]/g, (u) => {
      const raw = u.replace(/&amp;/g, '&');
      return link(raw, raw.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''));
    });
  window.renderRich = function (value) {
    if (!value) return '';
    if (typeof value === 'string') return linkify(value);
    // Bold is for picking out part of a line (a name). A line that is bold all
    // the way through in Notion reads as normal text, like its neighbours.
    const allBold = value.every((s) => s.bold || !s.text.trim());
    return value.map((s) => {
      const html = safeHref(s.href) ? link(s.href, s.text) : linkify(s.text);
      return s.bold && !allBold && s.text.trim() ? '<strong>' + html + '</strong>' : html;
    }).join('');
  };
  window.plainText = function (value) {
    if (!value) return '';
    return typeof value === 'string' ? value : value.map((s) => s.text).join('');
  };
  // Full-width "Show N older …" button that sits at the end of a list and
  // opens the older items beneath it. Pages listen for clicks on .more-toggle.
  window.moreToggle = function (count, open, one, many, adj) {
    const label = open
      ? 'Hide ' + adj + ' ' + many
      : 'Show ' + count + ' ' + adj + ' ' + (count === 1 ? one : many);
    return '<button type="button" class="more-toggle" aria-expanded="' + open + '" aria-controls="past">' +
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span>' + label + '</span></button>';
  };
  window.icon = function (name, cls) {
    return '<i class="ph ph-' + esc(name) + (cls ? ' ' + cls : '') + '" aria-hidden="true"></i>';
  };
})();
