/* Share card for every Share button on mamoopublications.com.
   Buttons: class "mtr-share-btn" with data-share-url, data-share-text, and optional
   data-share-title, data-share-img and data-goodreads. */
(function () {
  var btns = document.querySelectorAll('.mtr-share-btn');
  if (!btns.length) return;

  var css = document.createElement('style');
  css.textContent =
    '.mtr-share-btn{cursor:pointer}' +
    '.mtrs{position:fixed;inset:0;z-index:1000;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(11,31,58,.6)}' +
    '.mtrs.is-open{display:flex}' +
    '.mtrs *{box-sizing:border-box}' +
    '.mtrs-panel{width:100%;max-width:420px;max-height:calc(100vh - 32px);overflow-y:auto;padding:20px;background:#fff;color:#0B1F3A;border-top:4px solid #C8102E;border-radius:8px;box-shadow:0 12px 40px rgba(0,0,0,.35);font-family:"Source Sans 3",ui-sans-serif,system-ui,sans-serif;text-align:left}' +
    '.mtrs-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 14px}' +
    '.mtrs-title{margin:0;font-family:"Fraunces",Georgia,serif;font-weight:600;font-size:1.35rem;line-height:1.2;color:#0B1F3A}' +
    '.mtrs-x{flex:none;width:44px;height:44px;margin:-8px -10px -8px 0;border:0;background:none;color:#3D4F66;font-size:1.7rem;line-height:1;cursor:pointer}' +
    '.mtrs-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '.mtrs-b{display:flex;align-items:center;justify-content:center;min-height:46px;padding:8px 10px;border:1px solid #C6D4E4;border-radius:4px;background:#F3F7FB;color:#0B1F3A;font:600 1rem/1.2 "Source Sans 3",ui-sans-serif,system-ui,sans-serif;text-decoration:none;cursor:pointer}' +
    '.mtrs-b:hover{border-color:#00467F;background:#E3ECF6}' +
    '.mtrs-b[hidden]{display:none}' +
    '.mtrs-copy{grid-column:1/-1;background:#00467F;border-color:#00467F;color:#fff}' +
    '.mtrs-copy:hover{background:#0B1F3A;border-color:#0B1F3A}' +
    '.mtrs-b:focus-visible,.mtrs-x:focus-visible{outline:3px solid #C8102E;outline-offset:2px}' +
    '.mtrs-note{margin:12px 0 0;font-size:.9rem;line-height:1.4;color:#3D4F66}' +
    '.mtrs-status{min-height:1.4em;margin:8px 0 0;font-size:.95rem;font-weight:600;line-height:1.4;color:#00467F;overflow-wrap:anywhere}';
  document.head.appendChild(css);

  var NETS = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['x', 'X'], ['threads', 'Threads'], ['tiktok', 'TikTok'], ['pinterest', 'Pinterest'], ['bluesky', 'Bluesky'], ['linkedin', 'LinkedIn'], ['goodreads', 'Goodreads']];
  var box = document.createElement('div');
  box.className = 'mtrs';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'mtrs-title');
  box.innerHTML =
    '<div class="mtrs-panel">' +
      '<div class="mtrs-head"><h2 class="mtrs-title" id="mtrs-title"></h2><button type="button" class="mtrs-x" aria-label="Close">&times;</button></div>' +
      '<div class="mtrs-grid">' +
        NETS.map(function (n) { return '<a class="mtrs-b" data-net="' + n[0] + '" target="_blank" rel="noopener">' + n[1] + '</a>'; }).join('') +
        '<button type="button" class="mtrs-b mtrs-copy">Copy link</button>' +
      '</div>' +
      '<p class="mtrs-note">Instagram and TikTok can\u2019t take a link from here, so those buttons copy it for you. Paste it into your post, story or bio.</p>' +
      '<p class="mtrs-status" role="status" aria-live="polite"></p>' +
    '</div>';
  document.body.appendChild(box);

  var title = box.querySelector('.mtrs-title'), status = box.querySelector('.mtrs-status'), from = null, url = '';
  function meta(p) { var m = document.querySelector('meta[property="' + p + '"]'); return m ? m.content : ''; }

  function copy(okText) {
    function ok() { status.textContent = okText; }
    function no() { status.textContent = 'Could not copy. The link is ' + url; }
    var ta = document.createElement('textarea'), back = document.activeElement, done = false;
    ta.value = url; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    box.appendChild(ta); ta.select();
    try { done = document.execCommand('copy'); } catch (e) {}
    ta.remove(); if (back) back.focus();
    if (done) return ok();
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, no); else no();
  }

  function open(btn) {
    from = btn;
    url = btn.getAttribute('data-share-url') || location.href.split('#')[0];
    var text = btn.getAttribute('data-share-text') || meta('og:title') || document.title;
    var img = btn.getAttribute('data-share-img') || meta('og:image');
    var u = encodeURIComponent(url), t = encodeURIComponent(text), good = btn.getAttribute('data-goodreads');
    var links = {
      facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + u,
      instagram: 'https://www.instagram.com/',
      x: 'https://x.com/intent/tweet?text=' + t + '&url=' + u,
      threads: 'https://www.threads.com/intent/post?text=' + t + '&url=' + u,
      tiktok: 'https://www.tiktok.com/upload',
      pinterest: 'https://www.pinterest.com/pin/create/button/?url=' + u + '&media=' + encodeURIComponent(img) + '&description=' + t,
      bluesky: 'https://bsky.app/intent/compose?text=' + t + '%20' + u,
      linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + u,
      goodreads: good
    };
    NETS.forEach(function (n) {
      var a = box.querySelector('[data-net="' + n[0] + '"]');
      a.hidden = !links[n[0]];
      if (links[n[0]]) a.href = links[n[0]]; else a.removeAttribute('href');
    });
    title.textContent = btn.getAttribute('data-share-title') || 'Share this book';
    status.textContent = '';
    box.classList.add('is-open');
    box.querySelector('.mtrs-x').focus();
  }
  function close() { box.classList.remove('is-open'); if (from) from.focus(); }

  btns.forEach(function (b) { b.setAttribute('aria-haspopup', 'dialog'); b.addEventListener('click', function () { open(b); }); });
  box.querySelector('.mtrs-x').addEventListener('click', close);
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  box.querySelector('.mtrs-copy').addEventListener('click', function () { copy('Link copied.'); });
  ['instagram', 'tiktok'].forEach(function (n) {
    box.querySelector('[data-net="' + n + '"]').addEventListener('click', function () { copy('Link copied. Paste it into your post.'); });
  });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('is-open')) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    var f = [].filter.call(box.querySelectorAll('a[href],button'), function (x) { return !x.hidden; });
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();
