(() => {
  const STORAGE_KEY = "familyPages.cards.v1";
  const $ = (id) => document.getElementById(id);
  const grid = $("cardGrid");
  const empty = $("emptyState");
  const editor = $("editorDialog");
  const detail = $("detailDialog");
  let cards = loadCards();
  let activeFilter = "all";
  let editingId = null;
  let photoData = "";
  let activeGroup = "all";
  const familyGroups = [
    {id:"andrade",title:"Avós e filhos dos avós Andrade",short:"Família Andrade",description:"A página central dos avós Andrade e dos seus filhos.",type:"ancestral"},
    {id:"andrade-delgado",title:"Andrade Delgado",short:"Andrade Delgado",description:"O ramo Andrade Delgado.",type:"branch"},
    {id:"andrade-rocha",title:"Andrade da Rocha",short:"Andrade da Rocha",description:"O ramo Andrade da Rocha.",type:"branch"},
    {id:"pina-bicho-andrade",title:"Pina Bicho Andrade",short:"Pina Bicho Andrade",description:"O ramo Pina Bicho Andrade.",type:"branch"},
    {id:"andrade-gaspar",title:"Andrade Gaspar",short:"Andrade Gaspar",description:"O ramo Andrade Gaspar.",type:"branch"},
    {id:"delgado-varejao",title:"Delgado Varejão",short:"Delgado Varejão",description:"Ramo dos casais mais recentes.",type:"couple"},
    {id:"delgado-miranda",title:"Delgado Miranda",short:"Delgado Miranda",description:"Ramo dos casais mais recentes.",type:"couple"},
    {id:"silva-andrade",title:"Silva Andrade",short:"Silva Andrade",description:"Ramo dos casais mais recentes.",type:"couple"},
    {id:"janelka",title:"Janelka",short:"Janelka",description:"Página familiar Janelka.",type:"couple"},
    {id:"rita",title:"Rita",short:"Rita",description:"Página familiar Rita.",type:"couple"},
    {id:"antunes-rocha",title:"Antunes da Rocha",short:"Antunes da Rocha",description:"Ramo dos casais mais recentes.",type:"couple"},
    {id:"rik",title:"Rik",short:"Rik",description:"Página familiar Rik.",type:"couple"},
    {id:"tipy",title:"Tipy",short:"Tipy",description:"Página familiar Tipy.",type:"couple"},
    {id:"softy",title:"Softy",short:"Softy",description:"Página familiar Softy.",type:"couple"}
  ];

  function loadCards() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    } catch { return []; }
  }
  function saveCards() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
      return true;
    } catch {
      alert("Não foi possível guardar. A fotografia pode ser demasiado grande. Experimenta uma imagem mais pequena.");
      return false;
    }
  }
  function escapeHtml(value = "") {
    return String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function initials(name) {
    return (name || "?").trim().split(/\s+/).slice(0,2).map(p => p[0] || "").join("").toUpperCase();
  }
  function categoryLabel(category) {
    return ({adulto:"Adulto",crianca:"Criança",especial:"Especial"})[category] || "Família";
  }
  function render() {
    const query = $("searchInput").value.trim().toLocaleLowerCase("pt-PT");
    const visible = cards.filter(card => {
      const matchesFilter = (activeFilter === "all" || card.category === activeFilter) && (activeGroup === "all" || (card.familyGroup || "andrade") === activeGroup);
      const matchesQuery = [card.name, card.nickname, card.funFact, card.talent, card.superpower].join(" ").toLocaleLowerCase("pt-PT").includes(query);
      return matchesFilter && matchesQuery;
    }).sort((a,b) => Number(a.number) - Number(b.number));
    $("cardCount").textContent = String(cards.length).padStart(2,"0");
    grid.innerHTML = visible.map(card => `
      <article class="trading-card" tabindex="0" role="button" aria-label="Ver cromo de ${escapeHtml(card.name)}" data-id="${card.id}">
        <div class="card-topline"><span>FAMILY PAGES</span><span class="card-number">N.º ${String(card.number).padStart(3,"0")}</span></div>
        <div class="card-portrait">${card.photo ? `<img src="${card.photo}" alt="Fotografia de ${escapeHtml(card.name)}">` : `<span class="portrait-initial">${escapeHtml(initials(card.name))}</span>`}<span class="card-category">${categoryLabel(card.category)}</span></div>
        <div class="card-info"><h3>${escapeHtml(card.name)}</h3><div class="card-nickname">${escapeHtml(card.nickname || "Membro da família")}</div><div class="card-footer"><span>EDIÇÃO DE FAMÍLIA</span><span class="card-open">VER CROMO ↗</span></div></div>
      </article>`).join("");
    empty.classList.toggle("visible", visible.length === 0);
    if (cards.length && visible.length === 0) {
      empty.querySelector("h3").textContent = "Não encontrámos esse cromo.";
      empty.querySelector("p").textContent = "Experimenta outra pesquisa ou muda o filtro da coleção.";
      $("addEmpty").style.display = "none";
    } else {
      empty.querySelector("h3").textContent = "O álbum ainda está em branco.";
      empty.querySelector("p").textContent = "Está na altura de começar a coleção. Cria o primeiro cromo e dá-lhe uma história.";
      $("addEmpty").style.display = "";
    }
  }
  function openEditor(card = null) {
    editingId = card ? card.id : null;
    photoData = card?.photo || "";
    $("editorTitle").textContent = card ? "Editar cromo" : "Criar um cromo";
    $("familyGroup").innerHTML = familyGroups.map(group => `<option value="${group.id}">${escapeHtml(group.short)}</option>`).join("");
    $("familyGroup").value = card?.familyGroup || (activeGroup === "all" ? "andrade" : activeGroup);
    $("personName").value = card?.name || "";
    $("nickname").value = card?.nickname || "";
    $("cardNumber").value = card?.number || (cards.length ? Math.max(...cards.map(c => Number(c.number) || 0)) + 1 : 1);
    $("category").value = card?.category || "adulto";
    $("birthday").value = card?.birthday || "";
    $("funFact").value = card?.funFact || "";
    $("quote").value = card?.quote || "";
    $("talent").value = card?.talent || "";
    $("superpower").value = card?.superpower || "";
    $("photoInput").value = "";
    updatePhotoPreview();
    detail.close();
    editor.showModal();
  }
  function updatePhotoPreview() {
    $("photoPreview").innerHTML = photoData
      ? `<img src="${photoData}" alt="Pré-visualização da fotografia">`
      : "<span>FOTO</span><small>O RETRATO DO CROMO</small>";
  }
  function openDetail(id) {
    const card = cards.find(c => c.id === id);
    if (!card) return;
    $("detailContent").innerHTML = `
      <div class="detail-top"><span class="detail-label">FAMILY PAGES · CROMO N.º ${String(card.number).padStart(3,"0")}</span><button class="icon-button" data-close aria-label="Fechar">×</button></div>
      <div class="detail-content">
        <div class="detail-photo">${card.photo ? `<img src="${card.photo}" alt="Fotografia de ${escapeHtml(card.name)}">` : escapeHtml(initials(card.name))}</div>
        <div><h2 class="detail-name">${escapeHtml(card.name)}</h2><p class="detail-nickname">${escapeHtml(card.nickname || categoryLabel(card.category))}</p>
          ${card.birthday ? `<p class="detail-fact"><strong>Data especial:</strong> ${new Date(card.birthday + "T12:00:00").toLocaleDateString("pt-PT",{day:"numeric",month:"long",year:"numeric"})}</p>` : ""}
          ${card.funFact ? `<p class="detail-fact">${escapeHtml(card.funFact)}</p>` : ""}
          ${card.quote ? `<blockquote class="detail-quote">“${escapeHtml(card.quote)}”</blockquote>` : ""}
          <div class="detail-tags">${card.talent ? `<span>✦ ${escapeHtml(card.talent)}</span>` : ""}${card.superpower ? `<span>★ ${escapeHtml(card.superpower)}</span>` : ""}</div>
        </div>
      </div>
      <div class="detail-actions"><button class="delete-button" data-delete="${card.id}">Eliminar cromo</button><button class="button button-dark" data-edit="${card.id}">Editar cromo ↗</button></div>`;
    editor.close();
    detail.showModal();
  }
  function closeDialogs() { editor.close(); detail.close(); }
  function renderFamilyHub() {
    $("familyGrid").innerHTML = familyGroups.map(group => {
      const count = cards.filter(card => (card.familyGroup || "andrade") === group.id).length;
      return `<button class="family-tile ${group.type}" data-family="${group.id}">
        <span class="family-tile-kicker">${group.type === "ancestral" ? "RAÍZES DA FAMÍLIA" : group.type === "branch" ? "RAMO ANDRADE" : "RAMO RECENTE"}</span>
        <strong>${escapeHtml(group.short)}</strong><span class="family-tile-bottom"><span>${count} ${count === 1 ? "cromo" : "cromos"}</span><span>ABRIR ↗</span></span>
      </button>`;
    }).join("");
  }
  function openFamily(groupId) {
    const group = familyGroups.find(item => item.id === groupId);
    if (!group) return;
    activeGroup = groupId;
    $("familyHub").hidden = true;
    $("branchPage").hidden = false;
    $("collectionHeading").hidden = true;
    $("collection").hidden = false;
    $("branchTitle").textContent = group.short;
    $("branchDescription").textContent = group.description;
    $("branchEyebrow").textContent = group.type === "ancestral" ? "AS NOSSAS RAÍZES" : group.type === "branch" ? "RAMO ANDRADE" : "CASAIS E RAMOS RECENTES";
    $("collection").scrollIntoView({behavior:"smooth",block:"start"});
    render();
  }
  function showFamilyHub() {
    activeGroup = "all";
    $("familyHub").hidden = false;
    $("branchPage").hidden = true;
    $("collectionHeading").hidden = false;
    $("collection").hidden = true;
    render();
    $("familyHub").scrollIntoView({behavior:"smooth",block:"start"});
  }
  function addOpeners() {
    ["addTop","addHero","addEmpty"].forEach(id => $(id).addEventListener("click", () => openEditor()));
  }

  addOpeners();
  renderFamilyHub();
  $("familyGrid").addEventListener("click", event => {
    const tile = event.target.closest("[data-family]");
    if (tile) openFamily(tile.dataset.family);
  });
  $("backToFamilies").addEventListener("click", showFamilyHub);
  $("addBranchCard").addEventListener("click", () => openEditor());
  $("searchInput").addEventListener("input", render);
  document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === button));
    render();
  }));
  grid.addEventListener("click", event => {
    const card = event.target.closest("[data-id]");
    if (card) openDetail(card.dataset.id);
  });
  grid.addEventListener("keydown", event => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-id]")) {
      event.preventDefault(); openDetail(event.target.dataset.id);
    }
  });
  $("photoInput").addEventListener("change", event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { alert("Escolhe um ficheiro de imagem."); return; }
    if (file.size > 5 * 1024 * 1024) { alert("A fotografia deve ter menos de 5 MB."); event.target.value = ""; return; }
    const reader = new FileReader();
    reader.onload = () => { photoData = String(reader.result); updatePhotoPreview(); };
    reader.readAsDataURL(file);
  });
  $("removePhoto").addEventListener("click", () => { photoData = ""; $("photoInput").value = ""; updatePhotoPreview(); });
  $("cardForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("personName").value.trim();
    if (!name) return;
    const card = {
      id: editingId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      name,
      nickname: $("nickname").value.trim(),
      number: Number($("cardNumber").value) || (cards.length + 1),
      category: $("category").value,\n      familyGroup: $("familyGroup").value,
      birthday: $("birthday").value,
      funFact: $("funFact").value.trim(),
      quote: $("quote").value.trim(),
      talent: $("talent").value.trim(),
      superpower: $("superpower").value.trim(),
      photo: photoData
    };
    if (editingId) cards = cards.map(c => c.id === editingId ? card : c);
    else cards.push(card);
    if (!saveCards()) return;
    editor.close(); render(); renderFamilyHub();
  });
  document.addEventListener("click", event => {
    if (event.target.closest("[data-close]")) closeDialogs();
    const edit = event.target.closest("[data-edit]");
    if (edit) openEditor(cards.find(c => c.id === edit.dataset.edit));
    const remove = event.target.closest("[data-delete]");
    if (remove) {
      const card = cards.find(c => c.id === remove.dataset.delete);
      if (card && confirm(`Queres mesmo eliminar o cromo de ${card.name}?`)) {
        cards = cards.filter(c => c.id !== card.id);
        saveCards(); detail.close(); render(); renderFamilyHub();
      }
    }
  });
  [editor,detail].forEach(dialog => dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  }));
  render();
})();