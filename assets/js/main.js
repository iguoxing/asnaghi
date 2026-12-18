/* Asnaghi 阿斯那 · 官网交互脚本 */
(function () {
  'use strict';
  var BASE = (function () { var s = document.currentScript; return (s && s.dataset.base) || ''; })();
  var IS_EN = document.documentElement.lang === 'en';

  /* ---------- header ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 40);
    };
    if (header.classList.contains('solid')) onScroll = function () {};
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- mobile menu ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () { nav.classList.toggle('open'); });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); });
    });
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq-item h4').forEach(function (h) {
    h.addEventListener('click', function () { h.parentElement.classList.toggle('open'); });
  });

  /* ---------- products page ---------- */
  var grid = document.getElementById('productGrid');
  if (grid) {
    var all = [];
    var filtered = [];
    var lightbox = document.getElementById('lightbox');
    var lbImg = document.getElementById('lbImg');
    var lbTitle = document.getElementById('lbTitle');
    var lbEn = document.getElementById('lbEn');
    var lbCat = document.getElementById('lbCat');
    var lbLink = document.getElementById('lbLink');
    var current = 0;

    var esc = function (s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    };

    function render(list) {
      filtered = list;
      grid.innerHTML = list.map(function (p) {
        return '<article class="product-card reveal" data-id="' + p.id + '">' +
          '<div class="product-photo"><img loading="lazy" src="' + BASE + 'assets/products/' + esc(p.img) + '" alt="' + esc(p.cn) + '"></div>' +
          '<div class="idx">NO. ' + String(p.id).padStart(2, '0') + '</div>' +
          '<h3>' + esc(IS_EN ? p.en : p.cn) + '</h3>' +
          '<div class="en">' + esc(IS_EN ? p.cn : p.en) + '</div>' +
          '<div class="tag">' + esc(p.cat) + (IS_EN ? ' · French Palace Collection' : ' · 法式宫廷系列') + '</div>' +
          '</article>';
      }).join('');
      grid.querySelectorAll('.product-card').forEach(function (card) {
        card.addEventListener('click', function () {
          open(Number(card.dataset.id));
        });
        if ('IntersectionObserver' in window) {
          var io2 = new IntersectionObserver(function (es) {
            es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io2.unobserve(e.target); } });
          }, { threshold: .08 });
          io2.observe(card);
        } else { card.classList.add('in'); }
      });
    }

    function open(id) {
      var i = filtered.findIndex(function (p) { return p.id === id; });
      if (i < 0) return;
      current = i;
      var p = filtered[i];
      lbImg.src = BASE + 'assets/products/full_' + p.img;
      lbImg.alt = p.cn;
      lbTitle.textContent = IS_EN ? p.en : p.cn;
      lbEn.textContent = IS_EN ? p.cn : p.en;
      lbCat.textContent = p.cat + (IS_EN ? ' · French Palace Collection · NO.' : ' · 法式宫廷系列 · NO.') + String(p.id).padStart(2, '0');
      lbLink.href = BASE + 'contact.html?product=' + encodeURIComponent(p.cn);
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }
    function step(n) {
      if (!filtered.length) return;
      current = (current + n + filtered.length) % filtered.length;
      open(filtered[current].id);
    }

    document.getElementById('lbClose').addEventListener('click', close);
    document.getElementById('lbPrev').addEventListener('click', function () { step(-1); });
    document.getElementById('lbNext').addEventListener('click', function () { step(1); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });

    fetch(BASE + 'assets/products.json')
      .then(function (r) { if (!r.ok) throw new Error('products.json 加载失败'); return r.json(); })
      .then(function (data) {
        all = data;
        render(all);
        document.querySelectorAll('.filter-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var c = btn.dataset.cat;
            render(c === '全部' ? all : all.filter(function (p) { return p.cat === c; }));
          });
        });
        var count = document.getElementById('productCount');
        if (count) count.textContent = all.length;
      })
      .catch(function (err) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#98783e">产品数据加载失败，请刷新页面重试。</p>';
        console.error(err);
      });
  }

  /* ---------- contact form ---------- */
  var form = document.getElementById('bookingForm');
  if (form) {
    var params = new URLSearchParams(location.search);
    var product = params.get('product');
    if (product) {
      var note = document.getElementById('interestNote');
      if (note) note.value = '我想了解「' + product + '」，希望预约品鉴。';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var d = new FormData(form);
      var text = [
        (IS_EN ? '[Asnaghi · Private Viewing]' : '【阿斯那 · 预约品鉴】'),
        '姓名：' + (d.get('name') || ''),
        '电话：' + (d.get('phone') || ''),
        '城市：' + (d.get('city') || ''),
        '户型面积：' + (d.get('area') || ''),
        '意向系列：' + (d.get('series') || ''),
        '留言：' + (d.get('message') || ''),
        (IS_EN ? 'Source: Asnaghi official website' : '来源：阿斯那官网')
      ].join('\n');
      var out = document.getElementById('formOutput');
      if (out) out.value = text;
      form.style.display = 'none';
      var success = document.getElementById('formSuccess');
      if (success) success.classList.add('show');
      /* 若已配置品牌邮箱，可在此处改为自动打开发邮件客户端 */
      if (window.ASNAGHI_EMAIL) {
        window.location.href = 'mailto:' + window.ASNAGHI_EMAIL +
          '?subject=' + encodeURIComponent('官网预约品鉴 - ' + (d.get('name') || '')) +
          '&body=' + encodeURIComponent(text);
      }
    });
    var copy = document.getElementById('copyBtn');
    if (copy) copy.addEventListener('click', function () {
      var out = document.getElementById('formOutput');
      out.select();
      try {
        document.execCommand('copy');
        copy.textContent = '已复制 ✓';
        setTimeout(function () { copy.textContent = '复制预约信息'; }, 2200);
      } catch (err) { /* 手动选择即可 */ }
    });
    var again = document.getElementById('againBtn');
    if (again) again.addEventListener('click', function () {
      form.style.display = '';
      document.getElementById('formSuccess').classList.remove('show');
    });
  }

  /* ---------- active nav ---------- */
  var page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a[href$=".html"]').forEach(function (a) {
    if (a.getAttribute('href').split('/').pop() === page) a.classList.add('active');
  });
})();
