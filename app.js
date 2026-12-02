const PRODUCTS_URL = "/data/products.json";
const SITE_URL = "/data/site.json";

const safe = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

const productCard = (product) => `
  <article class="product-card" data-product-card data-category="${safe(product.category)}" data-search="${safe(`${product.name} ${product.model} ${product.categoryLabel}`.toLowerCase())}">
    <a class="product-image" href="/product.html?id=${encodeURIComponent(product.id)}" aria-label="Xem ${safe(product.name)}">
      <img src="${safe(product.image)}" alt="${safe(product.name)}" loading="lazy">
      <span class="product-image-label">ẢNH THAM KHẢO · HYUNDAI</span>
    </a>
    <div class="product-card-content">
      <div class="product-category">${safe(product.categoryLabel)}</div>
      <h3><a href="/product.html?id=${encodeURIComponent(product.id)}">${safe(product.name)}</a></h3>
      <div class="product-specs"><span><small>Trọng lượng</small><b>${safe(product.weight)}</b></span><span><small>Công suất</small><b>${safe(product.power)}</b></span><span><small>Dung tích gầu</small><b>${safe(product.bucket)}</b></span></div>
      <a class="product-card-cta" href="/product.html?id=${encodeURIComponent(product.id)}">Xem chi tiết <b>→</b></a>
    </div>
  </article>`;

