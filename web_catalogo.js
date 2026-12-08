(function () {
  const cfg = window.CATALOGO_CONFIG;
  const galeriaItems = window.GALERIA_TRABAJOS || [];
  const kitsItems = window.KITS_CATALOGO || [];
  const fotoAjustes = window.FOTO_AJUSTES || {};
  const SVG_NS = "http://www.w3.org/2000/svg";
  const STORAGE_KEY = "catalogo_navidad_carrito_v3";
  const ORDER_ID_KEY = "catalogo_navidad_cmd_id_v1";
  const ORDER_SEQ_KEY = "catalogo_navidad_cmd_seq_v1";
  // URL base del Dashboard de Mina en producción (Railway)
  const DASHBOARD_API_BASE = (cfg && cfg.negocio && cfg.negocio.dashboardApiUrl) || "https://dashboardmina.up.railway.app";

  let cart = loadCart();
  let orderId = "";
  const variantState = {}; // { [prodId]: { optionId } }

  async function fetchNextOrderIdFromDashboard() {
    if (!DASHBOARD_API_BASE) return;
    try {
      const res = await fetch(`${DASHBOARD_API_BASE.replace(/\/$/, "")}/api/pedidos/siguiente-cotizacion`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.siguienteFolio) {
        orderId = data.siguienteFolio;
        refreshDrawerAndBar();
      }
    } catch (err) {
      console.warn("No se pudo obtener el siguiente folio del Dashboard:", err);
    }
  }

  function regenerateOrderId() {
    fetchNextOrderIdFromDashboard();
  }

  // Consultar consecutivo real al abrir el catálogo
  setTimeout(fetchNextOrderIdFromDashboard, 100);

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch {}
  }

  function money(val) {
    return "$" + Math.round(Number(val || 0)).toLocaleString("es-MX", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const productsById = {};
  function registerProduct(p) {
    if (!p || !p.id) return;
    productsById[p.id] = p;
    if (!variantState[p.id]) {
      variantState[p.id] = {
        optionId: p.opciones && p.opciones.length ? p.opciones[0].id : ""
      };
    }
  }

  cfg.secciones.forEach(sec => {
    (sec.productos || []).forEach(registerProduct);
  });

  // Registrar kits dinamicos para poder cotizarlos en carrito y PDF
  kitsItems.forEach((kit, idx) => {
    registerProduct({
      id: `kit-img-${idx + 1}`,
      nombre: kit.titulo || `Kit Navideño ${idx + 1}`,
      precio: 0,
      porCotizar: true,
      tamanoProducto: "",
      tamanoDiseno: "",
      materialDiseno: "Kit personalizado"
    });
  });

  function getActiveOption(p) {
    if (!p || !p.opciones || !p.opciones.length) return null;
    const selId = variantState[p.id]?.optionId;
    return p.opciones.find(o => o.id === selId) || p.opciones[0];
  }

  function getResolvedProduct(p) {
    const opt = getActiveOption(p);
    if (!opt) {
      return {
        key: p.id,
        id: p.id,
        nombre: p.nombre,
        displayNombre: p.nombre,
        precio: Number(p.precio || 0),
        porCotizar: Boolean(p.porCotizar),
        tamanoProducto: p.tamanoProducto || "",
        tamanoDiseno: p.tamanoDiseno || "",
        materialDiseno: p.materialDiseno || "",
        optionLabel: ""
      };
    }
    return {
      key: `${p.id}__${opt.id}`,
      id: p.id,
      nombre: p.nombre,
      displayNombre: `${p.nombre} (${opt.label})`,
      precio: Number(opt.precio || 0),
      porCotizar: Boolean(p.porCotizar),
      tamanoProducto: opt.tamanoProducto || p.tamanoProducto || "",
      tamanoDiseno: opt.tamanoDiseno || p.tamanoDiseno || "",
      materialDiseno: opt.materialDiseno || p.materialDiseno || "",
      optionLabel: opt.label
    };
  }

  function getActiveVariantQty(prodId) {
    const p = productsById[prodId];
    if (!p) return 0;
    const res = getResolvedProduct(p);
    const found = cart.find(i => i.key === res.key);
    return found ? found.qty : 0;
  }

  function addToCart(prodId) {
    const p = productsById[prodId];
    if (!p) return;
    const res = getResolvedProduct(p);
    const existing = cart.find(i => i.key === res.key);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        key: res.key,
        id: res.id,
        nombre: res.displayNombre,
        precio: res.precio,
        porCotizar: res.porCotizar,
        tamanoProducto: res.tamanoProducto,
        tamanoDiseno: res.tamanoDiseno,
        materialDiseno: res.materialDiseno,
        nota: "",
        qty: 1
      });
    }
    saveCart();
    refreshAllUI();
    showToast(`Agregado: ${res.displayNombre}`);
  }

  function changeProdQty(prodId, delta) {
    const p = productsById[prodId];
    if (!p) return;
    const res = getResolvedProduct(p);
    const idx = cart.findIndex(i => i.key === res.key);
    if (idx === -1 && delta > 0) return addToCart(prodId);
    if (idx !== -1) {
      cart[idx].qty += delta;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
      saveCart();
      refreshAllUI();
    }
  }

  function changeCartItemQty(key, delta) {
    const idx = cart.findIndex(i => i.key === key);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart();
    refreshAllUI();
  }

  function removeCartItem(key) {
    cart = cart.filter(i => i.key !== key);
    saveCart();
    refreshAllUI();
  }

  function updateCartItemNote(key, nota) {
    const item = cart.find(i => i.key === key);
    if (item) {
      item.nota = nota;
      saveCart();
    }
  }

  function calcTotals() {
    const totalItems = cart.reduce((s, i) => s + i.qty, 0);
    const subtotal = cart.reduce((s, i) => s + i.precio * i.qty, 0);
    const hasPorCotizar = cart.some(i => i.porCotizar);
    const gratisDesde = Number(cfg.negocio.envioGratisDesde || 999);
    const envioRegular = Number(cfg.negocio.costoEnvioRegular || 180);
    const envio = subtotal === 0 ? 0 : (subtotal >= gratisDesde ? 0 : envioRegular);
    return {
      totalItems,
      subtotal,
      envio,
      hasPorCotizar,
      faltanteGratis: Math.max(0, gratisDesde - subtotal),
      gratisDesde
    };
  }

  function buildQuotePDFBlob() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      throw new Error("No se cargó la librería jsPDF.");
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "letter" });
    const t = calcTotals();
    const clientName = (document.getElementById("client-name")?.value || "").trim();
    const clientNotes = (document.getElementById("client-notes")?.value || "").trim();
    const fecha = new Date().toLocaleString("es-MX", {
      dateStyle: "medium",
      timeStyle: "short"
    });

    doc.setFillColor(208, 60, 60);
    doc.rect(0, 0, 216, 30, "F");
    doc.setFillColor(36, 115, 78);
    doc.rect(0, 30, 216, 4, "F");

    doc.setTextColor(255, 251, 245);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("CATÁLOGO NAVIDEÑO · COTIZACIÓN", 14, 14);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`${cfg.negocio.marcaHandle}  |  WhatsApp: ${cfg.negocio.whatsappDisplay || "56 4933 2433"}`, 14, 22);

    doc.setFillColor(255, 251, 245);
    doc.roundedRect(148, 7, 54, 17, 3, 3, "F");
    doc.setTextColor(36, 115, 78);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("NÚMERO DE PEDIDO", 175, 12.5, { align: "center" });
    doc.setTextColor(208, 60, 60);
    doc.setFontSize(11);
    doc.text(orderId, 175, 19.5, { align: "center" });

    let y = 43;
    doc.setTextColor(73, 47, 36);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text(`Fecha: ${fecha}`, 14, y);
    const clientPhone = (document.getElementById("client-phone")?.value || "").trim();
    if (clientName) {
      y += 5.5;
      doc.text(`Cliente: ${clientName}`, 14, y);
    }
    if (clientPhone) {
      y += 5.5;
      doc.text(`Teléfono / WhatsApp: ${clientPhone}`, 14, y);
    }
    if (clientNotes) {
      y += 5.5;
      doc.setFont("helvetica", "normal");
      doc.text(`Ciudad / Comentarios: ${clientNotes}`, 14, y);
    }

    y += 8;
    doc.setFillColor(238, 245, 238);
    doc.rect(14, y, 188, 8, "F");
    doc.setTextColor(36, 115, 78);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Cant.", 17, y + 5.5);
    doc.text("Producto y especificaciones", 32, y + 5.5);
    doc.text("Unitario", 154, y + 5.5, { align: "right" });
    doc.text("Subtotal", 198, y + 5.5, { align: "right" });
    y += 11;

    cart.forEach((item, idx) => {
      const specs = [];
      if (item.tamanoProducto) specs.push(`Tamaño: ${item.tamanoProducto}`);
      if (item.tamanoDiseno) specs.push(`Diseño: ${item.tamanoDiseno}`);
      if (item.materialDiseno) specs.push(`Material: ${item.materialDiseno}`);
      if (item.nota && item.nota.trim()) specs.push(`Nota: ${item.nota.trim()}`);

      const specLine = specs.join(" · ");
      const wrappedSpecs = specLine ? doc.splitTextToSize(specLine, 102) : [];
      const rowH = 7 + wrappedSpecs.length * 4.2 + 2;

      if (y + rowH > 246) {
        doc.addPage();
        y = 18;
      }

      if (idx % 2 === 1) {
        doc.setFillColor(252, 248, 243);
        doc.rect(14, y - 4, 188, rowH, "F");
      }

      doc.setTextColor(73, 47, 36);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(`${item.qty}`, 20, y + 1, { align: "center" });
      doc.text(item.nombre, 32, y + 1);

      const unitStr = item.porCotizar ? "Por cotizar" : money(item.precio);
      const subStr = item.porCotizar ? "Por cotizar" : money(item.precio * item.qty);
      doc.setFont("helvetica", "normal");
      doc.text(unitStr, 154, y + 1, { align: "right" });
      doc.setFont("helvetica", "bold");
      doc.setTextColor(208, 60, 60);
      doc.text(subStr, 198, y + 1, { align: "right" });

      if (wrappedSpecs.length) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.2);
        doc.setTextColor(110, 88, 76);
        doc.text(wrappedSpecs, 32, y + 5.5);
      }

      y += rowH;
    });

    if (y > 238) {
      doc.addPage();
      y = 20;
    }
    y += 4;
    doc.setDrawColor(208, 60, 60);
    doc.setLineWidth(0.5);
    doc.line(14, y, 202, y);
    y += 8;

    doc.setFillColor(255, 251, 245);
    doc.setDrawColor(36, 115, 78);
    doc.roundedRect(116, y - 4, 86, 20, 3, 3, "FD");
    doc.setTextColor(73, 47, 36);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("SUBTOTAL PRODUCTOS:", 121, y + 4);
    doc.setTextColor(208, 60, 60);
    doc.setFontSize(14);
    doc.text(money(t.subtotal), 198, y + 4.5, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(36, 115, 78);
    doc.text("Costo sujeto a confirmación final y envío.", 121, y + 11.5);

    if (t.hasPorCotizar) {
      doc.setTextColor(180, 60, 60);
      doc.text("* Incluye artículo(s) marcados como 'Por cotizar'.", 14, y + 4);
    }

    doc.setFontSize(8.5);
    doc.setTextColor(125, 94, 80);
    doc.text(
      `Envía este PDF por WhatsApp al ${cfg.negocio.whatsappDisplay || "56 4933 2433"} mencionando tu pedido ${orderId}.`,
      108,
      268,
      { align: "center" }
    );

    return {
      blob: doc.output("blob"),
      filename: `Cotizacion_${orderId}.pdf`
    };
  }

  function buildWhatsappText() {
    return `¡Hola Mina! ¿Podemos ver los detalles de mi cotización #${orderId}? \u2728`;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  async function syncQuoteWithDashboard(clienteNombre, clienteTelefono) {
    if (!DASHBOARD_API_BASE || !cart.length) return null;
    try {
      const totals = calcTotals();
      const payload = {
        cliente: clienteNombre || "Cliente Catálogo Navidad",
        telefono: clienteTelefono || "",
        envio: totals.envio || 0,
        notas: "Cotización generada desde Catálogo Navideño",
        productos: cart.map((item) => ({
          nombre: item.nombre || "Producto",
          detalle: item.variante || item.detalle || "",
          cantidad: Number(item.qty) || 1,
          precioUnitario: item.porCotizar ? 0 : (Number(item.precio) || 0),
          porCotizar: Boolean(item.porCotizar)
        }))
      };
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`${DASHBOARD_API_BASE.replace(/\/$/, "")}/api/pedidos/cotizacion-catalogo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      if (data && data.folio) {
        orderId = data.folio;
        return data.folio;
      }
    } catch (err) {
      console.warn("No se pudo sincronizar con el Dashboard:", err);
    }
    return null;
  }

  async function handlePdfAndWhatsapp(mode = "direct") {
    if (!cart.length) return;

    const nameInput = document.getElementById("client-name");
    const phoneInput = document.getElementById("client-phone");
    const clienteNombre = (nameInput?.value || "").trim();
    const clienteTelefono = (phoneInput?.value || "").trim();

    if (!clienteNombre) {
      openDrawer();
      showToast("Por favor ingresa tu nombre antes de enviar tu cotización");
      nameInput?.focus();
      return;
    }
    if (!clienteTelefono) {
      openDrawer();
      showToast("Por favor compártenos tu número de teléfono para contactarte");
      phoneInput?.focus();
      return;
    }

    // En computadora, abrir pestaña nueva ANTES del await para que el navegador no bloquee el popup
    const willUseNativeShare = mode === "share" && typeof navigator !== "undefined" && Boolean(navigator.canShare);
    let waTab = null;
    if (mode !== "pdf" && !willUseNativeShare) {
      waTab = window.open("about:blank", "_blank");
    }

    await syncQuoteWithDashboard(clienteNombre, clienteTelefono);
    if (!orderId) orderId = "CMD-001";

    let pdfData;
    try {
      pdfData = buildQuotePDFBlob();
    } catch (err) {
      if (waTab && !waTab.closed) waTab.close();
      showToast("Error generando el PDF");
      console.error(err);
      return;
    }

    if (mode === "pdf") {
      downloadBlob(pdfData.blob, pdfData.filename);
      showToast(`Descargado: ${pdfData.filename}`);
      regenerateOrderId();
      refreshDrawerAndBar();
      return;
    }

    const msgText = buildWhatsappText();

    if (mode === "share") {
      const file = new File([pdfData.blob], pdfData.filename, { type: "application/pdf" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: `Cotización ${orderId}`,
            text: msgText
          });
          showToast(`Cotización ${orderId} compartida`);
          regenerateOrderId();
          refreshDrawerAndBar();
          return;
        } catch (e) {
          if (e && e.name === "AbortError") return;
        }
      }
    }

    downloadBlob(pdfData.blob, pdfData.filename);
    const phone = String(cfg.negocio.whatsappNumero || "525649332433").replace(/\D/g, "");
    const text = encodeURIComponent(msgText);
    const url = `https://wa.me/${phone}?text=${text}`;
    showToast(`PDF ${orderId} descargado. Abriendo WhatsApp en nueva pestaña...`);
    regenerateOrderId();
    refreshDrawerAndBar();
    if (waTab && !waTab.closed) {
      waTab.location.href = url;
    } else {
      window.open(url, "_blank", "noopener");
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function openLightbox(src, caption) {
    const modal = document.getElementById("lightbox-modal");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-caption");
    if (!modal || !img) return;
    img.src = src;
    img.alt = caption || "";
    if (cap) cap.textContent = caption || "";
    modal.classList.add("open");
  }

  function closeLightbox() {
    document.getElementById("lightbox-modal")?.classList.remove("open");
  }

  function getImgAdjust(id, defaultSrc) {
    const a = fotoAjustes[id] || fotoAjustes[defaultSrc];
    const src = (a && a.imagen) ? a.imagen : defaultSrc;
    const titulo = (a && typeof a.titulo === "string") ? a.titulo.trim() : "";
    if (!a || a.widthPct == null) return { src, titulo, cropped: false, style: "" };
    const wPct = Math.max(20, Math.min(100, Number(a.widthPct || 100)));
    const lPct = Number(a.leftPct || 0);
    const tPct = Number(a.topPct || 0);
    const imgWidthPct = (100 / wPct) * 100;
    const style = `width: ${imgWidthPct.toFixed(2)}%; transform: translate(-${lPct.toFixed(2)}%, -${tPct.toFixed(2)}%);`;
    return { src, titulo, cropped: true, style };
  }

  function renderPhotoBox(p, heightCss = "46mm") {
    const adj = getImgAdjust(p.id, p.imagen);
    if (adj.src) {
      const cls = adj.cropped ? "foto-real-cropped" : (p.esRecorte ? "foto-real contain" : "foto-real");
      return `
        <div class="foto-studio-box" style="height:${heightCss};" data-zoom-src="${esc(adj.src)}" data-zoom-caption="${esc(p.nombre)} · Imagen de referencia">
          <img class="${cls}" src="${esc(adj.src)}" alt="${esc(p.nombre)}" style="${adj.style}" loading="lazy" />
        </div>`;
    }
    return `
      <div class="foto-slot" style="height:${heightCss}; padding:3mm;">
        <span class="foto-slot-label" style="font-size:8.5pt;">📷 ${esc(p.placeholder || p.nombre)}</span>
        <span class="foto-slot-sub" style="font-size:7pt;">Espacio para foto</span>
      </div>`;
  }

  function renderSpecsPills(p) {
    const res = getResolvedProduct(p);
    const pills = [];
    if (res.tamanoProducto) {
      pills.push(`<span class="spec-pill">Tamaño: ${esc(res.tamanoProducto)}</span>`);
    }
    if (res.tamanoDiseno) {
      pills.push(`<span class="spec-pill">Diseño: ${esc(res.tamanoDiseno)}</span>`);
    }
    if (res.materialDiseno) {
      pills.push(`<span class="spec-pill mat">Material: ${esc(res.materialDiseno)}</span>`);
    }
    if (!pills.length) {
      return "";
    }
    return `<div class="prod-specs" data-specs-host="${esc(p.id)}">${pills.join("")}</div>`;
  }

  function renderOptionsPills(p) {
    if (!p.opciones || !p.opciones.length) return "";
    const activeId = getActiveOption(p)?.id;
    return `
      <div class="prod-options" data-option-group="${esc(p.id)}">
        ${p.opciones.map(opt => `
          <button type="button"
            class="option-pill ${opt.id === activeId ? "selected" : ""}"
            data-select-option="${esc(p.id)}"
            data-option-id="${esc(opt.id)}">
            ${esc(opt.label)} · ${money(opt.precio)}
          </button>`).join("")}
      </div>`;
  }

  function renderActionControl(prodId, btnVariant = "verde") {
    return `<div class="prod-action-host" data-prod-action="${esc(prodId)}" data-btn-variant="${btnVariant}"></div>`;
  }

  function renderProductCard(p, rayitaTipo = "bicolor", isWide = false) {
    const res = getResolvedProduct(p);
    const priceDisplay = res.porCotizar ? "Por cotizar" : money(res.precio);
    const slotH = isWide ? "45mm" : "44mm";
    const refText = cfg.negocio.leyendaReferencia || "Imagen de referencia · Todo es 100% personalizable";

    const photoArea = `
      <div style="display:flex; flex-direction:column; gap:1.5mm;">
        ${renderPhotoBox(p, slotH)}
        <div class="prod-ref-caption">✶ ${esc(refText)}</div>
      </div>`;

    const infoBlock = `
      <div style="display:flex; flex-direction:column; justify-content:space-between; gap:2mm; flex:1;">
        <div>
          <h3 class="font-display" style="font-size:12pt; color:var(--cafe); line-height:1.15; font-weight:700;">${esc(p.nombre)}</h3>
          ${renderOptionsPills(p)}
          ${renderSpecsPills(p)}
        </div>
        <div class="prod-price-row">
          <div class="prod-subtotal" data-price-host="${esc(p.id)}">
            <small>Subtotal</small>
            ${priceDisplay}
          </div>
          <div class="prod-actions" style="margin-top:0;">
            ${renderActionControl(p.id, "verde")}
          </div>
        </div>
      </div>`;

    if (isWide) {
      return `
        <article class="prod-card cat-card-wide" data-rayitas="${rayitaTipo}">
          <div class="prod-card-inner">
            <div class="cat-card-body">
              ${photoArea}
              ${infoBlock}
            </div>
          </div>
        </article>`;
    }

    return `
      <article class="prod-card" data-rayitas="${rayitaTipo}">
        <div class="prod-card-inner">
          ${photoArea}
          ${infoBlock}
        </div>
      </article>`;
  }

  function renderCatalogGridSection(sec, pageIndex) {
    const numPill = `<span class="page-num-pill">Pág. ${pageIndex + 1} · ${esc(sec.categoria)}</span>`;
    const count = sec.productos.length;
    const isOdd = count % 2 === 1;
    const tema = sec.tema || "rayitas-rojas";

    let pageCls = "bg-rojo";
    let starsHtml = `<div class="deco-layer" data-stars="red"></div>`;
    let titleCol = "var(--crema)";
    let subCol = "rgba(255,251,245,0.92)";
    let notaCol = "var(--crema)";
    let extraDecor = "";
    let hasCenefa = false;
    let rayitaTipo = "bicolor";

    if (tema === "marco-verde") {
      pageCls = "bg-verde";
      starsHtml = `<div class="deco-layer" data-stars="green"></div>`;
      hasCenefa = true;
      extraDecor = `<div class="cenefa-rayitas"></div>`;
      rayitaTipo = "rojo";
    } else if (tema === "onda-rojo") {
      pageCls = "bg-crema";
      starsHtml = `<div class="deco-layer" data-stars="cream"></div>`;
      titleCol = "var(--rojo)";
      subCol = "var(--cafe-suave)";
      notaCol = "var(--rojo)";
      extraDecor = `
        <svg viewBox="0 0 600 70" preserveAspectRatio="none" style="position:absolute;bottom:0;left:0;width:100%;height:16mm;z-index:1;">
          <path d="M0,70 L600,70 L600,38 Q550,8 500,36 Q450,10 400,38 Q350,5 300,36 Q250,10 200,38 Q150,5 100,36 Q50,10 0,38 Z" fill="#D03C3C"/>
        </svg>`;
      rayitaTipo = "bicolor";
    } else if (tema === "onda-verde") {
      pageCls = "bg-crema";
      starsHtml = `<div class="deco-layer" data-stars="cream-green"></div>`;
      titleCol = "var(--verde)";
      subCol = "var(--cafe-suave)";
      notaCol = "var(--verde)";
      extraDecor = `
        <svg viewBox="0 0 600 70" preserveAspectRatio="none" style="position:absolute;top:0;left:0;width:100%;height:14mm;z-index:1;">
          <path d="M0,0 L600,0 L600,32 Q550,62 500,34 Q450,60 400,32 Q350,65 300,34 Q250,60 200,32 Q150,65 100,34 Q50,60 0,32 Z" fill="#24734E"/>
        </svg>`;
      hasCenefa = true;
      extraDecor += `<div class="cenefa-rayitas"></div>`;
      rayitaTipo = "verde";
    } else if (tema === "rayas-suaves") {
      pageCls = "bg-rayas-suaves-verde";
      starsHtml = "";
      titleCol = "var(--rojo)";
      subCol = "var(--verde)";
      notaCol = "var(--rojo)";
      rayitaTipo = "rojo";
    }

    const headerTopPad = tema === "onda-verde" ? "margin-top:8mm;" : "";

    return `
      <section id="${esc(sec.id)}" class="page ${pageCls}" data-section-id="${esc(sec.id)}" data-nav-group="${esc(sec.categoria)}">
        ${numPill}
        ${starsHtml}
        ${extraDecor}
        <div class="cat-page-inner ${hasCenefa ? "has-cenefa" : ""}">
          <div class="cat-header" style="${headerTopPad}">
            <div>
              <span class="cat-badge">${esc(sec.categoria)}</span>
              <h2 class="cat-title" style="color:${titleCol};">${esc(sec.tituloPagina)}</h2>
              <p class="cat-subtitle" style="color:${subCol};">${esc(sec.subtituloPagina)}</p>
            </div>
          </div>

          <div class="cat-grid">
            ${sec.productos.map((p, idx) => renderProductCard(p, rayitaTipo, isOdd && idx === count - 1)).join("")}
          </div>

          <div class="nota-personalizable" style="color:${notaCol};">
            <span style="font-size:12pt;">✶</span>
            <span>${esc(sec.nota)}</span>
          </div>
        </div>
      </section>`;
  }

  function renderKitsSection(sec, pageIndex) {
    const numPill = `<span class="page-num-pill">Pág. ${pageIndex + 1} · Kits</span>`;
    const hasItems = kitsItems.length > 0;

    const bodyHtml = hasItems
      ? `
        <div class="cat-grid">
          ${kitsItems.map((kit, idx) => {
            const kitId = kit.imagen;
            const kitName = kit.titulo || `Kit ${idx + 1}`;
            const adj = getImgAdjust(kitId, kit.imagen);
            return `
              <article class="prod-card" data-rayitas="bicolor">
                <div class="prod-card-inner">
                  <div style="display:flex; flex-direction:column; gap:1.5mm;">
                    <div class="foto-studio-box" style="height:54mm;" data-zoom-src="${esc(adj.src)}" data-zoom-caption="${esc(kitName)} · Costo según lo que elijas">
                      <img class="${adj.cropped ? "foto-real-cropped" : "foto-real"}" src="${esc(adj.src)}" alt="${esc(kitName)}" style="${adj.style}" loading="lazy" />
                    </div>
                    <div class="prod-ref-caption">✶ Imagen de referencia · Todo es 100% personalizable</div>
                  </div>
                  <div style="display:flex; flex-direction:column; gap:2mm;">
                    <h3 class="font-display" style="font-size:12pt; color:var(--cafe); font-weight:700;">${esc(kitName)}</h3>
                    <div class="prod-price-row">
                      <div class="prod-subtotal" style="font-size:12.5pt;">
                        <small>Costo según selección</small>
                        Por cotizar
                      </div>
                      <div class="prod-actions" style="margin-top:0;">
                        ${renderActionControl(kitId, "rojo")}
                      </div>
                    </div>
                  </div>
                </div>
              </article>`;
          }).join("")}
        </div>`
      : `
        <div class="cat-grid">
          ${[1, 2, 3, 4].map(n => `
            <article class="prod-card" data-rayitas="bicolor">
              <div class="prod-card-inner">
                <div class="foto-slot" style="height:48mm;">
                  <span class="foto-slot-label" style="font-size:9pt;">🎁 Foto Kit ${n}</span>
                  <span class="foto-slot-sub" style="font-size:7pt;">assets/kits/</span>
                </div>
                <div class="prod-ref-caption">✶ Imagen de referencia · Todo es 100% personalizable</div>
                <div class="prod-price-row">
                  <div class="prod-subtotal" style="font-size:12pt;">
                    <small>Según productos a elegir</small>
                    Por cotizar
                  </div>
                </div>
              </div>
            </article>`).join("")}
        </div>
        <div class="galeria-empty-box">
          <strong style="color:var(--rojo);">¿Cómo agregar las imágenes de tus Kits?</strong>
          <p style="font-size:9.5pt; margin-top:3px; line-height:1.4;">
            Guarda las fotos de tus kits dentro de <code>assets/kits/</code> y haz doble clic en <code>actualizar_galeria.bat</code> (o avísame para cargarlas). Cada kit aparecerá con su foto y botón para cotizarlo según lo que elija el cliente.
          </p>
        </div>`;

    return `
      <section id="${esc(sec.id)}" class="page bg-crema" data-section-id="${esc(sec.id)}" data-nav-group="Kits">
        ${numPill}
        <div class="deco-layer" data-stars="cream"></div>
        <svg viewBox="0 0 600 70" preserveAspectRatio="none" style="position:absolute;bottom:0;left:0;width:100%;height:15mm;z-index:1;">
          <path d="M0,70 L600,70 L600,38 Q550,8 500,36 Q450,10 400,38 Q350,5 300,36 Q250,10 200,38 Q150,5 100,36 Q50,10 0,38 Z" fill="#D03C3C"/>
        </svg>
        <div class="cat-page-inner" style="padding-bottom:22mm;">
          <div class="cat-header">
            <div>
              <span class="cat-badge">Armado a tu gusto</span>
              <h2 class="cat-title" style="color:var(--rojo);">${esc(sec.tituloPagina)}</h2>
              <p class="cat-subtitle" style="color:var(--cafe-suave);">${esc(sec.subtituloPagina)}</p>
            </div>
          </div>

          ${bodyHtml}

          <div class="nota-personalizable" style="color:var(--rojo);">
            <span style="font-size:12pt;">✶</span>
            <span>El costo se cotiza dependiendo de los productos que quieras incluir</span>
          </div>
        </div>
      </section>`;
  }

  function renderGaleriaSection(sec, pageIndex) {
    const numPill = `<span class="page-num-pill">Pág. ${pageIndex + 1} · Nuestro trabajo</span>`;
    const hasItems = galeriaItems.length > 0;

    const slidesHtml = hasItems
      ? galeriaItems.map((item, idx) => {
          const galId = item.imagen;
          const adj = getImgAdjust(galId, item.imagen);
          const captionText = adj.titulo || "";
          return `
            <div class="galeria-slide">
              ${captionText ? `<div class="galeria-slide-title">${esc(captionText)}</div>` : ""}
              <div class="galeria-card" data-rayitas="bicolor">
                <div style="position:relative; z-index:2; display:flex; flex-direction:column; gap:2mm;">
                  <div class="foto-studio-box" data-zoom-src="${esc(adj.src)}" data-zoom-caption="${esc(captionText)}">
                    <img class="${adj.cropped ? "foto-real-cropped" : "foto-real"}" src="${esc(adj.src)}" alt="${esc(captionText || "Nuestro trabajo")}" style="${adj.style}" loading="lazy" />
                  </div>
                </div>
              </div>
            </div>`;
        })
      : [1, 2, 3, 4, 5, 6].map(n => `
          <div class="galeria-slide">
            <div class="galeria-card" data-rayitas="bicolor">
              <div style="position:relative; z-index:2;">
                <div class="foto-slot" style="aspect-ratio:1/1; height:auto;">
                  <span class="foto-slot-label" style="font-size:9pt;">📷 Referencia Visual ${n}</span>
                  <span class="foto-slot-sub" style="font-size:7.5pt;">Sube fotos desde el Editor</span>
                </div>
              </div>
            </div>
          </div>`);

    const bodyHtml = `
      <div class="galeria-carousel" data-carousel="galeria" data-total="${slidesHtml.length}" data-index="0">
        <div class="galeria-viewport-wrap">
          <button type="button" class="galeria-arrow prev" data-carousel-prev aria-label="Anterior">‹</button>
          <div class="galeria-viewport">
            <div class="galeria-track">
              ${slidesHtml.join("")}
            </div>
          </div>
          <button type="button" class="galeria-arrow next" data-carousel-next aria-label="Siguiente">›</button>
        </div>
        <div class="galeria-dots">
          ${slidesHtml.map((_, idx) => `<button type="button" class="galeria-dot ${idx === 0 ? "active" : ""}" data-carousel-dot="${idx}" aria-label="Ir a foto ${idx + 1}"></button>`).join("")}
        </div>
      </div>`;

    return `
      <section id="${esc(sec.id)}" class="page bg-verde" data-section-id="${esc(sec.id)}" data-nav-group="Nuestro trabajo">
        ${numPill}
        <div class="deco-layer" data-stars="green"></div>
        <div class="cenefa-rayitas"></div>
        <div class="cat-page-inner has-cenefa">
          <div class="cat-header">
            <div>
              <span class="cat-badge" style="color:var(--verde);">Referencias Visuales</span>
              <h2 class="cat-title" style="color:var(--crema);">${esc(sec.tituloPagina)}</h2>
              <p class="cat-subtitle" style="color:rgba(255,251,245,0.92);">${esc(sec.subtituloPagina)}</p>
            </div>
          </div>

          ${bodyHtml}

          <div class="nota-personalizable" style="color:var(--crema);">
            <span style="font-size:12pt;">✶</span>
            <span>Toca cualquier foto para verla en tamaño completo</span>
          </div>
        </div>
      </section>`;
  }

  function renderSection(sec, pageIndex) {
    const numPill = `<span class="page-num-pill">Pág. ${pageIndex + 1} · ${esc(sec.menuLabel || sec.categoria)}</span>`;

    if (sec.plantilla === "catalogo-grid") return renderCatalogGridSection(sec, pageIndex);
    if (sec.plantilla === "kits") return renderKitsSection(sec, pageIndex);
    if (sec.plantilla === "galeria") return renderGaleriaSection(sec, pageIndex);

    if (sec.plantilla === "portada") {
      return `
        <section id="${esc(sec.id)}" class="page page-cover bg-rayas-rojo-blanco" data-section-id="${esc(sec.id)}" data-nav-group="Portada">
          ${numPill}
          <div class="p1-oval-wrap">
            <svg viewBox="0 0 420 560" style="width:100%;height:100%;overflow:visible;">
              <path d="M210,16 C228,8 242,20 260,18 C279,16 292,30 310,33 C328,36 338,54 353,62 C368,70 370,92 382,106 C394,120 388,142 396,160 C404,178 394,198 400,218 C406,238 394,258 398,279 C402,300 390,318 392,339 C394,360 378,376 376,396 C374,416 355,428 349,446 C343,464 322,472 312,487 C302,502 280,504 266,515 C252,526 230,522 210,530 C190,522 168,526 154,515 C140,504 118,502 108,487 C98,472 77,464 71,446 C65,428 46,416 44,396 C42,376 26,360 28,339 C30,318 18,300 22,279 C26,258 14,238 20,218 C26,198 16,178 24,160 C32,142 26,120 38,106 C50,92 52,70 67,62 C82,54 92,36 110,33 C128,30 141,16 160,18 C178,20 192,8 210,16 Z"
                    fill="#FFFBF5" stroke="#D03C3C" stroke-width="3.2" />
              <g data-star="68,165,24,#D03C3C"></g>
              <g data-star="330,395,24,#24734E"></g>
              <circle cx="88" cy="96" r="4.5" fill="#24734E"/>
              <circle cx="332" cy="158" r="4.5" fill="#D03C3C"/>
              <circle cx="96" cy="390" r="4.5" fill="#D03C3C"/>
              <circle cx="315" cy="458" r="4.5" fill="#24734E"/>
            </svg>
            <div style="position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:12mm 10mm;">
              <h1 class="font-display p1-title">Catálogo<br/>navideño</h1>
              <p style="margin-top:4mm; font-weight:700; font-size:9.5pt; letter-spacing:1.4px; text-transform:uppercase; color:var(--verde); text-align:center; line-height:1.45;">
                Edición Especial<br/>100% Personalizable
              </p>
              <a href="${esc(cfg.negocio.instagramUrl || 'https://www.instagram.com/minadesign_mx/')}" target="_blank" rel="noopener" style="margin-top:5mm; padding:2mm 6mm; border-radius:999px; background:var(--verde); color:var(--crema); font-family:'Shantell Sans',cursive; font-size:10.5pt; text-decoration:none; display:inline-flex; align-items:center; gap:6px;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                <span>${esc(cfg.negocio.marcaHandle)}</span>
              </a>
              <a href="#textiles" class="btn-add btn-rojo" style="margin-top:6mm; text-decoration:none;">
                Ver productos ↓
              </a>
            </div>
          </div>
          <img class="p1-pine-bow" src="./assets/decoraciones/pino_mono_blanco_rojo.png" alt="Pino y moño navideño" />
        </section>`;
    }

    if (sec.plantilla === "pasos") {
      return `
        <section id="${esc(sec.id)}" class="page bg-rojo" data-section-id="${esc(sec.id)}" data-nav-group="Cómo comprar">
          ${numPill}
          <div class="deco-layer" data-stars="red"></div>
          <div class="p2-sheet">
            <svg viewBox="0 0 520 760" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;z-index:1;">
              <path d="M22,18 Q130,8 260,16 Q390,24 498,16 Q510,200 504,380 Q498,560 506,742 Q380,750 260,740 Q140,730 16,744 Q8,560 15,380 Q22,200 22,18 Z" fill="#FFFBF5" />
              <rect x="28" y="28" width="464" height="704" rx="14" fill="none" stroke="#D03C3C" stroke-width="5.5" stroke-dasharray="2 16" stroke-linecap="round"/>
            </svg>
            <div style="position:relative; z-index:3;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-top:4mm;">
                <div style="padding-top:8mm;">
                  <h2 class="font-hand" style="font-size:28pt; color:var(--rojo); line-height:1.1;">Querid@ cliente:</h2>
                </div>
                <div style="width:48mm; margin-right:-4mm;" data-stamp="Gracias por tu compra|${esc(cfg.negocio.marcaHandle)}|#D03C3C"></div>
              </div>
              <p class="font-body" style="font-size:12.5pt; color:var(--rojo); line-height:1.45; margin-top:3mm; margin-bottom:10mm; max-width:132mm;">
                Es importante que leas los pasos para agendar tu compra y recibir tus regalos a tiempo para Navidad. ¡Gracias por tu preferencia!
              </p>
              ${sec.pasos.map((txt, idx) => {
                const isGreen = idx % 2 === 1;
                const col = isGreen ? "#24734E" : "#D03C3C";
                return `
                  <div style="display:flex; align-items:center; gap:6mm; margin-bottom:6mm;">
                    <div style="position:relative; width:18mm; height:22mm; flex-shrink:0; display:flex; align-items:flex-end; justify-content:center;">
                      <div data-bow-top="${col}" style="position:absolute;top:0;left:50%;transform:translateX(-50%);width:15mm;"></div>
                      <div style="width:16.5mm;height:16.5mm;border-radius:50%;background:${col};color:var(--crema);display:flex;align-items:center;justify-content:center;font-family:'Shantell Sans',cursive;font-weight:700;font-size:17pt;">${idx + 1}.</div>
                    </div>
                    <p class="font-body" style="font-size:12.5pt; color:var(--cafe); line-height:1.4;">${esc(txt)}</p>
                  </div>`;
              }).join("")}
              <p class="font-body" style="font-size:12pt; color:var(--verde); font-weight:600; line-height:1.45; margin-top:8mm;">
                Si tienes alguna duda puedes escribirnos por WhatsApp al <a href="https://wa.me/${esc(cfg.negocio.whatsappNumero || '525649332433')}" target="_blank" rel="noopener" style="color:var(--verde); text-decoration:underline; font-weight:800;">${esc(cfg.negocio.whatsappDisplay || "56 4933 2433")}</a>.
              </p>
            </div>
          </div>
        </section>`;
    }

    if (sec.plantilla === "envios") {
      return `
        <section id="${esc(sec.id)}" class="page bg-rojo" data-section-id="${esc(sec.id)}" data-nav-group="Envíos">
          ${numPill}
          <div class="content-layer" style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:18mm 22mm 34mm; text-align:center;">
            <svg viewBox="0 0 420 290" style="width:130mm; max-width:100%; margin-bottom:4mm;">
              <path d="M52,95 C44,82 28,88 32,102 C35,112 52,122 52,122 C52,122 68,110 68,98 C68,85 56,84 52,95 Z" fill="#EEF5EE" stroke="#8E2020" stroke-width="2.5"/>
              <path d="M68,205 C62,194 46,200 50,213 C53,222 68,230 68,230 C68,230 82,218 82,207 C82,195 72,194 68,205 Z" fill="#EEF5EE" stroke="#8E2020" stroke-width="2.5"/>
              <path d="M180,45 C173,33 158,40 162,53 C165,62 180,70 180,70 C180,70 194,58 194,47 C194,35 184,34 180,45 Z" fill="#EEF5EE" stroke="#8E2020" stroke-width="2.5"/>
              <path d="M342,165 C336,155 324,160 327,171 C330,178 342,186 342,186 C342,186 354,175 354,167 C354,157 346,156 342,165 Z" fill="#EEF5EE" stroke="#8E2020" stroke-width="2.5"/>
              <g transform="rotate(-7 125 145)">
                <rect x="78" y="34" width="96" height="218" rx="16" fill="#FFFBF5" stroke="#8E2020" stroke-width="3.5"/>
                <rect x="112" y="44" width="28" height="5" rx="2.5" fill="#8E2020"/>
                <path d="M90,74 L172,74 L186,105 Q174,115 162,105 Q150,115 138,105 Q126,115 114,105 Q102,115 90,105 Z" fill="#24734E" stroke="#8E2020" stroke-width="2.8"/>
                <path d="M112,74 L124,74 L132,107 L116,107 Z" fill="#FFFBF5"/>
                <path d="M144,74 L156,74 L164,107 L148,107 Z" fill="#FFFBF5"/>
              </g>
              <g transform="rotate(-7 220 185)">
                <rect x="115" y="128" width="128" height="84" rx="5" fill="#EEF5EE" stroke="#8E2020" stroke-width="3.2"/>
                <path d="M168,162 C160,148 142,155 146,170 C150,182 168,194 168,194 C168,194 186,182 190,170 C194,155 176,148 168,162 Z" fill="#24734E" stroke="#8E2020" stroke-width="2.5"/>
                <path d="M243,144 L290,144 L315,176 L315,212 L243,212 Z" fill="#FFFBF5" stroke="#8E2020" stroke-width="3.2"/>
                <polygon points="252,154 285,154 302,175 252,175" fill="#DCEADC" stroke="#8E2020" stroke-width="2.4"/>
                <circle cx="154" cy="218" r="22" fill="#FFFBF5" stroke="#8E2020" stroke-width="3.2"/>
                <circle cx="154" cy="218" r="10" fill="#24734E" stroke="#8E2020" stroke-width="2.4"/>
                <circle cx="272" cy="218" r="22" fill="#FFFBF5" stroke="#8E2020" stroke-width="3.2"/>
                <circle cx="272" cy="218" r="10" fill="#24734E" stroke="#8E2020" stroke-width="2.4"/>
              </g>
              <g transform="translate(260,72)" opacity="0.95">
                <circle cx="0" cy="0" r="46" fill="none" stroke="#FFFBF5" stroke-width="2" stroke-dasharray="14 6"/>
                <circle cx="0" cy="0" r="25" fill="none" stroke="#FFFBF5" stroke-width="1.5"/>
                <defs><path id="ffWeb_${esc(sec.id)}" d="M-34,0 A34,34 0 1,1 34,0"/></defs>
                <path d="M0,-16 L0,16 M-14,-8 L14,8 M-14,8 L14,-8" stroke="#FFFBF5" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M44,-10 Q72,-22 102,-8 Q132,4 156,-8" fill="none" stroke="#FFFBF5" stroke-width="1.8" stroke-dasharray="28 8"/>
                <path d="M46,2 Q74,-10 104,4 Q134,16 158,4" fill="none" stroke="#FFFBF5" stroke-width="1.8" stroke-dasharray="20 8"/>
                <path d="M44,14 Q72,2 102,16 Q132,28 156,16" fill="none" stroke="#FFFBF5" stroke-width="1.8" stroke-dasharray="24 8"/>
                <text fill="#FFFBF5" font-family="Nunito Sans" font-size="8.5" font-weight="700" letter-spacing="1.2">
                  <textPath href="#ffWeb_${esc(sec.id)}" startOffset="50%" text-anchor="middle">FELICES FIESTAS</textPath>
                </text>
              </g>
            </svg>
            <h2 class="font-hand" style="font-size:34pt; color:var(--crema); line-height:1.12;">
              Envíos gratis en<br/>compras a partir de<br/>${money(cfg.negocio.envioGratisDesde)}
            </h2>
            <p class="font-body" style="color:var(--crema); font-size:12.5pt; line-height:1.5; margin-top:7mm; max-width:154mm;">
              Los envíos de compras regulares tienen un costo de ${money(cfg.negocio.costoEnvioRegular)}. Al confirmar tu cotización por WhatsApp te pediremos:
              <strong>Nombre completo, correo electrónico, calle, número, colonia, ciudad, código postal, alguna referencia y tu número de teléfono.</strong>
            </p>
          </div>
          <div class="cenefa-rayitas"></div>
        </section>`;
    }

    if (sec.plantilla === "contraportada") {
      return `
        <section id="${esc(sec.id)}" class="page page-back bg-rayas-rojo-blanco" style="display:flex; align-items:center; justify-content:center;" data-section-id="${esc(sec.id)}" data-nav-group="Contacto">
          ${numPill}
          <div class="p13-stamp-card" style="position:relative; width:108mm; min-height:80mm; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:9mm 10mm;">
            <svg viewBox="0 0 360 260" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;z-index:1;filter:drop-shadow(0 6px 14px rgba(80,20,20,0.18));">
              <path d="M20,10 Q28,22 36,10 L52,10 Q60,22 68,10 L84,10 Q92,22 100,10 L116,10 Q124,22 132,10 L148,10 Q156,22 164,10 L180,10 Q188,22 196,10 L212,10 Q220,22 228,10 L244,10 Q252,22 260,10 L276,10 Q284,22 292,10 L308,10 Q316,22 324,10 L342,10 L342,26 Q330,34 342,42 L342,58 Q330,66 342,74 L342,90 Q330,98 342,106 L342,122 Q330,130 342,138 L342,154 Q330,162 342,170 L342,186 Q330,194 342,202 L342,218 Q330,226 342,234 L342,250 L324,250 Q316,238 308,250 L292,250 Q284,238 276,250 L260,250 Q252,238 244,250 L228,250 Q220,238 212,250 L196,250 Q188,238 180,250 L164,250 Q156,238 148,250 L132,250 Q124,238 116,250 L100,250 Q92,238 84,250 L68,250 Q60,238 52,250 L36,250 Q28,238 20,250 L10,250 L10,234 Q22,226 10,218 L10,202 Q22,194 10,186 L10,170 Q22,162 10,154 L10,138 Q22,130 10,122 L10,106 Q22,98 10,90 L10,74 Q22,66 10,58 L10,42 Q22,34 10,26 L10,10 Z" fill="#FFFBF5"/>
              <rect x="28" y="24" width="296" height="212" rx="4" fill="none" stroke="#24734E" stroke-width="3.5" stroke-dasharray="1 14" stroke-linecap="round"/>
            </svg>
            <div style="position:relative; z-index:2; display:flex; flex-direction:column; align-items:center; text-align:center; gap:1.5mm;">
              <div class="font-round" style="font-size:15pt; color:var(--rojo); line-height:1.15;">Mina Design</div>
              <p class="font-body" style="font-size:9pt; font-weight:700; color:var(--cafe); line-height:1.35; max-width:74mm;">
                ¿No conseguiste lo que buscas?<br/>Mándanos tu idea y te lo cotizamos.
              </p>
              <a href="${esc(cfg.negocio.instagramUrl || 'https://www.instagram.com/minadesign_mx/')}" target="_blank" rel="noopener" class="font-round" style="font-size:11.5pt; color:var(--verde); line-height:1.25; text-decoration:underline; display:inline-flex; align-items:center; gap:5px;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#24734E" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                <span>${esc(cfg.negocio.marcaHandle)}</span>
              </a>
              <div class="font-body" style="font-size:9.5pt; font-weight:700; color:var(--cafe);">
                WhatsApp: <a href="https://wa.me/${esc(cfg.negocio.whatsappNumero || '525649332433')}" target="_blank" rel="noopener" style="color:var(--verde); text-decoration:underline; font-weight:800;">${esc(cfg.negocio.whatsappDisplay)}</a>
              </div>
            </div>
          </div>
        </section>`;
    }

    return "";
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, v);
    return node;
  }

  function createStar(cx, cy, size, color) {
    const g = svgEl("g", { transform: `translate(${cx},${cy}) scale(${size / 24})` });
    g.appendChild(svgEl("path", {
      d: "M0,-12 L2.8,-3.5 L11.5,-5.5 L4.8,0.5 L10.2,8.5 L1.5,4.2 L-2.5,12 L-3.2,3.5 L-11.5,4.5 L-4.5,-1 L-9.5,-9 L-1.8,-4 Z",
      fill: color, stroke: color, "stroke-width": "0.8", "stroke-linejoin": "round"
    }));
    return g;
  }

  function hydrateDecorations(root) {
    root.querySelectorAll("[data-star]").forEach(node => {
      const [x, y, s, c] = node.dataset.star.split(",");
      node.appendChild(createStar(+x, +y, +s, c));
    });

    const starPositions = [
      [34, 38, 18], [168, 22, 14], [385, 42, 22], [535, 34, 16],
      [48, 185, 22], [552, 168, 20], [26, 370, 18], [568, 360, 22],
      [42, 560, 22], [548, 575, 18], [55, 765, 20], [525, 785, 24]
    ];
    const dotPositions = [
      [24, 98], [105, 58], [300, 26], [472, 65], [565, 108],
      [30, 290], [560, 275], [22, 470], [562, 468], [35, 680], [555, 675]
    ];

    root.querySelectorAll("[data-stars]").forEach(layer => {
      const mode = layer.dataset.stars;
      const svg = svgEl("svg", { viewBox: "0 0 595 842", preserveAspectRatio: "xMidYMid slice", style: "width:100%;height:100%;" });
      let color = "#A32423";
      if (mode === "green") color = "#174E34";
      if (mode === "cream") color = "#F0B4B2";
      if (mode === "cream-green") color = "#B9DFCA";
      const op = (mode === "red" || mode === "green") ? "0.55" : "0.75";
      starPositions.forEach(([x, y, s]) => {
        const st = createStar(x, y, s, color);
        st.setAttribute("opacity", op);
        svg.appendChild(st);
      });
      dotPositions.forEach(([x, y]) => {
        svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 4.5, fill: color, opacity: op }));
      });
      layer.appendChild(svg);
    });

    root.querySelectorAll("[data-rayitas]").forEach(card => {
      const tipo = card.dataset.rayitas;
      const svg = svgEl("svg", { class: "border-rayitas-svg", viewBox: "0 0 200 200", preserveAspectRatio: "none" });
      if (tipo === "bicolor") {
        svg.appendChild(svgEl("rect", { x: "2", y: "2", width: "196", height: "196", rx: "8", fill: "none", stroke: "#D03C3C", "stroke-width": "3.5", "stroke-dasharray": "4 10" }));
        svg.appendChild(svgEl("rect", { x: "2", y: "2", width: "196", height: "196", rx: "8", fill: "none", stroke: "#24734E", "stroke-width": "3.5", "stroke-dasharray": "4 10", "stroke-dashoffset": "7" }));
      } else {
        const col = tipo === "verde" ? "#24734E" : "#D03C3C";
        svg.appendChild(svgEl("rect", { x: "2", y: "2", width: "196", height: "196", rx: "8", fill: "none", stroke: col, "stroke-width": "3.5", "stroke-dasharray": "3 7" }));
      }
      card.appendChild(svg);
    });

    root.querySelectorAll("[data-bow-top]").forEach(host => {
      const c = host.dataset.bowTop || "#D03C3C";
      const svg = svgEl("svg", { viewBox: "0 0 80 34", style: "width:100%;height:auto;display:block;" });
      svg.appendChild(svgEl("path", { d: "M40,22 C24,4 8,6 10,18 C12,28 28,24 39,22 C50,24 68,28 70,18 C72,6 56,4 40,22 Z", fill: "none", stroke: c, "stroke-width": "2.4" }));
      svg.appendChild(svgEl("path", { d: "M2,28 Q20,18 40,22 Q60,18 78,28", fill: "none", stroke: c, "stroke-width": "2.2", "stroke-linecap": "round" }));
      host.appendChild(svg);
    });

    root.querySelectorAll("[data-stamp]").forEach(host => {
      const [topTxt, botTxt, color] = host.dataset.stamp.split("|");
      const id = "st_" + Math.random().toString(36).slice(2, 7);
      const svg = svgEl("svg", { viewBox: "0 0 210 130", style: "width:100%;height:auto;display:block;overflow:visible;" });
      const defs = svgEl("defs");
      defs.appendChild(svgEl("path", { id: id + "t", d: "M24,65 A41,41 0 1,1 106,65" }));
      defs.appendChild(svgEl("path", { id: id + "b", d: "M20,66 A45,45 0 0,0 110,66" }));
      svg.appendChild(defs);
      svg.appendChild(svgEl("circle", { cx: "65", cy: "65", r: "50", fill: "none", stroke: color, "stroke-width": "2" }));
      svg.appendChild(svgEl("circle", { cx: "65", cy: "65", r: "34", fill: "none", stroke: color, "stroke-width": "1.6", "stroke-dasharray": "4 3" }));
      svg.appendChild(svgEl("circle", { cx: "53", cy: "56", r: "5", fill: "none", stroke: color, "stroke-width": "1.8" }));
      svg.appendChild(svgEl("circle", { cx: "77", cy: "56", r: "5", fill: "none", stroke: color, "stroke-width": "1.8" }));
      svg.appendChild(svgEl("ellipse", { cx: "65", cy: "68", rx: "15", ry: "13", fill: "#FFFBF5", stroke: color, "stroke-width": "1.8" }));
      svg.appendChild(svgEl("path", { d: "M53,55 Q65,40 80,52 L84,42 L74,47 Q65,40 53,55 Z", fill: "none", stroke: color, "stroke-width": "1.6" }));
      svg.appendChild(svgEl("circle", { cx: "59", cy: "66", r: "1.6", fill: color }));
      svg.appendChild(svgEl("circle", { cx: "71", cy: "66", r: "1.6", fill: color }));
      svg.appendChild(svgEl("ellipse", { cx: "65", cy: "71", rx: "3", ry: "2", fill: color }));
      svg.appendChild(svgEl("path", { d: "M61,75 Q65,78 69,75", fill: "none", stroke: color, "stroke-width": "1.5" }));
      const t1 = svgEl("text", { fill: color, "font-family": "Nunito Sans, sans-serif", "font-size": "9", "font-weight": "700" });
      const tp1 = svgEl("textPath", { href: "#" + id + "t", startOffset: "50%", "text-anchor": "middle" });
      tp1.textContent = topTxt;
      t1.appendChild(tp1);
      svg.appendChild(t1);
      const t2 = svgEl("text", { fill: color, "font-family": "Nunito Sans, sans-serif", "font-size": "8.5", "font-weight": "700" });
      const tp2 = svgEl("textPath", { href: "#" + id + "b", startOffset: "50%", "text-anchor": "middle" });
      tp2.textContent = botTxt;
      t2.appendChild(tp2);
      svg.appendChild(t2);
      for (let i = 0; i < 4; i++) {
        const y = 50 + i * 10;
        svg.appendChild(svgEl("path", { d: `M112,${y} Q136,${y - 10} 162,${y} Q186,${y + 10} 206,${y}`, fill: "none", stroke: color, "stroke-width": "1.8", "stroke-dasharray": "24 8" }));
      }
      host.appendChild(svg);
    });
  }

  function refreshProductCardVariant(prodId) {
    const p = productsById[prodId];
    if (!p) return;
    const res = getResolvedProduct(p);

    const priceHost = document.querySelector(`[data-price-host="${prodId}"]`);
    if (priceHost) {
      priceHost.innerHTML = `<small>Subtotal</small>${res.porCotizar ? "Por cotizar" : money(res.precio)}`;
    }

    const specsHost = document.querySelector(`[data-specs-host="${prodId}"]`);
    if (specsHost) {
      const tmp = document.createElement("div");
      tmp.innerHTML = renderSpecsPills(p);
      specsHost.replaceWith(tmp.firstElementChild);
    }

    const activeOptId = variantState[prodId]?.optionId;
    document.querySelectorAll(`[data-option-group="${prodId}"] .option-pill`).forEach(btn => {
      btn.classList.toggle("selected", btn.dataset.optionId === activeOptId);
    });
  }

  function refreshProductButtons() {
    document.querySelectorAll("[data-prod-action]").forEach(host => {
      const prodId = host.dataset.prodAction;
      const variant = host.dataset.btnVariant || "verde";
      const qty = getActiveVariantQty(prodId);

      if (qty > 0) {
        host.innerHTML = `
          <div class="qty-stepper">
            <button type="button" class="qty-btn" data-qty-minus="${esc(prodId)}" aria-label="Quitar uno">−</button>
            <span class="qty-val">${qty}</span>
            <button type="button" class="qty-btn" data-qty-plus="${esc(prodId)}" aria-label="Agregar uno">+</button>
          </div>`;
      } else {
        const cls = variant === "rojo" ? "btn-rojo" : (variant === "blanco" ? "btn-blanco" : "");
        host.innerHTML = `<button type="button" class="btn-add ${cls}" data-add-prod="${esc(prodId)}">+ Agregar</button>`;
      }
    });
  }

  function refreshDrawerAndBar() {
    const t = calcTotals();

    const orderBadge = document.getElementById("drawer-order-id");
    if (orderBadge) orderBadge.textContent = orderId || "...";

    const countEl = document.getElementById("header-cart-count");
    const subEl = document.getElementById("header-cart-subtotal");
    if (countEl) countEl.textContent = t.totalItems;
    if (subEl) subEl.textContent = money(t.subtotal);

    const floatBar = document.getElementById("floating-cart-bar");
    const floatCount = document.getElementById("floating-count");
    const floatSub = document.getElementById("floating-subtotal");
    if (floatBar) {
      floatBar.classList.toggle("hidden", t.totalItems === 0);
      if (floatCount) floatCount.textContent = orderId ? `${t.totalItems} ${t.totalItems === 1 ? "producto" : "productos"} · ${orderId}` : `${t.totalItems} ${t.totalItems === 1 ? "producto" : "productos"}`;
      if (floatSub) floatSub.textContent = `Subtotal: ${money(t.subtotal)}`;
    }

    const shipMsg = document.getElementById("shipping-meter-msg");
    const shipFill = document.getElementById("shipping-bar-fill");
    if (shipMsg && shipFill) {
      const pct = Math.min(100, (t.subtotal / t.gratisDesde) * 100);
      shipFill.style.width = `${pct}%`;
      if (t.subtotal === 0) {
        shipMsg.textContent = `Envío gratis en compras desde ${money(t.gratisDesde)}`;
      } else if (t.faltanteGratis > 0) {
        shipMsg.textContent = `Te faltan ${money(t.faltanteGratis)} para obtener ¡envío GRATIS!`;
      } else {
        shipMsg.textContent = "¡Felicidades! Tu pedido ya califica para envío GRATIS.";
      }
    }

    const listEl = document.getElementById("drawer-items");
    if (listEl) {
      if (!cart.length) {
        listEl.innerHTML = `
          <div class="cart-empty">
            <div style="font-size:34px; margin-bottom:8px;">🎄</div>
            <p class="font-display" style="font-size:17px; color:var(--rojo);">Tu cotización está vacía</p>
            <p style="font-size:13px; margin-top:4px;">Recorre las categorías (Textiles, Termos, Navidad, Impresiones, Extra) y toca <strong>+ Agregar</strong>.</p>
          </div>`;
      } else {
        listEl.innerHTML = cart.map(item => {
          const bullets = [
            item.tamanoDiseno ? `Diseño: ${item.tamanoDiseno}` : "",
            item.tamanoProducto ? `Tamaño: ${item.tamanoProducto}` : "",
            item.materialDiseno ? `Material: ${item.materialDiseno}` : ""
          ].filter(Boolean);
          const hasNote = Boolean(item.nota && item.nota.trim());
          const linePrice = item.porCotizar ? "Por cotizar" : money(item.precio * item.qty);
          return `
            <div class="cart-item">
              <div class="cart-item-top">
                <div class="cart-item-title">${esc(item.nombre)}</div>
                <div class="cart-item-controls">
                  <div class="qty-stepper qty-sm">
                    <button type="button" class="qty-btn" data-cart-minus="${esc(item.key)}">−</button>
                    <span class="qty-val">${item.qty}</span>
                    <button type="button" class="qty-btn" data-cart-plus="${esc(item.key)}">+</button>
                  </div>
                  <button type="button" class="cart-item-remove" data-remove-key="${esc(item.key)}" title="Quitar" aria-label="Quitar">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                  </button>
                </div>
              </div>
              <div class="cart-item-bottom-row">
                <div style="flex:1; min-width:0;">
                  ${bullets.length ? `<ul class="cart-item-bullets">${bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
                  ${hasNote ? "" : `<button type="button" class="cart-add-note-btn" data-toggle-note="${esc(item.key)}">+ Añadir nota</button>`}
                </div>
                <div class="cart-line-price">${linePrice}</div>
              </div>
              <input type="text" class="cart-item-note ${hasNote ? "" : "hidden"}"
                placeholder="Detalle o texto personalizado..."
                value="${esc(item.nota || "")}"
                data-note-key="${esc(item.key)}" />
            </div>`;
        }).join("");
      }
    }

    const sumSub = document.getElementById("drawer-subtotal");
    const sumEnv = document.getElementById("drawer-shipping");
    const confirmBtn = document.getElementById("btn-confirm-order");
    const confirmPanel = document.getElementById("confirm-options-panel");
    const sendBtn = document.getElementById("btn-send-whatsapp");
    const shareBtn = document.getElementById("btn-share-pdf");
    const pdfBtn = document.getElementById("btn-pdf-only");

    if (sumSub) sumSub.textContent = money(t.subtotal);
    if (sumEnv) sumEnv.textContent = t.subtotal === 0 ? "$0" : (t.envio === 0 ? "¡GRATIS!" : `${money(t.envio)} (gratis desde ${money(t.gratisDesde)})`);
    if (confirmBtn) confirmBtn.disabled = cart.length === 0;
    if (sendBtn) sendBtn.disabled = cart.length === 0;
    if (shareBtn) shareBtn.disabled = cart.length === 0;
    if (pdfBtn) pdfBtn.disabled = cart.length === 0;
    if (cart.length === 0) {
      confirmPanel?.classList.add("hidden");
      if (confirmBtn) confirmBtn.style.display = "";
    }
  }

  function refreshAllUI() {
    refreshProductButtons();
    refreshDrawerAndBar();
  }

  function resetConfirmPanel() {
    const confirmBtn = document.getElementById("btn-confirm-order");
    const confirmPanel = document.getElementById("confirm-options-panel");
    confirmPanel?.classList.add("hidden");
    if (confirmBtn) confirmBtn.style.display = "";
  }

  function openDrawer() {
    resetConfirmPanel();
    document.getElementById("cart-drawer")?.classList.add("open");
    document.getElementById("drawer-backdrop")?.classList.add("open");
  }

  function closeDrawer() {
    resetConfirmPanel();
    document.getElementById("cart-drawer")?.classList.remove("open");
    document.getElementById("drawer-backdrop")?.classList.remove("open");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const navEl = document.getElementById("nav-pills");
    const mobileNavEl = document.getElementById("mobile-nav-list");
    const navItems = cfg.secciones.filter(sec => sec.menuLabel);
    const navHtml = navItems.map((sec, idx) => `
      <a href="#${esc(sec.id)}" class="nav-btn ${idx === 0 ? "active" : ""}" data-nav-target="${esc(sec.menuLabel)}">
        ${esc(sec.menuLabel)}
      </a>`).join("");
    if (navEl) navEl.innerHTML = navHtml;
    if (mobileNavEl) mobileNavEl.innerHTML = navHtml;

    const btnMobileMenu = document.getElementById("btn-mobile-menu");
    const mobileDrawer = document.getElementById("mobile-menu-drawer");
    const mobileBackdrop = document.getElementById("mobile-menu-backdrop");
    const btnCloseMobileMenu = document.getElementById("btn-close-mobile-menu");

    function setMobileMenuOpen(open) {
      mobileDrawer?.classList.toggle("open", open);
      mobileBackdrop?.classList.toggle("open", open);
      btnMobileMenu?.setAttribute("aria-expanded", open ? "true" : "false");
    }

    btnMobileMenu?.addEventListener("click", () => {
      const isOpen = mobileDrawer?.classList.contains("open");
      setMobileMenuOpen(!isOpen);
    });
    btnCloseMobileMenu?.addEventListener("click", () => setMobileMenuOpen(false));
    mobileBackdrop?.addEventListener("click", () => setMobileMenuOpen(false));
    mobileNavEl?.addEventListener("click", e => {
      if (e.target.closest("a.nav-btn")) setMobileMenuOpen(false);
    });

    const pagesHost = document.getElementById("catalog-pages");
    if (pagesHost) {
      pagesHost.innerHTML = cfg.secciones.map((sec, idx) => renderSection(sec, idx)).join("");
      hydrateDecorations(pagesHost);
    }

    refreshAllUI();

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const group = entry.target.dataset.navGroup;
          document.querySelectorAll(".nav-btn").forEach(b => {
            b.classList.toggle("active", b.dataset.navTarget === group);
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });

    document.querySelectorAll("[data-section-id]").forEach(sec => observer.observe(sec));

    document.body.addEventListener("click", e => {
      const carouselEl = e.target.closest("[data-carousel]");
      if (carouselEl) {
        const total = parseInt(carouselEl.dataset.total || "1", 10);
        let cur = parseInt(carouselEl.dataset.index || "0", 10);
        let nextIdx = null;
        if (e.target.closest("[data-carousel-prev]")) nextIdx = (cur - 1 + total) % total;
        else if (e.target.closest("[data-carousel-next]")) nextIdx = (cur + 1) % total;
        else {
          const dot = e.target.closest("[data-carousel-dot]");
          if (dot) nextIdx = parseInt(dot.dataset.carouselDot || "0", 10);
        }
        if (nextIdx !== null) {
          carouselEl.dataset.index = String(nextIdx);
          const track = carouselEl.querySelector(".galeria-track");
          if (track) track.style.transform = `translateX(-${nextIdx * 100}%)`;
          carouselEl.querySelectorAll(".galeria-dot").forEach((d, idx) => {
            d.classList.toggle("active", idx === nextIdx);
          });
          return;
        }
      }

      const optBtn = e.target.closest("[data-select-option]");
      if (optBtn) {
        const pid = optBtn.dataset.selectOption;
        const oid = optBtn.dataset.optionId;
        variantState[pid] = { optionId: oid };
        refreshProductCardVariant(pid);
        refreshProductButtons();
        return;
      }

      const zoomEl = e.target.closest("[data-zoom-src]");
      if (zoomEl) {
        openLightbox(zoomEl.dataset.zoomSrc, zoomEl.dataset.zoomCaption);
        return;
      }

      const addBtn = e.target.closest("[data-add-prod]");
      if (addBtn) return addToCart(addBtn.dataset.addProd);

      const pPlus = e.target.closest("[data-qty-plus]");
      if (pPlus) return changeProdQty(pPlus.dataset.qtyPlus, 1);

      const pMinus = e.target.closest("[data-qty-minus]");
      if (pMinus) return changeProdQty(pMinus.dataset.qtyMinus, -1);

      const cPlus = e.target.closest("[data-cart-plus]");
      if (cPlus) return changeCartItemQty(cPlus.dataset.cartPlus, 1);

      const cMinus = e.target.closest("[data-cart-minus]");
      if (cMinus) return changeCartItemQty(cMinus.dataset.cartMinus, -1);

      const toggleNoteBtn = e.target.closest("[data-toggle-note]");
      if (toggleNoteBtn) {
        const card = toggleNoteBtn.closest(".cart-item");
        const input = card?.querySelector(".cart-item-note");
        if (input) {
          toggleNoteBtn.remove();
          input.classList.remove("hidden");
          input.focus();
        }
        return;
      }

      const remBtn = e.target.closest("[data-remove-key]");
      if (remBtn) return removeCartItem(remBtn.dataset.removeKey);
    });

    document.body.addEventListener("input", e => {
      const noteInput = e.target.closest("[data-note-key]");
      if (noteInput) updateCartItemNote(noteInput.dataset.noteKey, noteInput.value);
    });

    document.getElementById("btn-open-cart")?.addEventListener("click", openDrawer);
    document.getElementById("btn-float-open")?.addEventListener("click", openDrawer);
    document.getElementById("btn-close-cart")?.addEventListener("click", closeDrawer);
    document.getElementById("drawer-backdrop")?.addEventListener("click", closeDrawer);
    document.getElementById("btn-new-order-id")?.addEventListener("click", regenerateOrderId);
    document.getElementById("btn-confirm-order")?.addEventListener("click", () => {
      const confirmBtn = document.getElementById("btn-confirm-order");
      const confirmPanel = document.getElementById("confirm-options-panel");
      if (confirmBtn) confirmBtn.style.display = "none";
      confirmPanel?.classList.remove("hidden");
      confirmPanel?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    document.getElementById("btn-back-to-cart")?.addEventListener("click", resetConfirmPanel);
    document.getElementById("btn-send-whatsapp")?.addEventListener("click", () => handlePdfAndWhatsapp("direct"));
    document.getElementById("btn-float-whatsapp")?.addEventListener("click", () => handlePdfAndWhatsapp("direct"));
    document.getElementById("btn-share-pdf")?.addEventListener("click", () => handlePdfAndWhatsapp("share"));
    document.getElementById("btn-pdf-only")?.addEventListener("click", () => handlePdfAndWhatsapp("pdf"));
    document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
    document.getElementById("lightbox-modal")?.addEventListener("click", e => {
      if (e.target.id === "lightbox-modal") closeLightbox();
    });
  });
})();
