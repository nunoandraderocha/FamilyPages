(() => {
  const STORAGE_KEY = "familyPages.cards.v1";
  const ALBUMS_KEY = "familyPages.albums.v1";
  const $ = (id) => document.getElementById(id);
  const grid = $("cardGrid"), empty = $("emptyState"), editor = $("editorDialog"), detail = $("detailDialog");
  const albumDialog = $("albumDialog");
  let cards = loadCards(), albums = loadAlbums();
  let seedData = null;
  let activeFilter = "all", editingId = null, photoData = "", activeGroup = "all", activeAlbumId = null, activePageIndex = 0;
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
  function loadCards(){try{const v=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");return Array.isArray(v)?v:[]}catch{return[]}}
  function loadAlbums(){
    try { const v=JSON.parse(localStorage.getItem(ALBUMS_KEY)||"[]"); if(Array.isArray(v)&&v.length)return v; } catch {}
    if(cards.length){const legacy={id:"album-family-default",name:"Caderneta da Família",createdAt:Date.now()};cards=cards.map(c=>({...c,albumId:c.albumId||legacy.id}));return[legacy];}
    return [];
  }
  function saveAll(){
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(cards));localStorage.setItem(ALBUMS_KEY,JSON.stringify(albums));return true}
    catch{alert("Não foi possível guardar. O armazenamento deste navegador pode estar cheio; experimenta reduzir o tamanho das fotografias.");return false}
  }
  function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
  function initials(n){return(n||"?").trim().split(/\s+/).slice(0,2).map(p=>p[0]||"").join("").toUpperCase()}
  function categoryLabel(c){return({adulto:"Adulto",crianca:"Criança",especial:"Especial"})[c]||"Família"}
  function currentCards(){return cards.filter(c=>c.albumId===activeAlbumId)}
  function showAlbumHub(){
    activeAlbumId=null;activeGroup="all";
    $("albumHub").hidden=false;$("familyHub").hidden=true;$("branchPage").hidden=true;$("collection").hidden=true;
    renderAlbums();history.replaceState(null,"",location.pathname);$("albumHub").scrollIntoView({behavior:"smooth",block:"start"});
  }
  function openAlbum(id){
    const album=albums.find(a=>a.id===id);if(!album)return;
    activeAlbumId=id;activeGroup="all";activeFilter="all";
    $("albumHub").hidden=true;$("familyHub").hidden=true;$("branchPage").hidden=false;$("collection").hidden=false;
    $("activeAlbumName").textContent=album.name;
    document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter==="all"));
    $("searchInput").value="";activePageIndex=0;openFamily(familyGroups[0]?.id);
    $("branchPage").scrollIntoView({behavior:"smooth",block:"start"});
  }
  async function initialize(){
    try {
      const response = await fetch("./data/albums.json", {cache:"no-store"});
      if (!response.ok) throw new Error("Falha ao carregar data/albums.json");
      seedData = await response.json();
      const seedPages = seedData.albums?.[0]?.pages;
      if (Array.isArray(seedPages) && seedPages.length) familyGroups.splice(0, familyGroups.length, ...seedPages.map(p => ({...p, short:p.short||p.title})));
      if (!albums.length) albums = Array.isArray(seedData.albums) ? seedData.albums : [];
      if (!cards.length) cards = albums.flatMap(a => Array.isArray(a.cards) ? a.cards.map(c => ({...c, albumId:c.albumId||a.id})) : []);
      renderAlbums();
      const hash = new URLSearchParams(location.hash.slice(1));
      const albumId = hash.get("album");
      if (albumId && albums.some(a => a.id === albumId)) { openAlbum(albumId); if (hash.get("branch")) openFamily(hash.get("branch")); }
      else showAlbumHub();
    } catch (error) {
      console.error("FamilyPages: erro ao iniciar", error);
      $("albumGrid").innerHTML = '<div class="album-empty"><h3>Não foi possível carregar a caderneta.</h3><p>Confirma se o ficheiro data/albums.json existe e atualiza a página.</p></div>';
      $("albumHub").hidden = false;
    }
  }
  function renderAlbums(){
    $("albumGrid").innerHTML=albums.map(a=>{
      const count=cards.filter(c=>c.albumId===a.id).length;
      return `<button class="album-tile" data-album="${esc(a.id)}"><span class="album-cover"><span class="album-cover-mark">F</span><small>FAMILY PAGES</small></span><span class="album-tile-info"><strong>${esc(a.name)}</strong><small>${count} ${count===1?"cromo":"cromos"} · 14 páginas familiares</small></span><span class="album-open">ABRIR ↗</span></button>`;
    }).join("");
    $("albumGrid").classList.toggle("is-empty",albums.length===0);
    if(!albums.length)$("albumGrid").innerHTML='<div class="album-empty"><span class="empty-icon">✳</span><h3>Ainda não tens cadernetas.</h3><p>Cria a primeira para começar a guardar os cromos da família.</p><button class="button button-accent" id="createFirstAlbum">＋ Criar primeira caderneta</button></div>';
  }
  function render(){
    const query=$("searchInput").value.trim().toLocaleLowerCase("pt-PT");
    const scoped=currentCards();
    const visible=scoped.filter(c=>{
      const f=activeFilter==="all"||c.category===activeFilter;
      const g=activeGroup==="all"||(c.familyGroup||"andrade")===activeGroup;
      const q=[c.name,c.nickname,c.funFact,c.talent,c.superpower].join(" ").toLocaleLowerCase("pt-PT").includes(query);
      return f&&g&&q;
    }).sort((a,b)=>Number(a.number)-Number(b.number));
    $("cardCount").textContent=String(visible.length).padStart(2,"0");
    grid.innerHTML=visible.map(c=>`<article class="trading-card" tabindex="0" role="button" aria-label="Ver cromo de ${esc(c.name)}" data-id="${esc(c.id)}">
      <div class="card-topline"><span>FAMILY PAGES</span><span class="card-number">N.º ${String(c.number).padStart(3,"0")}</span></div>
      <div class="card-portrait">${c.photo?`<img loading="lazy" src="${c.photo}" alt="Fotografia de ${esc(c.name)}">`:`<span class="portrait-initial">${esc(initials(c.name))}</span>`}<span class="card-category">${categoryLabel(c.category)}</span></div>
      <div class="card-info"><h3>${esc(c.name)}</h3><div class="card-nickname">${esc(c.nickname||"Membro da família")}</div><div class="card-footer"><span>EDIÇÃO DE FAMÍLIA</span><span class="card-open">VER CROMO ↗</span></div></div></article>`).join("");
    const branchCount = scoped.filter(c => (c.familyGroup||"andrade") === activeGroup).length;
    const placeholderCount = Math.max(0, 6 - branchCount);
    if (!query && placeholderCount) {
      grid.insertAdjacentHTML("beforeend", Array.from({length:placeholderCount}, (_,i) =>
        `<button class="placeholder-card" type="button" data-add-placeholder aria-label="Adicionar cromo ${i+1}"><span class="placeholder-plus">＋</span><strong>Cromo por preencher</strong><small>ESPAÇO ${String(branchCount+i+1).padStart(2,"0")}</small></button>`
      ).join(""));
    }
    empty.classList.toggle("visible",visible.length===0 && (query || placeholderCount===0));
    if(scoped.length&&visible.length===0){empty.querySelector("h3").textContent="Não encontrámos esse cromo.";empty.querySelector("p").textContent="Experimenta outra pesquisa ou muda o filtro da coleção.";$("addEmpty").style.display="none"}
    else{empty.querySelector("h3").textContent="Esta página ainda está em branco.";empty.querySelector("p").textContent="Está na altura de começar a coleção. Cria o primeiro cromo e dá-lhe uma história.";$("addEmpty").style.display=""}
  }
  function renderFamilyHub(){
    $("familyGrid").innerHTML=familyGroups.map(g=>{
      const count=currentCards().filter(c=>(c.familyGroup||"andrade")===g.id).length;
      return `<button class="family-tile ${g.type}" data-family="${g.id}"><span class="family-tile-kicker">${g.type==="ancestral"?"RAÍZES DA FAMÍLIA":g.type==="branch"?"RAMO ANDRADE":"RAMO RECENTE"}</span><strong>${esc(g.short)}</strong><span class="family-tile-bottom"><span>${count} ${count===1?"cromo":"cromos"}</span><span>ABRIR ↗</span></span></button>`;
    }).join("");
  }
  function openFamily(id){
    const g=familyGroups.find(x=>x.id===id);if(!g)return;
    activeGroup=id;activePageIndex=Math.max(0,familyGroups.findIndex(x=>x.id===id));$("familyHub").hidden=true;$("branchPage").hidden=false;$("collection").hidden=false;
    $("branchTitle").textContent=g.short;$("branchDescription").textContent=g.description;
    $("branchEyebrow").textContent=g.type==="ancestral"?"AS NOSSAS RAÍZES":g.type==="branch"?"RAMO ANDRADE":"CASAIS E RAMOS RECENTES";
    $("searchInput").value="";activeFilter="all";document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter==="all"));
    render();updateBookNavigation();history.replaceState(null,"","#album="+encodeURIComponent(activeAlbumId)+"&branch="+encodeURIComponent(id));
  }
  function updateBookNavigation(){
    const total=familyGroups.length, index=activePageIndex;
    $("bookPageCount").textContent="PÁGINA "+String(index+1).padStart(2,"0")+" / "+String(total).padStart(2,"0");
    $("bookPageLabel").textContent="FAMILY PAGES · "+String(index+1).padStart(2,"0");
    $("bookProgress").style.width=((index+1)/total*100)+"%";
    $("previousPage").disabled=index===0;$("nextPage").disabled=index===total-1;
  }
  let pageTurning = false;
  function turnPage(direction){
    const next=activePageIndex+direction;
    if(pageTurning||next<0||next>=familyGroups.length)return;
    pageTurning=true;
    const paper=$("bookPaper");
    paper.classList.remove("turn-forward","turn-back");
    void paper.offsetWidth;
    paper.classList.add(direction>0?"turn-forward":"turn-back");
    window.setTimeout(()=>{
      openFamily(familyGroups[next].id);
      paper.classList.remove("turn-forward","turn-back");
      pageTurning=false;
    },360);
  }
  function openEditor(card=null){
    editingId=card?card.id:null;photoData=card?.photo||"";
    $("editorTitle").textContent=card?"Editar cromo":"Criar um cromo";
    $("familyGroup").innerHTML=familyGroups.map(g=>`<option value="${g.id}">${esc(g.short)}</option>`).join("");
    $("familyGroup").value=card?.familyGroup||(activeGroup==="all"?"andrade":activeGroup);
    $("personName").value=card?.name||"";$("nickname").value=card?.nickname||"";
    $("cardNumber").value=card?.number||(currentCards().length?Math.max(...currentCards().map(c=>Number(c.number)||0))+1:1);
    $("category").value=card?.category||"adulto";$("birthday").value=card?.birthday||"";
    $("funFact").value=card?.funFact||"";$("quote").value=card?.quote||"";
    $("talent").value=card?.talent||"";$("superpower").value=card?.superpower||"";
    $("photoInput").value="";updatePhotoPreview();detail.close();editor.showModal();
  }
  function updatePhotoPreview(){$("photoPreview").innerHTML=photoData?`<img src="${photoData}" alt="Pré-visualização da fotografia">`:"<span>FOTO</span><small>O RETRATO DO CROMO</small>"}
  function openDetail(id){
    const c=cards.find(x=>x.id===id);if(!c)return;
    $("detailContent").innerHTML=`<div class="detail-top"><span class="detail-label">FAMILY PAGES · CROMO N.º ${String(c.number).padStart(3,"0")}</span><button class="icon-button" data-close aria-label="Fechar">×</button></div>
    <div class="detail-content"><div class="detail-photo">${c.photo?`<img src="${c.photo}" alt="Fotografia de ${esc(c.name)}">`:esc(initials(c.name))}</div><div><h2 class="detail-name">${esc(c.name)}</h2><p class="detail-nickname">${esc(c.nickname||categoryLabel(c.category))}</p>
    ${c.birthday?`<p class="detail-fact"><strong>Data especial:</strong> ${new Date(c.birthday+"T12:00:00").toLocaleDateString("pt-PT",{day:"numeric",month:"long",year:"numeric"})}</p>`:""}${c.funFact?`<p class="detail-fact">${esc(c.funFact)}</p>`:""}${c.quote?`<blockquote class="detail-quote">“${esc(c.quote)}”</blockquote>`:""}<div class="detail-tags">${c.talent?`<span>✦ ${esc(c.talent)}</span>`:""}${c.superpower?`<span>★ ${esc(c.superpower)}</span>`:""}</div></div></div>
    <div class="detail-actions"><button class="delete-button" data-delete="${c.id}">Eliminar cromo</button><button class="button button-dark" data-edit="${c.id}">Editar cromo ↗</button></div>`;
    editor.close();detail.showModal();
  }
  function createAlbum(name){
    const clean=name.trim();if(!clean)return;
    const a={id:(crypto.randomUUID?crypto.randomUUID():String(Date.now())),name:clean,createdAt:Date.now()};
    albums.push(a);if(!saveAll())return;
    albumDialog.close();renderAlbums();openAlbum(a.id);
  }
  $("openAlbums").addEventListener("click",showAlbumHub);
  $("goAlbums").addEventListener("click",showAlbumHub);
  $("createAlbum").addEventListener("click",()=>{ $("albumName").value="";albumDialog.showModal();});
  $("albumGrid").addEventListener("click",e=>{const b=e.target.closest("[data-album]");if(b)openAlbum(b.dataset.album);if(e.target.closest("#createFirstAlbum")){$("albumName").value="";albumDialog.showModal()}});
  $("albumForm").addEventListener("submit",e=>{e.preventDefault();createAlbum($("albumName").value)});
  $("backToAlbums").addEventListener("click",showAlbumHub);
  $("familyGrid").addEventListener("click",e=>{const b=e.target.closest("[data-family]");if(b)openFamily(b.dataset.family)});
  $("backToFamilies").addEventListener("click",showAlbumHub);
  $("previousPage").addEventListener("click",()=>turnPage(-1));
  let bookTouchStartX = 0;
  $("bookPaper").addEventListener("touchstart",e=>{bookTouchStartX=e.changedTouches[0].screenX},{passive:true});
  $("bookPaper").addEventListener("touchend",e=>{
    const delta=e.changedTouches[0].screenX-bookTouchStartX;
    if(Math.abs(delta)>55)turnPage(delta<0?1:-1);
  },{passive:true});
  document.addEventListener("keydown",e=>{
    if($("branchPage").hidden||editor.open||detail.open||albumDialog.open)return;
    if(e.key==="ArrowRight")turnPage(1);
    if(e.key==="ArrowLeft")turnPage(-1);
  });
  $("nextPage").addEventListener("click",()=>turnPage(1));
  $("bookSpread").addEventListener("wheel",e=>{
    if(Math.abs(e.deltaY)<18)return;
    e.preventDefault();
    turnPage(e.deltaY>0?1:-1);
  },{passive:false});
  ["addEmpty"].forEach(id=>$(id).addEventListener("click",()=>openEditor()));
  $("addBranchCard").addEventListener("click",()=>openEditor());
  $("searchInput").addEventListener("input",render);
  document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()}));
  grid.addEventListener("click",e=>{ if(e.target.closest("[data-add-placeholder]")){openEditor();return} const c=e.target.closest("[data-id]");if(c)openDetail(c.dataset.id) });
  grid.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-id]")){e.preventDefault();openDetail(e.target.dataset.id)}});
  $("photoInput").addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith("image/")){alert("Escolhe um ficheiro de imagem.");return}if(f.size>5*1024*1024){alert("A fotografia deve ter menos de 5 MB.");e.target.value="";return}const reader=new FileReader();reader.onload=()=>{photoData=String(reader.result);updatePhotoPreview()};reader.readAsDataURL(f)});
  $("removePhoto").addEventListener("click",()=>{photoData="";$("photoInput").value="";updatePhotoPreview()});
  $("cardForm").addEventListener("submit",e=>{
    e.preventDefault();const name=$("personName").value.trim();if(!name)return;
    const c={id:editingId||(crypto.randomUUID?crypto.randomUUID():String(Date.now())),albumId:activeAlbumId,name,nickname:$("nickname").value.trim(),number:Number($("cardNumber").value)||(currentCards().length+1),category:$("category").value,familyGroup:$("familyGroup").value,birthday:$("birthday").value,funFact:$("funFact").value.trim(),quote:$("quote").value.trim(),talent:$("talent").value.trim(),superpower:$("superpower").value.trim(),photo:photoData};
    if(editingId)cards=cards.map(x=>x.id===editingId?{...c,albumId:cards.find(y=>y.id===editingId)?.albumId||activeAlbumId}:x);else cards.push(c);
    if(!saveAll())return;editor.close();render();renderFamilyHub();renderAlbums();
  });
  document.addEventListener("click",e=>{
    if(e.target.closest("[data-close]")){editor.close();detail.close();albumDialog.close()}
    const edit=e.target.closest("[data-edit]");if(edit)openEditor(cards.find(c=>c.id===edit.dataset.edit));
    const del=e.target.closest("[data-delete]");if(del){const c=cards.find(x=>x.id===del.dataset.delete);if(c&&confirm(`Queres mesmo eliminar o cromo de ${c.name}?`)){cards=cards.filter(x=>x.id!==c.id);saveAll();detail.close();render();renderFamilyHub();renderAlbums()}}
  });
  [editor,detail,albumDialog].forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close()}));
  initialize();
})();