function setContactLinks(site) {
  const channels = {
    phone: { value: site.phone, href: site.phone ? `tel:${site.phone.replace(/[^\d+]/g, "")}` : "", label: site.phone ? `G\u1ecdi ${site.phone}` : "G\u1ecdi điện", mark: "\u260e" },
    email: { value: site.email, href: site.email ? `mailto:${site.email}` : "", label: "Gửi email", mark: "✉" },
    zaloUrl: { value: site.zaloUrl, href: /^https:\/\//i.test(site.zaloUrl || "") ? site.zaloUrl : "", label: "Nhắn Zalo", mark: "Z" },
    messengerUrl: { value: site.messengerUrl, href: /^https:\/\//i.test(site.messengerUrl || "") ? site.messengerUrl : "", label: "Messenger", mark: "M" }
  };

  document.querySelectorAll("[data-contact]").forEach((link) => {
    const channel = channels[link.dataset.contact];
    if (!channel || !channel.href) {
      if (link.closest(".contact-direct")) {
        link.removeAttribute("href");
        link.setAttribute("aria-disabled", "true");
        link.classList.add("is-placeholder");
      } else {
        link.hidden = true;
      }
      return;
    }
    link.href = channel.href;
    if (channel.href.startsWith("http")) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    if (channel.value && link.dataset.contact === "phone" && !link.querySelector("[data-phone-text]")) {
      if (link.closest(".topline")) link.textContent = `G\u1ecdi t\u01b0 v\u1ea5n \xb7 ${channel.value}`;
      else if (link.closest(".footer-column")) link.textContent = `Hotline: ${channel.value}`;
    }
  });

  document.querySelectorAll("[data-phone-text]").forEach((node) => {
    if (site.phone) node.textContent = site.phone;
  });
  document.querySelectorAll("[data-email-text]").forEach((node) => {
    if (site.email) node.textContent = site.email;
  });
  document.querySelectorAll("[data-site-value]").forEach((node) => {
    const value = site[node.dataset.siteValue];
    if (value) node.textContent = value;
  });

  const actions = Object.entries(channels).filter(([, channel]) => channel.href);
  const buttonMarkup = actions.map(([key, channel]) => `<a class="contact-action" href="${safe(channel.href)}" ${channel.href.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""}><span>${safe(channel.mark)}</span><b>${safe(channel.label)}</b></a>`).join("");
  document.querySelectorAll("[data-quick-contact]").forEach((host) => {
    host.innerHTML = buttonMarkup;
    host.hidden = actions.length === 0;
  });
  document.querySelectorAll("[data-contact-options]").forEach((host) => {
    host.innerHTML = actions.length
      ? buttonMarkup
      : '<div class="contact-placeholder">Thông tin liên hệ đang được cập nhật. Vui lòng quay lại sau.</div>';
  });
}

function setupCategoryCards(products) {
  const host = document.querySelector("[data-category-grid]");
  if (!host) return;
  const categories = new Map();
  products.forEach((product) => {
    if (!categories.has(product.category)) categories.set(product.category, product);
  });
  host.innerHTML = Array.from(categories.entries()).map(([category, product], index) => `
    <a class="category-card" href="/products.html?category=${encodeURIComponent(category)}">
      <img src="${safe(product.image)}" alt="${safe(product.categoryLabel)} Hyundai" loading="lazy">
      <div class="category-card-text"><b>${String(index + 1).padStart(2, "0")} / ${safe(product.categoryLabel)}</b>
        <p>${products.filter((item) => item.category === category).length} m\u1eabu s\u1ea3n ph\u1ea9m trong danh m\u1ee5c</p>
        <span>Xem danh m\u1ee5c <i>\u2192</i></span>
      </div>
    </a>`).join("");
}

function setupCatalog(products) {
  const query = document.querySelector("#product-search");
  const filter = document.querySelector("#category-filter");
  const sorter = document.querySelector("#sort-products");
  const count = document.querySelector("#product-count");
  const grid = document.querySelector('[data-product-grid="all"]');
  if (!grid) return;

  const categories = Array.from(new Map(products.map((product) => [product.category, product.categoryLabel])).entries());
  filter.innerHTML = '<option value="all">T\u1ea5t c\u1ea3 danh m\u1ee5c</option>'
    + categories.map(([key, label]) => `<option value="${safe(key)}">${safe(label)}</option>`).join("");
  const tabsHost = document.querySelector(".category-tabs");
  if (tabsHost) {
    tabsHost.innerHTML = `<button class="is-active" data-category-tab="all" data-category-label="T\u1ea5t c\u1ea3">T\u1ea5t c\u1ea3 (${products.length})</button>`
      + categories.map(([key, label]) => `<button data-category-tab="${safe(key)}" data-category-label="${safe(label)}">${safe(label)} (${products.filter((product) => product.category === key).length})</button>`).join("");
  }

  const params = new URLSearchParams(window.location.search);
  if (categories.some(([key]) => key === params.get("category"))) filter.value = params.get("category");
  const pageSize = 12;
  let currentPage = 1;

  const update = () => {
    const term = (query.value || "").trim().toLocaleLowerCase("vi");
    const category = filter.value;
    const matched = products.filter((product) => {
      const text = `${product.name} ${product.model} ${product.categoryLabel}`.toLocaleLowerCase("vi");
      return (!term || text.includes(term)) && (category === "all" || product.category === category);
    });
    if (sorter?.value === "az") matched.sort((a, b) => a.model.localeCompare(b.model, "vi"));
    if (sorter?.value === "za") matched.sort((a, b) => b.model.localeCompare(a.model, "vi"));
    if (!sorter || sorter.value === "featured") matched.sort((a, b) => Number(b.featured) - Number(a.featured));
    const pageCount = Math.max(1, Math.ceil(matched.length / pageSize));
    currentPage = Math.min(currentPage, pageCount);
    const start = (currentPage - 1) * pageSize;
    const pageProducts = matched.slice(start, start + pageSize);
    grid.innerHTML = pageProducts.length ? pageProducts.map(productCard).join("") : "";
    count.textContent = matched.length
      ? `HI\u1ec2N TH\u1eca ${start + 1}\u2013${Math.min(start + pageSize, matched.length)} / ${matched.length} S\u1ea2N PH\u1ea8M`
      : "KH\u00d4NG C\u00d3 S\u1ea2N PH\u1ea8M PH\u00d9 H\u1ee2P";
    document.querySelector("#empty-results").hidden = matched.length > 0;
    document.querySelectorAll("[data-category-tab]").forEach((tab) => {
      const tabCategory = tab.dataset.categoryTab;
      const tabCount = tabCategory === "all" ? products.length : products.filter((product) => product.category === tabCategory).length;
      tab.textContent = `${tab.dataset.categoryLabel} (${tabCount})`;
      tab.classList.toggle("is-active", tabCategory === category);
    });
    const pagination = document.querySelector("[data-pagination]");
    if (pagination) {
      pagination.innerHTML = pageCount > 1
        ? `<button type="button" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>Tr\u01b0\u1edbc</button><span>Trang ${currentPage} / ${pageCount}</span><button type="button" data-page="${currentPage + 1}" ${currentPage === pageCount ? "disabled" : ""}>Ti\u1ebfp</button>`
        : `<span>${matched.length} s\u1ea3n ph\u1ea9m</span>`;
      pagination.querySelectorAll("[data-page]").forEach((button) => button.addEventListener("click", () => {
        currentPage = Number(button.dataset.page);
        update();
        document.querySelector(".catalog-count")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }));
    }
  };
  query.addEventListener("input", () => { currentPage = 1; update(); });
  filter.addEventListener("change", () => { currentPage = 1; update(); });
  sorter?.addEventListener("change", () => { currentPage = 1; update(); });
  document.querySelectorAll("[data-category-tab]").forEach((tab) => tab.addEventListener("click", () => {
    filter.value = tab.dataset.categoryTab;
    currentPage = 1;
    update();
  }));
  update();
}

function setupProductDetail(products) {
  const host = document.querySelector("#product-detail");
  if (!host) return;
  const product = products.find((item) => item.id === new URLSearchParams(window.location.search).get("id"));
  if (!product) {
    host.innerHTML = '<div class="empty-state"><h2>Không tìm thấy sản phẩm</h2><p>Máy xúc này có thể đã được gỡ khỏi danh mục.</p><a class="button button-dark" href="/products.html">Quay lại danh mục</a></div>';
    return;
  }
  document.title = `${product.name} | Máy xúc Hyundai`;
  const breadcrumb = document.querySelector("#detail-breadcrumb");
  if (breadcrumb) breadcrumb.textContent = product.name;
  const gallery = product.images?.length ? product.images : [product.image];
  const specifications = Array.isArray(product.specifications) ? product.specifications : [];
  const galleryMarkup = gallery.length > 1
    ? `<div class="detail-thumbnails" aria-label="Ảnh sản phẩm">${gallery.map((image, index) => `
        <button class="detail-thumbnail${index === 0 ? " is-active" : ""}" type="button" data-gallery-image="${safe(image)}" aria-label="Xem ảnh ${index + 1}" aria-pressed="${index === 0}">
          <img src="${safe(image)}" alt="" loading="lazy">
        </button>`).join("")}</div>`
    : "";
  const specificationMarkup = specifications.length
    ? `<section class="full-specifications"><h2>Thông số kỹ thuật</h2><dl>${specifications.map((row) => `
        <div><dt>${safe(row.label)}</dt><dd>${safe(row.value)}</dd></div>`).join("")}</dl>
        ${product.specNote ? `<p class="spec-source-note">${safe(product.specNote)}</p>` : ""}
        ${product.sourceNote ? `<p class="spec-source-meta">${safe(product.sourceNote)}</p>` : ""}
        ${product.sourceUrl ? `<a class="spec-source-link" href="${safe(product.sourceUrl)}" target="_blank" rel="noopener noreferrer">Nguồn thông số <span>↗</span></a>` : ""}
      </section>`
    : "";
  host.innerHTML = `
    <div class="product-detail-grid">
      <div class="detail-gallery"><div class="detail-visual"><img data-gallery-main src="${safe(gallery[0])}" alt="${safe(product.name)}"><span>ẢNH THAM KHẢO · HYUNDAI</span></div>${galleryMarkup}</div>
      <div class="detail-copy"><div class="eyebrow"><span></span> ${safe(product.categoryLabel)}</div><div class="detail-model">MODEL / ${safe(product.model)}</div><h1>${safe(product.name)}</h1><p class="detail-description">${safe(product.description)}</p><div class="detail-price"><span>GIÁ BÁN</span><b>Liên hệ báo giá</b></div>
        <div class="detail-spec-grid"><div><small>TRỌNG LƯỢNG</small><b>${safe(product.weight)}</b></div><div><small>CÔNG SUẤT</small><b>${safe(product.power)}</b></div><div><small>DUNG TÍCH GẦU</small><b>${safe(product.bucket)}</b></div></div>
        <div class="detail-actions"><a class="button button-yellow" href="/contact.html">Liên hệ tư vấn <span>→</span></a><a class="text-link" href="/products.html">← Trở lại danh mục</a></div>
        <p class="data-disclaimer">Ảnh tham khảo. Vui lòng xác nhận cấu hình và thông số thực tế trước khi đặt mua.</p>${specificationMarkup}
      </div>
    </div>`;

  host.querySelectorAll("[data-gallery-image]").forEach((button) => button.addEventListener("click", () => {
    const mainImage = host.querySelector("[data-gallery-main]");
    mainImage.src = button.dataset.galleryImage;
    host.querySelectorAll("[data-gallery-image]").forEach((thumbnail) => {
      const active = thumbnail === button;
      thumbnail.classList.toggle("is-active", active);
      thumbnail.setAttribute("aria-pressed", String(active));
    });
  }));
}

function setupContactForm(site, products) {
  const form = document.querySelector("#contact-form");
  if (!form) return;
  const modelSelect = form.querySelector('[name="model"]');
  if (modelSelect && products) {
    const serviceOption = Array.from(modelSelect.options).find((option) => /phụ tùng|kỹ thuật/i.test(option.text));
    modelSelect.innerHTML = '<option value="">Chọn model hoặc dịch vụ</option>'
      + products.map((product) => `<option>${safe(product.name)}</option>`).join("")
      + (serviceOption ? `<option>${safe(serviceOption.text)}</option>` : "");
  }
  const status = document.querySelector("#form-status");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!site.email) {
      status.textContent = "Vui lòng cập nhật email nhận yêu cầu trong data/site.json trước khi sử dụng biểu mẫu.";
      return;
    }
    const fields = new FormData(form);
    const subject = `Yêu cầu tư vấn máy xúc Hyundai${fields.get("model") ? ` — ${fields.get("model")}` : ""}`;
    const body = [
      `Người liên hệ: ${fields.get("name")}`,
      `Điện thoại: ${fields.get("phone")}`,
      `Email: ${fields.get("email") || "Chưa cung cấp"}`,
      `Model/Dịch vụ: ${fields.get("model") || "Chưa chọn"}`,
      `Nội dung: ${fields.get("message") || "Chưa cung cấp"}`
    ].join("\n");
    window.location.href = `mailto:${encodeURIComponent(site.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = "Đã mở ứng dụng email để gửi yêu cầu. Thông tin không được lưu trên website.";
  });
}

function setupScrollReveal() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = document.querySelectorAll(
    "main > section:not(.hero):not(.contact-banner), .category-card, .product-card, .service-grid > *, .news-grid article, .faq-list details, .article-body > *, .article-aside"
  );
  if (reduceMotion || !("IntersectionObserver" in window) || !targets.length) return;

  targets.forEach((target) => target.classList.add("scroll-reveal"));
  document.documentElement.classList.add("reveal-enabled");
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

  targets.forEach((target) => {
    const index = Array.from(target.parentElement.children).indexOf(target);
    target.style.setProperty("--reveal-delay", `${Math.min(index * 75, 300)}ms`);
    observer.observe(target);
  });
}

async function init() {
  document.querySelectorAll("[data-year]").forEach((node) => node.textContent = new Date().getFullYear());
  try {
    const [productsResponse, siteResponse] = await Promise.all([fetch(PRODUCTS_URL), fetch(SITE_URL)]);
    if (!productsResponse.ok || !siteResponse.ok) throw new Error("Không tải được dữ liệu website");
    const [products, site] = await Promise.all([productsResponse.json(), siteResponse.json()]);
    setContactLinks(site);
    setupContactForm(site, products);
    document.querySelectorAll('[data-product-grid="featured"]').forEach((grid) => {
      const featured = products.filter((product) => product.featured).slice(0, 4);
      grid.innerHTML = featured.map(productCard).join("");
    });
    setupCategoryCards(products);
    setupCatalog(products);
    setupProductDetail(products);
    setupScrollReveal();
  } catch (error) {
    document.querySelectorAll("[data-product-grid]").forEach((grid) => grid.innerHTML = '<div class="empty-state">Không tải được danh mục. Hãy kiểm tra dữ liệu trong thư mục data/.</div>');
    const detail = document.querySelector("#product-detail");
    if (detail) detail.innerHTML = '<div class="empty-state">Không tải được dữ liệu sản phẩm.</div>';
    console.error(error);
  }
}

init();
