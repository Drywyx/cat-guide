(() => {
  const cats = window.CAT_DATA || [];
  const grid = document.getElementById("cat-grid");
  const queryInput = document.getElementById("search-input");
  const regionFilter = document.getElementById("region-filter");
  const regionChips = document.getElementById("region-chips");
  const resultCount = document.getElementById("result-count");
  const totalCount = document.getElementById("total-count");
  const emptyState = document.getElementById("empty-state");
  const dialog = document.getElementById("detail-dialog");
  const detailContent = document.getElementById("detail-content");
  const regions = [...new Set(cats.map((cat) => cat.region))];
  const featuredRegions = ["中国", "欧洲", "北美洲", "亚洲", "全球家猫"];
  let activeRegion = "";

  totalCount.textContent = String(cats.length).padStart(2, "0");

  regions.forEach((region) => {
    const option = document.createElement("option");
    option.value = region;
    option.textContent = region;
    regionFilter.append(option);
  });

  const allChip = makeChip("全部", "");
  regionChips.append(allChip);
  featuredRegions.filter((region) => regions.includes(region)).forEach((region) => {
    regionChips.append(makeChip(region, region));
  });

  function makeChip(label, value) {
    const chip = document.createElement("button");
    chip.className = `chip${value === activeRegion ? " active" : ""}`;
    chip.type = "button";
    chip.textContent = label;
    chip.addEventListener("click", () => {
      activeRegion = value;
      regionFilter.value = value;
      updateChips();
      render();
    });
    return chip;
  }

  function updateChips() {
    [...regionChips.children].forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.region === activeRegion);
    });
  }

  [...regionChips.children].forEach((chip, index) => {
    chip.dataset.region = index === 0 ? "" : featuredRegions.filter((region) => regions.includes(region))[index - 1];
  });

  function safeText(value = "") {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function imageMarkup(cat) {
    if (cat.image) {
      return `<img src="${safeText(cat.image)}" alt="${safeText(cat.name)}官方品种图片" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none';this.parentElement.classList.add('image-unavailable')">`;
    }
    return `<div class="image-placeholder"><span class="placeholder-face">·ᴗ·</span><span class="placeholder-caption">官方图片暂缺</span></div>`;
  }

  function render() {
    const query = queryInput.value.trim().toLocaleLowerCase();
    const selectedRegion = regionFilter.value || activeRegion;
    const filtered = cats.filter((cat) => {
      const searchable = [cat.name, cat.region, cat.origin, cat.characteristics, cat.personality, cat.hunting, cat.environment, cat.hybrid, cat.category].join(" ").toLocaleLowerCase();
      return (!selectedRegion || cat.region === selectedRegion) && (!query || searchable.includes(query));
    });

    resultCount.textContent = `显示 ${filtered.length} / ${cats.length} 条`;
    grid.innerHTML = filtered.map((cat, index) => `
      <article class="cat-card" role="button" tabindex="0" data-id="${safeText(cat.id)}" aria-label="查看${safeText(cat.name)}详细介绍">
        <div class="cat-image">${imageMarkup(cat)}<span class="image-region">${safeText(cat.region)}</span><span class="image-index">${String(index + 1).padStart(2, "0")}</span></div>
        <div class="cat-info">
          <div class="cat-topline"><h3>${safeText(cat.name)}</h3><span class="region-tag">${safeText(cat.region)}</span></div>
          <p class="cat-summary">${safeText(cat.summary)}</p>
          <div class="cat-meta"><span class="cat-type">${safeText(cat.category || "常见猫咪")}</span><span class="cat-arrow" aria-hidden="true">↗</span></div>
        </div>
      </article>`).join("");
    emptyState.hidden = filtered.length !== 0;
    grid.hidden = filtered.length === 0;
    grid.querySelectorAll(".cat-card").forEach((card) => {
      card.addEventListener("click", () => openDetail(card.dataset.id));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openDetail(card.dataset.id);
        }
      });
    });
  }

  function openDetail(id) {
    const cat = cats.find((item) => item.id === id);
    if (!cat) return;
    const fields = [
      ["外在特征", cat.characteristics],
      ["性格特点", cat.personality],
      ["捕猎能力", cat.hunting],
      ["环境适应与行为", cat.environment],
      ["杂交 / 品种属性", cat.hybrid],
      ["大致分布地区", `${cat.region}${cat.origin ? ` · ${cat.origin}` : ""}`]
    ].filter(([, value]) => value);
    const imageAttribution = cat.image
      ? `<a href="${safeText(cat.imageSource || "https://cfa.org/breeds/")}" target="_blank" rel="noopener noreferrer">图片来源：CFA 官方品种目录 ↗</a>`
      : `<span>此条目暂无已核实的猫协官方图片</span><a href="${safeText(cat.imageSource || "https://tica.org/ticas-breeds/browse-all-breeds/")}" target="_blank" rel="noopener noreferrer">参考 TICA 品种目录 ↗</a>`;

    detailContent.innerHTML = `
      <div class="detail-hero">${imageMarkup(cat)}<div class="detail-hero-text"><span class="region-tag">${safeText(cat.region)}</span><h2 id="detail-title">${safeText(cat.name)}</h2><p>${safeText(cat.category || "品种图鉴")}</p></div></div>
      <div class="detail-body">
        <p class="detail-intro">${safeText(cat.summary)}</p>
        <div class="detail-table">${fields.map(([label, value]) => `<div class="detail-row"><div class="detail-label">${safeText(label)}</div><div class="detail-value">${safeText(value)}</div></div>`).join("")}</div>
        <div class="detail-source"><span>仅供科普参考；性格和环境适应存在个体差异。</span>${imageAttribution}</div>
      </div>`;
    dialog.showModal();
  }

  queryInput.addEventListener("input", render);
  regionFilter.addEventListener("change", () => {
    activeRegion = regionFilter.value;
    updateChips();
    render();
  });
  document.getElementById("clear-search").addEventListener("click", () => {
    queryInput.value = "";
    regionFilter.value = "";
    activeRegion = "";
    updateChips();
    render();
  });
  document.getElementById("dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      queryInput.focus();
    }
  });

  render();
})();
