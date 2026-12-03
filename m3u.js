// M3U / M3U8 playlist parser with header support
// Handles: #EXTINF attributes, #EXTGRP, #EXTVLCOPT http-user-agent / http-referrer,
// Kodi-style "url|User-Agent=..&Referer=..", and #EXTM3U url-tvg.
window.parseM3U = function parseM3U(text, plId) {
  const out = [];
  let meta = null, opts = {};
  let epg = '';
  const lines = String(text || '').replace(/^﻿/, '').split(/\r?\n/);
  for (let raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#EXTM3U')) {
      const m = line.match(/(?:url-tvg|x-tvg-url)="([^"]*)"/i);
      if (m) epg = m[1];
      continue;
    }
    if (line.startsWith('#EXTINF')) {
      const attrs = {};
      line.replace(/([\w-]+)="([^"]*)"/g, (_, k, v) => { attrs[k.toLowerCase()] = v; });
      // name = text after the last comma that is outside quotes
      const masked = line.replace(/"[^"]*"/g, m => '_'.repeat(m.length));
      const ci = masked.lastIndexOf(',');
      const name = (ci >= 0 ? line.slice(ci + 1) : '').trim();
      meta = {
        name: name || attrs['tvg-name'] || '',
        logo: attrs['tvg-logo'] || attrs['logo'] || '',
        group: (attrs['group-title'] || '').trim(),
        tvgId: attrs['tvg-id'] || '',
        ua: attrs['user-agent'] || attrs['http-user-agent'] || '',
        referer: attrs['http-referrer'] || attrs['referrer'] || attrs['http-referer'] || '',
      };
      continue;
    }
    if (line.startsWith('#EXTGRP:')) { if (meta && !meta.group) meta.group = line.slice(8).trim(); continue; }
    if (line.startsWith('#EXTVLCOPT:')) {
      const kv = line.slice(11); const eq = kv.indexOf('=');
      if (eq > 0) {
        const k = kv.slice(0, eq).trim().toLowerCase(), v = kv.slice(eq + 1).trim();
        if (k === 'http-user-agent') opts.ua = v;
        if (k === 'http-referrer' || k === 'http-referer') opts.referer = v;
      }
      continue;
    }
    if (line.startsWith('#')) continue;

    // a URL line
    let url = line, ua = '', referer = '';
    const pipe = url.indexOf('|');
    if (pipe > 0) {
      const extra = url.slice(pipe + 1); url = url.slice(0, pipe);
      for (const part of extra.split('&')) {
        const [k, ...rest] = part.split('='); const v = decodeURIComponent(rest.join('=') || '');
        if (/^user-agent$/i.test(k)) ua = v;
        if (/^referr?er$/i.test(k)) referer = v;
      }
    }
    const m = meta || { name: '', logo: '', group: '', tvgId: '', ua: '', referer: '' };
    out.push({
      id: plId + ':' + out.length,
      num: out.length + 1,
      pl: plId,
      name: m.name || decodeURIComponent(url.split('/').pop().split('?')[0] || url),
      logo: m.logo,
      group: m.group || 'Uncategorised',
      tvgId: m.tvgId,
      url,
      ua: ua || opts.ua || m.ua || '',
      referer: referer || opts.referer || m.referer || '',
    });
    meta = null; opts = {};
  }
  return { channels: out, epg };
};

window.toM3U = function toM3U(list) {
  const q = s => String(s || '').replace(/"/g, "'");
  let s = '#EXTM3U\n';
  for (const c of list) {
    s += `#EXTINF:-1 tvg-id="${q(c.tvgId)}" tvg-logo="${q(c.logo)}" group-title="${q(c.group)}",${c.name}\n`;
    if (c.ua) s += `#EXTVLCOPT:http-user-agent=${c.ua}\n`;
    if (c.referer) s += `#EXTVLCOPT:http-referrer=${c.referer}\n`;
    s += c.url + '\n';
  }
  return s;
};
