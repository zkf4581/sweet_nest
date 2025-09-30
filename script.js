// SweetNest — 小交互：年份、平滑滚动、动画、心愿单提示
(function () {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 平滑滚动（兼容性良好浏览器原生行为已支持）
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const el = document.querySelector(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Hero scroll indicator
  const scrollIndicator = document.querySelector('.scroll-indicator');
  if (scrollIndicator) {
    const targetId = scrollIndicator.getAttribute('data-target') || '#seasonal';
    scrollIndicator.addEventListener('click', () => {
      const dest = document.querySelector(targetId);
      if (dest) dest.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // 滚动 Reveal 动画
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.22, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('reveal-visible'));
  }

  const toast = document.getElementById('toast');
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 2000);
  }

  // 心愿单状态
  const WISHLIST_KEY = 'sweetnest:wishlist';
  const wishlistToggles = Array.from(document.querySelectorAll('[data-wishlist-toggle]'));
  const wishlistCounts = Array.from(document.querySelectorAll('[data-wishlist-count]'));
  const wishlistFab = document.querySelector('.wishlist-fab');
  const wishlistOverlay = document.querySelector('[data-wishlist-overlay]');
  const wishlistPanel = document.getElementById('wishlist-panel');
  const wishlistBody = document.querySelector('[data-wishlist-body]');
  const wishlistClose = document.querySelector('[data-wishlist-close]');
  const wishlistClear = document.querySelector('[data-wishlist-clear]');

  function readWishlist() {
    try {
      const parsed = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.map(normalizeWish).filter(Boolean) : [];
    } catch (_) {
      return [];
    }
  }

  function normalizeWish(item) {
    if (!item) return null;
    if (typeof item === 'string') {
      return { name: item, price: null, img: '' };
    }
    const { name, price = null, img = '' } = item;
    if (!name) return null;
    return { name, price: price === null ? null : Number(price), img };
  }

  function writeWishlist(list) {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
    } catch (err) {
      console.warn('保存心愿单失败', err);
      showToast('心愿单保存遇到问题，请稍后再试');
    }
  }

  function renderWishlist() {
    const list = readWishlist();
    wishlistCounts.forEach(el => (el.textContent = list.length));
    toggleFabVisibility(list.length > 0);
    if (!wishlistBody) return;

    wishlistBody.innerHTML = '';
    if (!list.length) {
      const empty = document.createElement('p');
      empty.className = 'wishlist-empty';
      empty.textContent = '还没有添加任何甜品，去菜单逛逛吧。';
      wishlistBody.appendChild(empty);
      return;
    }

    const ul = document.createElement('ul');
    ul.className = 'wishlist-list';
    list.forEach(item => {
      const li = document.createElement('li');
      li.className = 'wishlist-item';
      if (item.img) {
        const thumb = document.createElement('img');
        thumb.className = 'wishlist-item-thumb';
        thumb.src = item.img;
        thumb.alt = item.name;
        li.appendChild(thumb);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'wishlist-item-thumb wishlist-item-thumb--placeholder';
        placeholder.setAttribute('aria-hidden', 'true');
        li.appendChild(placeholder);
      }
      const textWrap = document.createElement('div');
      textWrap.className = 'wishlist-item-text';
      const title = document.createElement('span');
      title.className = 'wishlist-item-title';
      title.textContent = item.name;
      textWrap.appendChild(title);
      if (item.price !== null && !Number.isNaN(item.price)) {
        const meta = document.createElement('span');
        meta.className = 'wishlist-item-meta';
        meta.textContent = `¥ ${item.price}`;
        textWrap.appendChild(meta);
      }
      li.appendChild(textWrap);
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'wishlist-remove';
      removeBtn.textContent = '移除';
      removeBtn.addEventListener('click', () => removeWish(item.name));
      li.appendChild(removeBtn);
      ul.appendChild(li);
    });
    wishlistBody.appendChild(ul);
  }

  function pulseCounts() {
    wishlistCounts.forEach(el => {
      el.classList.remove('pulse');
      void el.offsetWidth; // restart animation
      el.classList.add('pulse');
      el.addEventListener('animationend', () => el.classList.remove('pulse'), { once: true });
    });
  }

  function toggleFabVisibility(show) {
    if (!wishlistFab) return;
    wishlistFab.style.opacity = show ? '1' : '0';
    wishlistFab.style.pointerEvents = show ? 'auto' : 'none';
  }

  function addWish({ name, price = null, img = '' }) {
    if (!name) return;
    const list = readWishlist();
    if (list.some(entry => entry.name === name)) {
      showToast(`${name} 已在心愿单`);
      return;
    }
    const wish = { name, price: price === null ? null : Number(price), img };
    list.push(wish);
    writeWishlist(list);
    renderWishlist();
    pulseCounts();
    showToast(`${name} 已加入心愿单`);
  }

  function removeWish(name) {
    const list = readWishlist().filter(item => item.name !== name);
    writeWishlist(list);
    renderWishlist();
    pulseCounts();
    showToast(`${name} 已移除`);
  }

  function clearWishlist() {
    writeWishlist([]);
    renderWishlist();
    pulseCounts();
    showToast('心愿单已清空');
  }

  function openWishlist() {
    if (!wishlistPanel || !wishlistOverlay) return;
    wishlistPanel.hidden = false;
    wishlistOverlay.hidden = false;
    requestAnimationFrame(() => {
      wishlistPanel.classList.add('active');
      wishlistOverlay.classList.add('active');
      document.body.classList.add('no-scroll');
      setTimeout(() => {
        if (!wishlistPanel.hidden) {
          try {
            wishlistPanel.focus({ preventScroll: true });
          } catch (_) {
            wishlistPanel.focus();
          }
        }
      }, 220);
    });
  }

  function closeWishlist() {
    if (!wishlistPanel || !wishlistOverlay || wishlistPanel.hidden) return;
    wishlistPanel.classList.remove('active');
    wishlistOverlay.classList.remove('active');
    const handleTransitionEnd = () => {
      wishlistPanel.hidden = true;
      wishlistOverlay.hidden = true;
      document.body.classList.remove('no-scroll');
    };
    wishlistPanel.addEventListener('transitionend', handleTransitionEnd, { once: true });
  }

  wishlistToggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      renderWishlist();
      openWishlist();
    });
  });
  if (wishlistClose) wishlistClose.addEventListener('click', closeWishlist);
  if (wishlistOverlay) wishlistOverlay.addEventListener('click', closeWishlist);
  if (wishlistClear) wishlistClear.addEventListener('click', () => {
    if (!readWishlist().length) {
      showToast('当前心愿单为空');
      return;
    }
    clearWishlist();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeWishlist();
  });

  document.querySelectorAll('.btn.add[data-item]').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-item');
      const priceAttr = btn.getAttribute('data-price');
      const imgAttr = btn.getAttribute('data-img');
      const fallbackImg = btn.closest('.card')?.querySelector('img')?.src || '';
      addWish({
        name,
        price: priceAttr ? Number(priceAttr) : null,
        img: imgAttr || fallbackImg,
      });
    });
  });

  renderWishlist();

  // CTA 订阅示意
  const ctaForm = document.querySelector('.cta-form');
  if (ctaForm) {
    ctaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = ctaForm.querySelector('input[type="email"]');
      if (email && email.value.trim()) {
        showToast('谢谢关注，我们会把甜点情报发给你！');
        email.value = '';
      } else {
        showToast('请输入有效邮箱');
      }
    });
  }
})();
