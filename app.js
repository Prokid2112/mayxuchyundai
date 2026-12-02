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
      <span class="product-image-arrow">↗</span>
    </a>
    <div class="product-card-content">
      <div class="product-category">${safe(product.categoryLabel)}</div>
      <h3><a href="/product.html?id=${encodeURIComponent(product.id)}">${safe(product.name)}</a></h3>
      <div class="product-specs"><span><small>DUNG TÍCH GẦU</small><b>${safe(product.bucket)}</b></span><span><small>TRỌNG LƯỢNG</small><b>${safe(product.weight)}</b></span></div>
      <div class="product-card-bottom"><strong>Liên hệ báo giá</strong><a href="/product.html?id=${encodeURIComponent(product.id)}" aria-label="Chi tiết ${safe(product.model)}">Chi tiết <b>↗</b></a></div>
    </div>
  </article>`;

function setContactLinks(site) {
  const channels = {
    phone: { value: site.phone, href: site.phone ? `tel:${site.phone.replace(/[^\d+]/g, "")}` : "", label: "Gọi điện", mark: "☎" },
    email: { value: site.email, href: site.email ? `mailto:${site.email}` : "", label: "Gửi email", mark: "✉" },
    zaloUrl: { value: site.zaloUrl, href: site.zaloUrl, label: "Nhắn Zalo", mark: "Z" },
    messengerUrl: { value: site.messengerUrl, href: site.messengerUrl, label: "Messenger", mark: "M" }
  };

  document.querySelectorAll("[data-contact]").forEach((link) => {
    const channel = channels[link.dataset.contact];
    if (!channel || !channel.href) {
      link.hidden = true;
      return;
    }
    link.href = channel.href;
    if (channel.href.startsWith("http")) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    if (channel.value && link.dataset.contact === "phone") link.textContent = `Gọi tư vấn · ${channel.value}`;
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

function setupCatalog(products) {
  const query = document.querySelector("#product-search");
  const filter = document.querySelector("#category-filter");
  const count = document.querySelector("#product-count");
  const grid = document.querySelector('[data-product-grid="all"]');
  if (!grid) return;

  const params = new URLSearchParams(window.location.search);
  if (["crawler", "wheeled", "mini"].includes(params.get("category"))) filter.value = params.get("category");

  const update = () => {
    const term = (query.value || "").trim().toLocaleLowerCase("vi");
    const category = filter.value;
    const matched = products.filter((product) => {
      const text = `${product.name} ${product.model} ${product.categoryLabel}`.toLocaleLowerCase("vi");
      return (!term || text.includes(term)) && (category === "all" || product.category === category);
    });
    grid.innerHTML = matched.length ? matched.map(productCard).join("") : "";
    count.textContent = `${matched.length} mẫu máy xúc`;
    document.querySelector("#empty-results").hidden = matched.length > 0;
  };
  query.addEventListener("input", update);
  filter.addEventListener("change", update);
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
  host.innerHTML = `
    <div class="product-detail-grid">
      <div class="detail-visual"><img src="${safe(product.image)}" alt="Ảnh tham khảo máy xúc Hyundai"><span>ẢNH THAM KHẢO · HYUNDAI</span></div>
      <div class="detail-copy"><div class="eyebrow"><span></span> ${safe(product.categoryLabel)}</div><div class="detail-model">MODEL / ${safe(product.model)}</div><h1>${safe(product.name)}</h1><p class="detail-description">${safe(product.description)}</p><div class="detail-price"><span>GIÁ BÁN</span><b>Liên hệ báo giá</b></div>
        <div class="detail-spec-grid"><div><small>DUNG TÍCH GẦU</small><b>${safe(product.bucket)}</b></div><div><small>TRỌNG LƯỢNG VẬN HÀNH</small><b>${safe(product.weight)}</b></div><div><small>CÔNG SUẤT</small><b>${safe(product.power)}</b></div><div><small>LOẠI MÁY</small><b>${safe(product.categoryLabel)}</b></div></div>
        <div class="detail-actions"><a class="button button-dark" href="/contact.html">Hỏi giá sản phẩm <span>↗</span></a><a class="text-link" href="/products.html">← Trở lại danh mục</a></div>
        <p class="data-disclaimer">Ảnh minh họa. Thông số hiển thị là thông tin tham khảo; cấu hình có thể khác theo model và phiên bản. Vui lòng xác nhận trước khi đặt mua.</p>
      </div>
    </div>`;
}

async function init() {
  document.querySelectorAll("[data-year]").forEach((node) => node.textContent = new Date().getFullYear());
  try {
    const [productsResponse, siteResponse] = await Promise.all([fetch(PRODUCTS_URL), fetch(SITE_URL)]);
    if (!productsResponse.ok || !siteResponse.ok) throw new Error("Không tải được dữ liệu website");
    const [products, site] = await Promise.all([productsResponse.json(), siteResponse.json()]);
    setContactLinks(site);
    document.querySelectorAll('[data-product-grid="featured"]').forEach((grid) => {
      const featured = products.filter((product) => product.featured).slice(0, 4);
      grid.innerHTML = featured.map(productCard).join("");
    });
    setupCatalog(products);
    setupProductDetail(products);
  } catch (error) {
    document.querySelectorAll("[data-product-grid]").forEach((grid) => grid.innerHTML = '<div class="empty-state">Không tải được danh mục. Hãy kiểm tra dữ liệu trong thư mục data/.</div>');
    const detail = document.querySelector("#product-detail");
    if (detail) detail.innerHTML = '<div class="empty-state">Không tải được dữ liệu sản phẩm.</div>';
    console.error(error);
  }
}

init();
