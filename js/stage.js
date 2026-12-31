/* A picture whose parts keep their identity (parts that leave fade first, new ones arrive once the rest has moved): when something changes, the same part moves or recolors instead of being redrawn.
   Each part is [key, tag, attributes, styles, text]. Attributes jump; styles glide (see .stage in site.css). */
window.STAGE = cls => {
  const NS = 'http://www.w3.org/2000/svg', el = document.createElement('div'), svg = document.createElementNS(NS, 'svg'), parts = new Map(); el.className = 'stage ' + cls; el.append(svg); svg.setAttribute('aria-hidden', 'true');
  /* fine straight lines, the same as the bars */
  const lines = (id, c) => `<pattern id="${cls}-${id}" width="5" height="60" patternUnits="userSpaceOnUse"><path d="M2.5 0V60" fill="none" stroke="${c}" stroke-width="1.9"/></pattern>`;
  const defs = document.createElementNS(NS, 'defs'); defs.innerHTML = lines('gold', '#b98f42') + lines('grey', '#b7b0a2'); svg.append(defs);
  const px = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
  return { el, px,
    /* put the picture back where the page left room for it, with its last look, so the next change can glide */
    mount(slot) { if (slot !== el) slot.replaceWith(el); el.offsetWidth; return [el.clientWidth, el.clientHeight]; },
    draw(W, H, list, label, jump) {
      const r = px(), resized = svg.dataset.w !== W + 'x' + H; svg.dataset.w = W + 'x' + H; el.classList.toggle('still', resized || !!jump); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.width = W / r + 'rem'; svg.style.height = H / r + 'rem'; el.style.setProperty('--h', H / r + 'rem'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', label);
      const seen = new Set(), fresh = [];
      for (const [k, tag, a = {}, s = {}, text] of list) { seen.add(k); let e = parts.get(k); const isNew = !e || e.going; if (!e) { e = document.createElementNS(NS, tag); parts.set(k, e); }
        e.going = 0; const io = e.classList.contains('in') ? ' in' : e.classList.contains('out') ? ' out' : ''; for (const n in a) e.setAttribute(n, n === 'class' ? a[n] + io : a[n]); if (text != null && e.textContent !== text) e.textContent = text; svg.append(e);
        if (isNew) { for (const n in s) e.style.setProperty(n, s[n]); e.style.opacity = 0; e.classList.remove('out'); e.classList.add('in'); fresh.push([e, s.opacity ?? 1]); } else { e.classList.remove('in'); e.want = s; } }
      svg.getBoundingClientRect();
      for (const [k, , , s = {}] of list) { const e = parts.get(k); if (e.want) { for (const n in e.want) e.style.setProperty(n, e.want[n]); if (e.want.opacity == null) e.style.opacity = 1; e.want = null; } }
      fresh.forEach(([e, o]) => e.style.opacity = o);
      for (const [k, e] of parts) if (!seen.has(k) && !e.going) { e.going = 1; e.classList.remove('in'); e.classList.add('out'); e.style.opacity = 0; setTimeout(() => { if (e.going) { e.remove(); parts.delete(k); } }, 700); }
    } };
};
