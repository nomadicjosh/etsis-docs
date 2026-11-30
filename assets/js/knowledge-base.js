/* Public documentation. First-party search does not use student data or browser persistence. */
(() => {
  "use strict";
  if (window.bootstrap?.Collapse) document.documentElement.classList.remove("no-js");
  const root = new URL(document.body.dataset.kbBase, window.location.href);
  const t = {
    copied: "Link copied.",
    copyFailed: "Copy is unavailable. Copy the page address from your browser.",
    codeCopied: "Command copied.",
    exampleCopied: "Example copied.",
    loading: "Finding your guides…",
    loadFailed:
      "The guide index could not be loaded. Try again or browse the topics.",
    commentsFailed: "The discussion could not load. Please try again.",
    commentsDisabled: "Community comments are not enabled for this site yet.",
    codeCopyFailed: "Copy is unavailable. Select and copy the command text.",
    exampleCopyFailed: "Copy is unavailable. Select and copy the example text.",
    emptyTitle: "Let’s try another way.",
    emptyHelp:
      "Use a shorter task name, try another word, or choose Everyone. You can also browse every topic from the main navigation.",
    retry: "Try again",
    previous: "Previous",
    next: "Next",
    commentsPreparing: "Preparing the discussion…",
    commentsRetry: "Try comments again",
    discussionTitle: "Public discussion for this etSIS guide",
    discussionProvider: "Discussion provided by giscus and GitHub.",
    footerMore: "More",
    footerMoreLabel: "More footer links",
  };
  function announce(message) {
    const region = document.getElementById("kb-announcement");
    region.textContent = "";
    window.setTimeout(() => { region.textContent = message; }, 30);
    const toast = document.getElementById("kb-toast");
    toast.querySelector(".toast-body").textContent = message;
    window.bootstrap?.Toast.getOrCreateInstance(toast, { delay: 3500 }).show();
  }
  document
    .querySelector("[data-print]")
    ?.addEventListener("click", () => window.print());
  document
    .querySelector("[data-copy-link]")
    ?.addEventListener("click", async () => {
      try {
        const url = new URL(window.location.href);
        url.search = "";
        url.hash = "";
        url.username = "";
        url.password = "";
        await navigator.clipboard.writeText(url.href);
        announce(t.copied);
      } catch {
        announce(t.copyFailed);
      }
    });
  document.querySelectorAll("[data-copy-code]").forEach((button) =>
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(
          button.closest(".command-block").querySelector("code").textContent,
        );
        announce(button.textContent === "Copy command" ? t.codeCopied : t.exampleCopied);
      } catch {
        announce(button.textContent === "Copy command" ? t.codeCopyFailed : t.exampleCopyFailed);
      }
    }),
  );
  document.querySelectorAll("[data-print], [data-copy-link], [data-copy-code], .kb-search")
    .forEach((control) => { control.hidden = false; });
  let imageTrigger = null;
  document
    .getElementById("image-modal")
    ?.addEventListener("hidden.bs.modal", () => {
      if (imageTrigger?.isConnected) imageTrigger.focus();
    });
  document.querySelectorAll("[data-screenshot]").forEach((link) =>
    link.addEventListener("click", (event) => {
      if (!window.bootstrap?.Modal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      imageTrigger = link;
      const modal = document.getElementById("image-modal"),
        img = modal.querySelector("img");
      img.src = link.href;
      img.alt = link.querySelector("img").alt;
      modal.querySelector(".modal-title").textContent = link.dataset.caption;
      bootstrap.Modal.getOrCreateInstance(modal).show(link);
    }),
  );
  const navigation = document.getElementById("main-nav");
  for (const [event, label] of [["show.bs.collapse", "Close navigation"], ["hide.bs.collapse", "Open navigation"]])
    navigation?.addEventListener(event, () => {
      document.querySelector('[aria-controls="main-nav"]').setAttribute("aria-label", label);
    });
  const scrollTables = [...document.querySelectorAll(".kb-table-scroll[data-table-help]")];
  if (scrollTables.length) {
    const updateTableHelp = () => scrollTables.forEach((table) => {
      const help = document.getElementById(table.dataset.tableHelp);
      if (!help) return;
      const overflowing = table.scrollWidth > table.clientWidth + 1;
      help.hidden = !overflowing;
      if (overflowing) {
        table.setAttribute("tabindex", "0");
        table.setAttribute("aria-describedby", help.id);
      } else {
        table.removeAttribute("tabindex");
        table.removeAttribute("aria-describedby");
      }
    });
    updateTableHelp();
    if ("ResizeObserver" in window) {
      const tableObserver = new ResizeObserver(updateTableHelp);
      scrollTables.forEach((table) => {
        tableObserver.observe(table);
        tableObserver.observe(table.querySelector("table"));
      });
    } else {
      window.addEventListener("resize", updateTableHelp);
    }
  }
  let printDisclosures = null;
  window.addEventListener("beforeprint", () => {
    if (printDisclosures !== null) return;
    printDisclosures = [...document.querySelectorAll("details:not([open])")];
    printDisclosures.forEach(details => { details.open = true; });
  });
  window.addEventListener("afterprint", () => {
    printDisclosures?.forEach(details => { details.open = false; });
    printDisclosures = null;
  });
  const anchors = [...document.querySelectorAll(
    '.article-toc a[href^="#"], .article-outline-mobile a[href^="#"]',
  )];
  if (anchors.length) {
    const targets = [...new Set(anchors.map((anchor) => document.getElementById(anchor.hash.slice(1))))]
      .filter(Boolean);
    let scheduled = false;
    const updateLocation = () => {
      scheduled = false;
      const offset = Math.min(innerHeight - 1,
        (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)
        + (parseFloat(getComputedStyle(targets[0]).scrollMarginTop) || 0) + 1);
      let current = targets[0];
      targets.forEach((target) => {
        if (target.getBoundingClientRect().top <= offset) current = target;
      });
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
        current = targets.at(-1);
      anchors.forEach((anchor) => {
        const active = anchor.hash === "#" + current?.id;
        anchor.classList.toggle("is-active", active);
        if (active) anchor.setAttribute("aria-current", "location");
        else anchor.removeAttribute("aria-current");
      });
    };
    const scheduleLocation = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(updateLocation);
    };
    window.addEventListener("scroll", scheduleLocation, { passive: true });
    window.addEventListener("resize", scheduleLocation);
    window.addEventListener("hashchange", scheduleLocation);
    updateLocation();
  }
  function element(tag, classes, text) {
    const el = document.createElement(tag);
    if (classes) el.className = classes;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  const footer = document.querySelector("[data-footer-links]");
  if (footer && window.bootstrap?.Dropdown) {
    const fallback = footer.querySelector(".footer-fallback");
    const links = [...fallback.querySelectorAll("a")];
    const initialFocus = footer.contains(document.activeElement) ? document.activeElement : null;
    const row = element("div", "footer-link-row");
    const overflow = element("div", "dropdown footer-overflow");
    const button = element("button", "footer-more-button", t.footerMore);
    button.type = "button";
    button.id = "footer-more-trigger";
    button.dataset.bsToggle = "dropdown";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "footer-more-links");
    button.setAttribute("aria-label", t.footerMoreLabel);
    const chevron = element("i", "bi bi-chevron-up");
    chevron.setAttribute("aria-hidden", "true");
    button.append(chevron);
    const menu = element("div", "dropdown-menu footer-overflow-menu");
    menu.id = "footer-more-links";
    menu.setAttribute("aria-labelledby", button.id);
    overflow.append(button, menu);
    row.append(overflow);
    footer.append(row);
    const dropdown = bootstrap.Dropdown.getOrCreateInstance(button, {
      popperConfig(defaults) {
        return {
          ...defaults,
          strategy: "fixed",
          placement: "top-end",
          modifiers: [
            ...defaults.modifiers,
            { name: "flip", options: { fallbackPlacements: ["bottom-end", "top-start", "bottom-start"] } },
            { name: "preventOverflow", options: { rootBoundary: "viewport", padding: 12, altAxis: true } },
          ],
        };
      },
    });
    let scheduled = false, restoreInitialFocus = initialFocus;
    function fitFooterLinks() {
      scheduled = false;
      const active = restoreInitialFocus || document.activeElement;
      const hadFocus = Boolean(restoreInitialFocus) || footer.contains(active);
      restoreInitialFocus = null;
      dropdown.hide();
      overflow.hidden = false;
      links.forEach((link) => {
        link.classList.remove("dropdown-item");
        row.insertBefore(link, overflow);
      });
      const available = footer.clientWidth;
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const widths = links.map(link => link.getBoundingClientRect().width);
      const total = widths.reduce((sum, width) => sum + width, 0) + Math.max(0, links.length - 1) * gap;
      let visible = links.length;
      if (total > available) {
        let used = overflow.getBoundingClientRect().width;
        visible = 0;
        for (const width of widths) {
          if (used + gap + width > available) break;
          used += gap + width;
          visible++;
        }
        links.slice(visible).forEach((link) => {
          link.classList.add("dropdown-item");
          menu.append(link);
        });
      }
      overflow.hidden = visible === links.length;
      fallback.hidden = true;
      if (hadFocus) {
        const target = links.includes(active) && row.contains(active) && !menu.contains(active)
          ? active : overflow.hidden ? links[0] : button;
        if (target && document.activeElement !== target) target.focus({ preventScroll: true });
      }
    }
    const scheduleFooter = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(fitFooterLinks);
    };
    fitFooterLinks();
    if ("ResizeObserver" in window) new ResizeObserver(scheduleFooter).observe(footer);
    window.addEventListener("resize", scheduleFooter);
    window.addEventListener("pageshow", scheduleFooter);
    document.fonts?.ready.then(scheduleFooter);
  }
  const results = document.getElementById("search-results");
  if (results) {
    let index = [],
      page = 1,
      loaded = false,
      loadGeneration = 0;
    const status = document.getElementById("search-status"),
      input = document.getElementById("search-query");
    const filter = document.getElementById("audience-filter"),
      pagination = document.getElementById("search-pagination");
    status.hidden = false;
    filter.closest(".search-filters").hidden = false;
    const params = new URLSearchParams(location.search);
    input.value = (params.get("q") || "").slice(0, 160);
    filter.value = ["Students", "Staff", "Faculty", "Administrators", "Developers"].includes(
      params.get("audience"),
    )
      ? params.get("audience")
      : "";
    const fold = (value) =>
      String(value)
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    function updateUrl() {
      const url = new URL(location.href);
      url.search = "";
      if (input.value.trim()) url.searchParams.set("q", input.value.trim());
      if (filter.value) url.searchParams.set("audience", filter.value);
      history.replaceState(null, "", url);
    }
    const stopWords = new Set([
      "how",
      "do",
      "i",
      "to",
      "a",
      "the",
      "can",
      "my",
      "please",
      "where",
      "is",
      "are",
      "an",
      "and",
      "with",
      "of",
    ]);
    const searchToken = (token) =>
      token.length > 4 && token.endsWith("ies")
        ? token.slice(0, -3) + "y"
        : token.length > 3 &&
            token.endsWith("s") &&
            !token.endsWith("ss") &&
            token !== "news"
          ? token.slice(0, -1)
          : token;
    function searchRequest(value) {
      const question = fold(value).trim()
        .replace(/[’‘]/g, "'")
        .replace(/[?!.]+$/, "").trim()
        .replace(/^please\s+/, "");
      const definition = question.match(/^(?:what\s+(?:does|do)\s+(.+?)\s+mean|(?:what\s+(?:is|are)|what's|define|definition\s+of|meaning\s+of|explain|tell\s+me\s+about)\s+(.+))$/);
      if (definition) return { terms: definition[1] || definition[2], definition: true };
      const process = question.match(/^how\s+(?:does|do)\s+(.+?)\s+work$/);
      return { terms: process ? process[1] : question, definition: false };
    }
    function render() {
      if (!loaded) return;
      const request = searchRequest(input.value),
        tokens = request.terms
          .split(/[^a-z0-9]+/)
          .filter((token) => token && !stopWords.has(token))
          .map(searchToken)
          .slice(0, 15);
      const matches = index
        .filter((a) => !filter.value || a.audience.includes(filter.value))
        .map((a) => {
          const title = fold(a.title),
            summary = fold(a.summary),
            body = fold(a.text + " " + a.categoryTitle),
            aliases = fold(a.keywords || "");
          const topic = a.id.split("-").map(searchToken).join(" ");
          const score =
            (request.definition && a.id === "common-terms" ? 30 : 0) +
            (tokens.length && topic === tokens.join(" ") ? 15 : 0) +
            tokens.reduce(
              (n, token) =>
                n +
                (title.includes(token)
                  ? 12
                  : summary.includes(token)
                    ? 5
                    : aliases.includes(token)
                      ? 4
                      : body.includes(token)
                        ? 1
                        : 0),
              0,
            );
          const all = tokens.every((token) =>
            (title + " " + summary + " " + body + " " + aliases).includes(
              token,
            ),
          );
          return { a, score, all };
        })
        .filter((x) => x.all)
        .sort(
          (a, b) => b.score - a.score || a.a.title.localeCompare(b.a.title),
        );
      results.replaceChildren();
      pagination.replaceChildren();
      const pages = Math.max(1, Math.ceil(matches.length / 8));
      page = Math.min(page, pages);
      status.textContent = `${matches.length} ${matches.length === 1 ? "guide" : "guides"}${input.value.trim() ? " for “" + input.value.trim() + "”" : ""}${filter.value ? " · " + filter.value : ""}${matches.length ? ` · Showing ${(page - 1) * 8 + 1}–${Math.min(page * 8, matches.length)}` : ""}`;
      if (!matches.length) {
        const empty = element("div", "empty-results");
        empty.append(
          element("h2", "", t.emptyTitle),
          element("p", "", t.emptyHelp),
        );
        results.append(empty);
        return;
      }
      for (const { a } of matches.slice((page - 1) * 8, page * 8)) {
        const card = element("article", "guide-card"),
          glyph = element("div", "guide-icon");
        const i = element("i", "bi bi-file-earmark-text");
        i.setAttribute("aria-hidden", "true");
        glyph.append(i);
        const body = element("div", ""),
          meta = element("div", "guide-meta");
        meta.append(
          element("span", "role-tag", a.categoryTitle),
          element("span", "", a.audience.join(" · ")),
          element("span", "", a.minutes + " min read"),
        );
        const h = element("h2", ""),
          link = element("a", "", a.title);
        link.href = new URL("articles/" + a.id + "/", root).href;
        h.append(link);
        body.append(meta, h, element("p", "", a.summary));
        card.append(glyph, body);
        results.append(card);
      }
      if (pages > 1) {
        const nav = element("nav", "kb-pagination");
        nav.setAttribute("aria-label", "Search result pages");
        nav.append(element("span", "", `Page ${page} of ${pages}`));
        const controls = element("div", "");
        for (const [label, delta] of [
          [t.previous, -1],
          [t.next, 1],
        ]) {
          const b = element("button", "btn btn-page", label);
          b.type = "button";
          b.disabled = delta < 0 ? page === 1 : page === pages;
          b.addEventListener("click", () => {
            page += delta;
            render();
            status.scrollIntoView({ block: "start" });
            status.setAttribute("tabindex", "-1");
            status.focus({ preventScroll: true });
          });
          controls.append(b);
        }
        nav.append(controls);
        pagination.append(nav);
      }
    }
    async function load() {
      const generation = ++loadGeneration;
      status.textContent = t.loading;
      results.setAttribute("aria-busy", "true");
      try {
        const data = await $.ajax({
          url: new URL("assets/search-index.json", root).href,
          dataType: "json",
          timeout: 6000,
        });
        if (generation !== loadGeneration) return;
        if (!Array.isArray(data) || data.length > 300) throw Error();
        index = data.filter(
          (a) =>
            typeof a.id === "string" &&
            /^[a-z0-9-]+$/.test(a.id) &&
            typeof a.title === "string" &&
            typeof a.text === "string" &&
            Array.isArray(a.audience),
        );
        loaded = true;
        render();
      } catch {
        if (generation !== loadGeneration) return;
        status.textContent = t.loadFailed;
        results.replaceChildren();
        const button = element("button", "btn btn-kb", t.retry);
        button.type = "button";
        button.addEventListener("click", load);
        results.append(button);
      } finally {
        if (generation === loadGeneration) results.setAttribute("aria-busy", "false");
      }
    }
    let timer;
    input.closest("form").addEventListener("submit", (e) => {
      e.preventDefault();
      clearTimeout(timer);
      page = 1;
      updateUrl();
      render();
    });
    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        page = 1;
        updateUrl();
        render();
      }, 180);
    });
    filter.addEventListener("change", () => {
      page = 1;
      updateUrl();
      render();
    });
    load();
  }
  const loadComments = document.querySelector("[data-load-comments]");
  if (loadComments) {
    let loading = false,
      attempt = 0;
    const status = document.querySelector(".discussion-status"),
      container = document.getElementById("giscus-thread");
    loadComments.addEventListener("click", async () => {
      if (loading) return;
      loading = true;
      loadComments.disabled = true;
      status.textContent = t.commentsPreparing;
      container.setAttribute("aria-busy", "true");
      const current = ++attempt;
      let timeout;
      function failed() {
        if (current !== attempt) return;
        clearTimeout(timeout);
        loading = false;
        loadComments.disabled = false;
        loadComments.textContent = t.commentsRetry;
        status.textContent = t.commentsFailed;
        container.replaceChildren();
        container.setAttribute("aria-busy", "false");
      }
      try {
        const config = await $.ajax({
          url: new URL("assets/giscus-config.json", root).href,
          dataType: "json",
          timeout: 6000,
        });
        if (current !== attempt) return;
        if (!config.enabled) {
          status.textContent = t.commentsDisabled;
          loadComments.hidden = true;
          loading = false;
          container.setAttribute("aria-busy", "false");
          status.tabIndex = -1;
          if (document.activeElement === loadComments || document.activeElement === document.body)
            status.focus({ preventScroll: true });
          return;
        }
        if (
          !/^[\w.-]+\/[\w.-]+$/.test(config.repo) ||
          !/^[-A-Za-z0-9_=]+$/.test(config.repoId) ||
          !/^DIC_[-A-Za-z0-9_=]+$/.test(config.categoryId)
        )
          throw Error();
        // A private/local theme URL can fail inside the provider iframe even
        // when the parent can fetch it. Keep comments readable without it.
        let theme = "light";
        if (config.themeUrl) {
          const custom = new URL(config.themeUrl, location.href);
          if (
            custom.username ||
            custom.password ||
            custom.hash ||
            custom.search ||
            custom.protocol !== "https:"
          )
            throw Error();
          theme = custom.href;
        }
        let backlink = document.querySelector('meta[name="giscus:backlink"]');
        if (!backlink) {
          backlink = document.createElement("meta");
          backlink.name = "giscus:backlink";
          document.head.append(backlink);
        }
        const cleanUrl = new URL(location.href);
        cleanUrl.search = "";
        cleanUrl.hash = "";
        cleanUrl.username = "";
        cleanUrl.password = "";
        backlink.content = cleanUrl.href;
        const script = document.createElement("script");
        script.src = "https://giscus.app/client.js";
        script.async = true;
        script.crossOrigin = "anonymous";
        const attrs = {
          repo: config.repo,
          "repo-id": config.repoId,
          category: config.category,
          "category-id": config.categoryId,
          mapping: "specific",
          term: "etsis-kb/" + document.body.dataset.article,
          strict: "1",
          "reactions-enabled": "1",
          "emit-metadata": "0",
          "input-position": "top",
          theme,
          lang: /^[a-zA-Z-]{2,12}$/.test(config.lang) ? config.lang : "en",
          loading: "lazy",
        };
        for (const [k, v] of Object.entries(attrs))
          script.setAttribute("data-" + k, v);
        script.onerror = failed;
        script.onload = () => {
          if (current !== attempt) return;
          const frame = container.querySelector("iframe.giscus-frame");
          if (!frame) {
            failed();
            return;
          }
          frame.title = t.discussionTitle;
          clearTimeout(timeout);
          loading = false;
          loadComments.hidden = true;
          document.querySelector(".discussion-launch").hidden = true;
          status.textContent = t.discussionProvider;
          container.setAttribute("aria-busy", "false");
          status.tabIndex = -1;
          if (document.activeElement === loadComments || document.activeElement === document.body)
            status.focus({ preventScroll: true });
        };
        timeout = setTimeout(failed, 10000);
        container.append(script);
      } catch {
        failed();
      }
    });
    loadComments.closest(".discussion-launch").hidden = false;
  }
})();
