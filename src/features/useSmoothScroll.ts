import { useEffect } from 'react';
import { enableInertialScroll, scrollToElement } from '../lib/smoothScroll';
import type { SiteApp } from './runtime';

/**
 * 接管页面内锚点（顶栏导航、首屏按钮、页脚回到顶部之外的 #xxx、跳转主内容等）：
 * 统一走 scrollToElement → canAnimate() + prefers-reduced-motion 判定，动效开启平滑，减弱动效时即时。
 * 快捷导航（⌘K）在 site.ts 的 scrollToSection 里走同一个函数。
 * 同时接管桌面滚轮，提供带缓停的惯性滚动。
 */
export function useSmoothScroll(app: SiteApp): void {
  useEffect(() => {
    const disableInertia = enableInertialScroll(() => app.canAnimate());
    const onClick = (event: MouseEvent): void => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const source = event.target as Element | null;
      const anchor = source?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      const href = anchor.getAttribute('href') || '';
      if (!href.startsWith('#') || href.length < 2) return;
      let id = href.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        /* 保留原始 id */
      }
      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      if (window.location.hash !== href) {
        history.pushState(null, '', window.location.pathname + window.location.search + href);
      }
      scrollToElement(target, app.canAnimate());

      // 跳过导航：移动焦点，键盘用户可以直接继续浏览主内容
      if (anchor.classList.contains('skip-link')) {
        if (!target.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) {
          target.setAttribute('tabindex', '-1');
        }
        (target as HTMLElement).focus({ preventScroll: true });
      }
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      disableInertia();
    };
  }, [app]);
}
