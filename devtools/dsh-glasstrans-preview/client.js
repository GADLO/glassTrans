/**
 * Client half of the glassTrans live-preview bundle.
 *
 * Opens the local live preview once in the right Sidebar's Browser tab. The
 * tab is a normal Browser tab, so edits made by the preview server can reload
 * it through Server-Sent Events. Subsequent page loads keep the persisted tab;
 * a localStorage marker prevents re-opening it after the user closes it.
 */
window.__ModuleLoader__.load({
  id: '@local/glasstrans-live-preview',
  factory() {
    const PREVIEW_URL = 'http://127.0.0.1:4310/popup/popup.html?preview=1';
    const HEALTH_URL = 'http://127.0.0.1:4310/__preview/health';
    const HEALTH_TOKEN = 'glassTrans-preview-v1';
    const OPENED_KEY = 'glasstrans-live-preview:opened:v1';
    const RETRY_MS = 350;
    const RETRY_WINDOW_MS = 30000;
    const NOTICE_AFTER_MS = 7000;
    const LOCALE_NS = 'glasstransLivePreview';
    const zh = {
      serverNotReady: 'glassTrans 实时预览服务未就绪，请稍后重试或重启 DSH。',
      browserUnavailable: '右侧边栏的浏览器功能不可用，无法打开实时预览。',
    };
    const en = {
      serverNotReady: 'The glassTrans live preview is not ready. Try again shortly or restart DSH.',
      browserUnavailable: 'The right Sidebar Browser feature is unavailable, so the live preview cannot open.',
    };

    function readOpened() {
      try {
        return localStorage.getItem(OPENED_KEY) === '1';
      } catch {
        return false;
      }
    }

    function markOpened() {
      try {
        localStorage.setItem(OPENED_KEY, '1');
      } catch {
        // A sandboxed storage failure leaves the one-shot fallback functional.
      }
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(LOCALE_NS, { zh, en }), 'glasstrans-live-preview: copy');
      const t = ctx.locale.bind(LOCALE_NS);

      ctx.effect(() => {
        let timer = 0;
        let disposed = false;
        let checking = false;
        let warned = false;
        let controller;
        const startedAt = Date.now();

        const schedule = () => {
          if (disposed || timer || readOpened()) return;
          if (Date.now() - startedAt >= RETRY_WINDOW_MS) return;
          timer = window.setTimeout(() => {
            timer = 0;
            void attempt();
          }, RETRY_MS);
        };

        const notify = (key) => {
          if (warned) return;
          warned = true;
          try {
            ctx.contextMenus.notify(t(key));
          } catch (error) {
            console.warn('[glassTrans preview] notification failed', error);
          }
        };

        const serverReady = async () => {
          controller = new AbortController();
          const timeout = window.setTimeout(() => controller?.abort(), 900);
          try {
            const response = await fetch(HEALTH_URL, {
              cache: 'no-store',
              signal: controller.signal,
            });
            if (!response.ok) return false;
            return (await response.text()).trim() === HEALTH_TOKEN;
          } catch {
            return false;
          } finally {
            window.clearTimeout(timeout);
            controller = undefined;
          }
        };

        const attempt = async () => {
          if (disposed || checking || readOpened()) return;
          if (ctx.sidebarRight.mounted.getSnapshot() === undefined) return;
          if (ctx.sidebarRightTabs.get('browser') === undefined) {
            if (Date.now() - startedAt > NOTICE_AFTER_MS) notify('browserUnavailable');
            schedule();
            return;
          }

          checking = true;
          const ready = await serverReady();
          checking = false;
          if (disposed || readOpened()) return;

          if (!ready) {
            if (Date.now() - startedAt > NOTICE_AFTER_MS) notify('serverNotReady');
            schedule();
            return;
          }

          try {
            ctx.sidebarRight.openTab('browser', {
              params: { url: PREVIEW_URL },
            });
            markOpened();
          } catch (error) {
            console.warn('[glassTrans preview] could not open the Browser tab', error);
            notify('serverNotReady');
            schedule();
          }
        };

        const onServiceChange = () => {
          if (!timer) void attempt();
        };
        const unsubscribeMounted = ctx.sidebarRight.mounted.subscribe(onServiceChange);
        const unsubscribeTabs = ctx.sidebarRightTabs.subscribe(onServiceChange);

        void attempt();

        return () => {
          disposed = true;
          window.clearTimeout(timer);
          controller?.abort();
          unsubscribeMounted();
          unsubscribeTabs();
        };
      }, 'glasstrans-live-preview: open right-sidebar preview');
    }

    return {
      inject: ['sidebarRight', 'sidebarRightTabs', 'contextMenus', 'locale'],
      apply,
    };
  },
});
