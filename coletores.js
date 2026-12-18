/* =========================================================================
   Núcleo Reposição — Controle de Coletores (Lançamentos > Controle de Coletores)
   Cadastro dos coletores da Reposição: ID, nome, login, senhas (coletor, Winthor, Remote Desktop), quem usa (com foto e cargo),
   setor, último inventário, observações, termo de compromisso (gerar PDF → assinar → anexar o escaneado),
   transferência e troca de coletor entre funcionários, histórico por coletor (drilldown), cards-resumo,
   próximo inventário (sextas-feiras) e exportação da página em PNG ou PDF (1 folha A4).
   Dados: abas COLETORES e COLETORES_HIST (Apps Script, lanc_coletor_*).
   Depende de lancamentos.js (LancUI) e feedbacks.js (FeedbackAdv.buscarAnexo/verAnexo/baixarAnexo).
   ========================================================================= */
const COLETOR_INV_DIAS = 90;        // inventário "vencido" depois de N dias (ou nunca feito)
const COLETOR_STATUS = ["Ativo", "Manutenção", "Baixado"];
const COLETOR_DIA_INVENTARIO = 5;   // os inventários são sempre às sextas-feiras (0 = domingo … 5 = sexta)
const COLETOR_DIAS_SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

Object.assign(LancUI, {
  col: { itens:null, hist:[], erro:"", q:"", setor:"", status:"", termo:"", inv:"", carregando:false, fotos:null, fotosCarregando:false, sel:"", migracao:null },

  renderColetores(){ this.abrir("lcoletores", this._coletores); },

  _coletores(pane){
    pane.innerHTML = `<div class="panel col-head">
        ${this.cabecalho("Controle de Coletores", "Cadastre os coletores da Reposição, transfira ou troque entre funcionários, gere o termo de compromisso, anexe o termo assinado (foto ou PDF) e acompanhe quem usa cada equipamento, o setor, o histórico e o inventário.")}
        <div class="adm-actions" style="margin:0">
          <button type="button" class="btn btn-primary" id="col-novo">＋ Novo coletor</button>
          <button type="button" class="btn btn-outline" id="col-transf" title="Passar um coletor para outro funcionário">➡️ Transferir coletor</button>
          <button type="button" class="btn btn-outline" id="col-troca" title="Trocar um coletor com o de outro funcionário">🔁 Trocar coletor</button>
          <button type="button" class="btn btn-outline" id="col-reload">Atualizar</button>
          <button type="button" class="btn btn-outline" id="col-png" title="Baixar esta página como imagem PNG">⬇ PNG</button>
          <button type="button" class="btn btn-outline" id="col-pdf" title="Baixar esta página em PDF, tudo em 1 folha A4">⬇ PDF A4</button>
        </div>
      </div>
      <div id="col-aviso"></div>
      <div id="col-cards"></div>
      <div class="panel" id="col-lista"></div>`;
    document.getElementById("col-novo").addEventListener("click", ()=> this.colEditar(null));
    document.getElementById("col-transf").addEventListener("click", ()=> this.colTransferir(null));
    document.getElementById("col-troca").addEventListener("click", ()=> this.colTrocar(null));
    document.getElementById("col-reload").addEventListener("click", ()=> this.colCarregar(true));
    document.getElementById("col-png").addEventListener("click", ()=> this.colExportar("png"));
    document.getElementById("col-pdf").addEventListener("click", ()=> this.colExportar("pdf"));
    this.colCarregar(!this.col.itens);
    if(this.col.itens) this.colDesenhar();
  },

  async colCarregar(forcar){
    const st = this.col;
    if(st.carregando) return;
    if(!forcar && st.itens) return;
    st.carregando = true; st.erro = "";
    const box = document.getElementById("col-lista"); if(box && !st.itens) box.innerHTML = `<p class="small-muted">Carregando coletores…</p>`;
    try{
      const r = await Api.call({ acao:"lanc_coletor_listar" });
      if(r && r.ok){
        st.itens = r.itens || []; st.hist = r.hist || []; st.hoje = r.hoje;
        const m = r.migracao; if(m && (m.linhasCaixa || (m.senhas||[]).length)) st.migracao = m;
      } else st.erro = (r && r.erro) || "Não foi possível carregar os coletores.";
    }catch(e){ st.erro = e.message; }
    st.carregando = false;
    this.colDesenhar();
    this.colFotos();
  },
  /** fotos dos funcionários (as mesmas do Quadro): { matrícula sem zeros → data URL } */
  async colFotos(){
    const st = this.col; if(st.fotos || st.fotosCarregando) return;
    st.fotosCarregando = true;
    try{
      const f = await Api.call({ acao:"tv_fotos_ler" }), m = {};
      if(f && f.ok) Object.keys(f.fotos||{}).forEach(k=>{ m[this.colChaveMat(k)] = f.fotos[k]; });
      st.fotos = m; this.colDesenharLista();
    }catch(e){ st.fotos = {}; }
    st.fotosCarregando = false;
  },

  /* ---------------- utilidades ---------------- */
  colChaveMat(m){ return String(m||"").replace(/\D/g, "").replace(/^0+/, ""); },
  colNorm(s){ return String(s==null ? "" : s).toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Z0-9]/g, ""); },
  colCargo(mat){ const p = (this.ctx.pessoas||[]).find(x=> this.soDigitos(x.mat) === this.soDigitos(mat)); return (p && p.cargo) || ""; },
  colPorLinha(l){ return (this.col.itens||[]).find(x=>x.linha === Number(l)); },
  colPorId(id){ return (this.col.itens||[]).find(x=>x.id === id); },
  /** acha um coletor pelo ID (ou pelo nome do coletor) digitado, ignorando maiúsculas e símbolos */
  colAchar(texto, exceto){
    const n = this.colNorm(texto); if(!n) return null;
    return (this.col.itens||[]).find(c=> c.linha !== exceto && (this.colNorm(c.id) === n || (c.nome && this.colNorm(c.nome) === n))) || null;
  },
  colMaiusculo(el){ const a = el.selectionStart, b = el.selectionEnd; el.value = el.value.toUpperCase(); try{ el.setSelectionRange(a, b); }catch(e){} },
  colIniciais(nome){ const p = String(nome||"").trim().split(/\s+/).filter(Boolean); return ((p[0]||"?")[0] + (p.length > 1 ? p[p.length-1][0] : "")).toUpperCase(); },
  colAvatar(mat, nome){
    const f = this.col.fotos && this.col.fotos[this.colChaveMat(mat)];
    return f ? `<img class="col-av" src="${f}" alt="">` : `<span class="col-av col-av-i" aria-hidden="true">${this.h(this.colIniciais(nome))}</span>`;
  },
  colDatalistColetores(id){
    const it = (this.col.itens||[]).filter(c=>c.status !== "Baixado").sort((a,b)=> String(a.id).localeCompare(String(b.id), undefined, { numeric:true }));
    return `<datalist id="${id}">${it.map(c=>`<option value="${this.h(c.id)}">${this.h(c.nome||"")} · ${c.colab ? this.h(c.colab) : "sem usuário"}</option>`).join("")}</datalist>`;
  },

  /* ---------------- números ---------------- */
  colDias(iso){ if(!iso) return null; const a = this.isoParaData(iso), b = new Date(); b.setHours(0,0,0,0); a.setHours(0,0,0,0); return Math.round((b - a) / 86400000); },
  colInvVencido(c){ const d = this.colDias(c.inv); return c.status !== "Baixado" && (d === null || d > COLETOR_INV_DIAS); },
  /** próxima sexta-feira (hoje conta, se for sexta) */
  colProximoInv(){
    const hoje = this.hojeISO(), d = this.isoParaData(hoje), falta = (COLETOR_DIA_INVENTARIO - d.getDay() + 7) % 7;
    return { iso: this.somaDias(hoje, falta), dias: falta, dia: COLETOR_DIAS_SEMANA[COLETOR_DIA_INVENTARIO] };
  },
  colResumo(){
    const it = this.col.itens || [], vivos = it.filter(c=>c.status !== "Baixado"), porSetor = new Map();
    vivos.forEach(c=>{ const k = c.setor || "Sem setor"; porSetor.set(k, (porSetor.get(k)||0) + 1); });
    const semUsuario = vivos.filter(c=>!c.mat), manut = vivos.filter(c=>c.status === "Manutenção");
    const ultInv = vivos.map(c=>c.inv).filter(Boolean).sort().pop() || "";
    return {
      total: vivos.length, baixados: it.length - vivos.length, manut: manut.length, manutSemUsuario: manut.filter(c=>!c.mat).length,
      atribuidos: vivos.filter(c=>c.mat).length,
      naoAtribuidos: semUsuario.filter(c=>c.status !== "Manutenção").length,          // sem usuário e disponíveis (os que estão em manutenção contam só no card de manutenção)
      comTermo: vivos.filter(c=>c.termo).length, semTermo: vivos.filter(c=>c.mat && !c.termo).length,
      invVencido: vivos.filter(c=>this.colInvVencido(c)).length, ultInv: ultInv, diasUltInv: ultInv ? this.colDias(ultInv) : null,
      porSetor: Array.from(porSetor.entries()).sort((a,b)=>b[1]-a[1])
    };
  },

  /* ---------------- tela ---------------- */
  colFiltrados(){
    const st = this.col, q = normStr(st.q || "");
    return (st.itens||[]).filter(c=>
      (!q || normStr([c.id,c.nome,c.login,c.winthor,c.mat,c.colab,c.setor,c.obs,this.colCargo(c.mat)].join(" ")).includes(q)) &&
      (!st.setor || c.setor === st.setor) && (!st.status || c.status === st.status) &&
      (!st.termo || (st.termo === "com" ? !!c.termo : !c.termo)) && (!st.inv || this.colInvVencido(c)));
  },
  colFiltrosTexto(){
    const st = this.col, p = [];
    if(st.q) p.push(`busca “${st.q}”`); if(st.setor) p.push(`setor ${st.setor}`); if(st.status) p.push(`status ${st.status}`);
    if(st.termo) p.push(st.termo === "com" ? "com termo" : "sem termo"); if(st.inv) p.push("inventário vencido");
    return p.length ? "Filtros: " + p.join(" · ") : "";
  },
  colCards(R){
    const prox = this.colProximoInv(), dU = R.diasUltInv;
    const inf = R.ultInv
      ? `<div class="col-inv-info"><span>Último dia inventariado: <strong>${this.br(R.ultInv)}</strong></span><span><strong>${dU}</strong> ${dU === 1 ? "dia" : "dias"} desde o último inventário</span></div>`
      : `<div class="col-inv-info"><span>Nenhum inventário registrado ainda</span></div>`;
    return `<div class="cards-grid col-cards">
        <div class="card"><div class="card-label">Total de coletores</div><div class="card-value">${R.total}</div><div class="small-muted">${R.baixados ? R.baixados + " baixado(s) fora da conta" : "em operação"}</div></div>
        <div class="card"><div class="card-label">Atribuídos</div><div class="card-value">${R.atribuidos}</div><div class="small-muted">${R.total ? Math.round(R.atribuidos / R.total * 100) : 0}% do total</div></div>
        <div class="card ${R.naoAtribuidos?'warn':''}"><div class="card-label">Coletores não atribuídos</div><div class="card-value">${R.naoAtribuidos}</div><div class="small-muted">${R.naoAtribuidos ? "sem usuário e disponíveis" : "todos com usuário"}${R.manutSemUsuario ? " · +" + R.manutSemUsuario + " em manutenção" : ""}</div></div>
        <div class="card"><div class="card-label">Em manutenção</div><div class="card-value">${R.manut}</div><div class="small-muted">${R.manut ? "marcados como em manutenção" : "nenhum no momento"}</div></div>
        <div class="card ${R.semTermo?'neg':''}"><div class="card-label">Sem termo assinado</div><div class="card-value ${R.semTermo?'neg':''}">${R.semTermo}</div><div class="small-muted">${R.comTermo} com termo</div></div>
        <div class="card ${R.invVencido?'warn':''}"><div class="card-label">Inventário vencido</div><div class="card-value">${R.invVencido}</div><div class="small-muted">mais de ${COLETOR_INV_DIAS} dias ou nunca</div>${inf}</div>
        <div class="card"><div class="card-label">Próximo inventário</div><div class="card-value">${this.br(prox.iso)}</div><div class="small-muted">${prox.dia} · ${prox.dias === 0 ? "é hoje" : prox.dias === 1 ? "amanhã" : "em " + prox.dias + " dias"}</div></div>
      </div>
      <div class="col-chips">${R.porSetor.map(([s,n])=>`<span class="col-chip"><strong>${n}</strong> ${this.h(s)}</span>`).join("") || '<span class="small-muted">Nenhum coletor cadastrado ainda.</span>'}</div>`;
  },
  colAvisoMigracao(){
    const m = this.col.migracao, aviso = document.getElementById("col-aviso"); if(!aviso) return;
    if(!m){ aviso.innerHTML = ""; return; }
    const s = m.senhas || [];
    aviso.innerHTML = `<div class="hint-box col-mig"><button type="button" class="btn btn-outline btn-sm col-mig-x" id="col-mig-x">Entendi</button>
        <strong>Dados padronizados automaticamente</strong>
        ${m.linhasCaixa ? `<div>• ${m.linhasCaixa} coletor(es) tiveram ID, nome e login do coletor passados para CAIXA ALTA.</div>` : ""}
        ${s.length ? `<div>• ${s.length} senha(s) foram movidas de <em>Observações</em> para <em>Senha Remote Desktop</em> (o texto original ficou registrado no log):
          <ul class="col-mig-l">${s.map(x=>`<li><strong>${this.h(x.id)}</strong> — senha <code>${this.h(x.senha)}</code> <span class="small-muted">(estava em Observações: “${this.h(x.obs)}”)</span></li>`).join("")}</ul></div>` : ""}</div>`;
    document.getElementById("col-mig-x").addEventListener("click", ()=>{ this.col.migracao = null; aviso.innerHTML = ""; });
  },
  colDesenhar(){
    const st = this.col, cards = document.getElementById("col-cards"), box = document.getElementById("col-lista");
    if(!box) return;
    if(st.erro){ box.innerHTML = `<div class="error-box">${this.h(st.erro)}</div><button class="btn btn-outline" id="col-retry">Tentar novamente</button>`; document.getElementById("col-retry").addEventListener("click", ()=> this.colCarregar(true)); return; }
    if(!st.itens){ return; }
    cards.innerHTML = this.colCards(this.colResumo());
    this.colAvisoMigracao();
    const setores = Array.from(new Set((this.ctx.listas.SETOR_COLETOR||[]).concat((st.itens||[]).map(c=>c.setor).filter(Boolean))));
    const lista = this.colFiltrados();
    const sel = (id, atual, ops)=> `<select id="${id}">${ops.map(([v,t])=>`<option value="${this.h(v)}" ${v===atual?"selected":""}>${this.h(t)}</option>`).join("")}</select>`;
    box.innerHTML = `<div class="adm-head"><h2 class="adm-h">Coletores <span class="small-muted">(${lista.length} de ${st.itens.length})</span></h2>
        <div class="adm-head-r col-filtros">
          <input type="search" id="col-q" placeholder="Buscar ID, nome, login, usuário…" value="${this.h(st.q)}" autocomplete="off">
          ${sel("col-fs", st.setor, [["","Todos os setores"]].concat(setores.map(s=>[s,s])))}
          ${sel("col-fst", st.status, [["","Todos os status"]].concat(COLETOR_STATUS.map(s=>[s,s])))}
          ${sel("col-ft", st.termo, [["","Termo: todos"],["com","Com termo"],["sem","Sem termo"]])}
          ${sel("col-fi", st.inv, [["","Inventário: todos"],["1","Vencido"]])}
        </div></div>
      <div class="table-wrap col-wrap"><table class="data-table col-table">
        <colgroup><col style="width:8%"><col style="width:7%"><col style="width:7%"><col style="width:7%"><col style="width:7%"><col style="width:15%"><col style="width:8%"><col style="width:7%"><col style="width:8%"><col style="width:8%"><col style="width:9%"><col style="width:9%"></colgroup>
        <thead><tr><th>ID</th><th>Coletor</th><th>Login coletor</th><th>Senha Remote Desktop</th><th>Login Winthor</th><th>Atribuído a</th><th>Cargo</th><th>Setor</th><th>Últ. inventário</th><th>Termo</th><th>Observações</th><th class="col-act-th">Ações</th></tr></thead>
        <tbody>${lista.map(c=>this.colLinha(c)).join("") || `<tr><td colspan="12" class="small-muted">Nenhum coletor encontrado.</td></tr>`}</tbody></table></div>
      <div id="col-hist-box">${this.colHistHtml()}</div>`;
    const re = ()=>{ st.q = document.getElementById("col-q").value; this.colDesenharLista(); };
    document.getElementById("col-q").addEventListener("input", re);
    [["col-fs","setor"],["col-fst","status"],["col-ft","termo"],["col-fi","inv"]].forEach(([id,k])=> document.getElementById(id).addEventListener("change", e=>{ st[k] = e.target.value; this.colDesenharLista(); }));
    this.colLigarLinhas(box);
  },
  /** refiltra só a tabela e o histórico (mantém o foco na busca) */
  colDesenharLista(){
    const st = this.col, box = document.getElementById("col-lista"); if(!box || !st.itens) return;
    const lista = this.colFiltrados(), tb = box.querySelector("tbody"), ttl = box.querySelector(".adm-h .small-muted");
    if(!tb) return;
    tb.innerHTML = lista.map(c=>this.colLinha(c)).join("") || `<tr><td colspan="12" class="small-muted">Nenhum coletor encontrado.</td></tr>`;
    if(ttl) ttl.textContent = `(${lista.length} de ${st.itens.length})`;
    const hb = document.getElementById("col-hist-box"); if(hb) hb.innerHTML = this.colHistHtml();
    this.colLigarLinhas(box);
  },
  colBotoesTermo(c){
    const u = this.h(c.termo).replace(/'/g, "&#39;"), t = this.h("Termo de compromisso — coletor " + c.id + (c.colab ? " — " + c.colab : "")).replace(/'/g, "&#39;");
    return `<span class="col-termo-btns"><button type="button" class="btn btn-outline btn-sm col-ic" data-col-eye="${c.linha}" title="Ver o termo (passe o mouse para pré-visualizar)" aria-label="Ver o termo" onclick="event.stopPropagation();FeedbackAdv.verAnexo('${u}','${t}')">${Icons.svg("eye",16)}</button>
      <button type="button" class="btn btn-outline btn-sm col-ic" title="Baixar o termo" aria-label="Baixar o termo" onclick="event.stopPropagation();FeedbackAdv.baixarAnexo('${u}')">${Icons.svg("download",16)}</button></span>`;
  },
  colLinha(c){
    const dias = this.colDias(c.inv), venc = this.colInvVencido(c), cargo = c.mat ? this.colCargo(c.mat) : "";
    const termo = c.termo ? `<span class="adm-tag acc">✔ assinado</span> ${typeof FeedbackAdv !== "undefined" ? this.colBotoesTermo(c) : ""}`
      : (c.mat ? `<span class="adm-tag rep">⚠ sem termo</span>` : `<span class="small-muted">—</span>`);
    const status = c.status !== "Ativo" ? ` <span class="adm-tag ${c.status==="Baixado"?"err":"rep"}">${this.h(c.status)}</span>` : "";
    const hist = (txt)=> `<button type="button" class="col-id-link" data-col-hist="${this.h(c.id)}" title="Ver o histórico deste coletor">${txt}</button>`;
    return `<tr class="${c.status==="Baixado"?"col-baixado":""} ${this.col.sel === c.id ? "col-sel" : ""}">
      <td>${hist("<strong>"+this.h(c.id)+"</strong>")}${status}</td><td>${c.nome ? hist(this.h(c.nome)) : "—"}</td><td>${this.h(c.login||"—")}</td>
      <td>${c.senhaRdp ? `<span class="col-senha">${this.h(c.senhaRdp)}</span>` : "—"}</td><td>${this.h(c.winthor||"—")}</td>
      <td>${c.mat ? `<div class="col-user">${this.colAvatar(c.mat, c.colab)}<div class="col-user-t"><strong>${this.h(c.colab||"")}</strong><span class="small-muted">${this.h(c.mat)}</span></div></div>` : '<span class="small-muted">sem usuário</span>'}</td>
      <td>${cargo ? this.h(cargo) : "—"}</td>
      <td>${this.h(c.setor||"—")}</td>
      <td class="${venc?'cell-neg':''}">${c.inv ? this.br(c.inv) + ` <span class="small-muted">(${dias}d)</span>` : '<span class="small-muted">nunca</span>'}</td>
      <td class="col-termo">${termo}</td>
      <td class="col-obs">${this.h(c.obs||"")}</td>
      <td class="col-act"><div class="col-acts">
        <button type="button" class="btn btn-outline btn-sm col-ic" data-col-ed="${c.linha}" title="Editar" aria-label="Editar">✏️</button>
        <button type="button" class="btn btn-outline btn-sm col-ic" data-col-tr="${c.linha}" title="Transferir para outro funcionário" aria-label="Transferir">➡️</button>
        <button type="button" class="btn btn-outline btn-sm col-ic" data-col-tk="${c.linha}" title="Trocar com outro funcionário" aria-label="Trocar">🔁</button>
        <button type="button" class="btn btn-outline btn-sm col-ic" data-col-pdf="${c.linha}" title="Gerar o termo de compromisso em PDF" aria-label="Gerar termo">📄</button>
        <button type="button" class="btn ${c.termo?'btn-outline':'btn-primary'} btn-sm col-ic" data-col-ax="${c.linha}" title="${c.termo?"Trocar o termo assinado":"Anexar o termo assinado (foto ou PDF)"}" aria-label="Anexar termo">📎</button></div></td></tr>`;
  },
  colLigarLinhas(box){
    const por = (l)=> this.colPorLinha(l);
    box.querySelectorAll("[data-col-ed]").forEach(b=> b.addEventListener("click", ()=> this.colEditar(por(b.dataset.colEd))));
    box.querySelectorAll("[data-col-tr]").forEach(b=> b.addEventListener("click", ()=> this.colTransferir(por(b.dataset.colTr))));
    box.querySelectorAll("[data-col-tk]").forEach(b=> b.addEventListener("click", ()=> this.colTrocar(por(b.dataset.colTk))));
    box.querySelectorAll("[data-col-pdf]").forEach(b=> b.addEventListener("click", ()=> this.colGerarTermo(por(b.dataset.colPdf))));
    box.querySelectorAll("[data-col-ax]").forEach(b=> b.addEventListener("click", ()=> this.colAnexar(por(b.dataset.colAx))));
    box.querySelectorAll("[data-col-hist]").forEach(b=> b.addEventListener("click", ()=> this.colAbrirHist(b.dataset.colHist)));
    box.querySelectorAll("[data-col-hist-x]").forEach(b=> b.addEventListener("click", ()=> this.colAbrirHist("")));
    box.querySelectorAll("[data-col-eye]").forEach(b=>{
      const c = por(b.dataset.colEye);
      b.addEventListener("mouseenter", ()=> this.colPreviaAgendar(b, c));
      b.addEventListener("mouseleave", ()=> this.colPreviaFechar(true));
    });
  },

  /* ---------------- histórico do coletor (drilldown) ---------------- */
  colAbrirHist(id){
    const st = this.col; st.sel = (id && st.sel !== id) ? id : "";
    this.colDesenharLista();
    if(st.sel){ const el = document.getElementById("col-hist"); if(el) el.scrollIntoView({ behavior:"smooth", block:"nearest" }); }
  },
  colDetalhe(t){ return this.h(t).replace(/(https?:\/\/[^\s<]+)/g, u=>`<a href="${u}" target="_blank" rel="noopener">abrir termo</a>`); },
  colEvTag(ev){
    const cls = /Cadastro|Atribuição/.test(ev) ? "acc" : /Transfer|Troca|Libera/.test(ev) ? "rep" : "";
    return `<span class="adm-tag ${cls}">${this.h(ev || "Alteração")}</span>`;
  },
  colHistHtml(){
    const st = this.col; if(!st.sel) return "";
    const c = this.colPorId(st.sel); if(!c) return "";
    const ev = (st.hist||[]).map((h, i)=>({ h, i })).filter(x=> this.colNorm(x.h.id) === this.colNorm(c.id))
      .sort((a,b)=> a.h.d < b.h.d ? 1 : a.h.d > b.h.d ? -1 : b.i - a.i).map(x=>x.h);
    const quem = (h)=>{ const nome = h.colab || this.nomeDe(h.mat); return h.mat ? `<strong>${this.h(nome||"")}</strong> <span class="small-muted">${this.h(h.mat)}</span>` : '<span class="small-muted">sem usuário</span>'; };
    return `<div class="col-hist" id="col-hist">
      <div class="col-hist-h"><h3>📜 Histórico do coletor <strong>${this.h(c.id)}</strong>${c.nome ? ` <span class="small-muted">${this.h(c.nome)}</span>` : ""}</h3>
        <button type="button" class="btn btn-outline btn-sm" data-col-hist-x>Fechar</button></div>
      <p class="small-muted" style="margin:0 0 8px">Agora: ${c.mat ? "com <strong>" + this.h(c.colab||c.mat) + "</strong>" : "sem usuário"} · ${this.h(c.setor||"sem setor")} · ${this.h(c.status)} · ${ev.length} movimentação(ões) registrada(s)</p>
      <div class="table-wrap col-wrap"><table class="data-table col-table col-hist-table">
        <colgroup><col style="width:9%"><col style="width:13%"><col style="width:22%"><col style="width:10%"><col style="width:9%"><col style="width:25%"><col style="width:12%"></colgroup>
        <thead><tr><th>Data</th><th>Evento</th><th>Usuário</th><th>Setor</th><th>Status</th><th>Detalhe</th><th>Registrado por</th></tr></thead>
        <tbody>${ev.map(h=>`<tr><td>${this.br(h.d)}</td><td>${this.colEvTag(h.evento)}</td><td>${quem(h)}</td><td>${this.h(h.setor||"—")}</td><td>${this.h(h.status)}</td><td class="col-obs">${this.colDetalhe(h.detalhe||"")}</td><td class="small-muted">${this.h(h.user||"")}</td></tr>`).join("")
          || `<tr><td colspan="7" class="small-muted">Ainda não há movimentações registradas para este coletor. A partir de agora, cadastro, atribuição, transferência, troca, mudança de setor/status e inventário aparecem aqui.</td></tr>`}</tbody></table></div></div>`;
  },

  /* ---------------- pré-visualização do termo (passar o mouse no olho) ---------------- */
  _previaT:null, _previaH:null, _previaCache:{},
  colPreviaAgendar(btn, c){ clearTimeout(this._previaT); clearTimeout(this._previaH); this._previaT = setTimeout(()=> this.colPreviaAbrir(btn, c), 280); },
  colPreviaFechar(comAtraso){
    clearTimeout(this._previaT); clearTimeout(this._previaH);
    const f = ()=>{ const p = document.getElementById("col-previa"); if(p) p.remove(); };
    if(comAtraso) this._previaH = setTimeout(f, 160); else f();
  },
  async colPreviaAbrir(btn, c){
    if(!c || !c.termo || typeof FeedbackAdv === "undefined") return;
    this.colPreviaFechar(false);
    const pv = document.createElement("div"); pv.id = "col-previa"; pv.className = "col-previa";
    pv.innerHTML = `<div class="col-previa-h">Termo — ${this.h(c.id)}${c.colab ? " · " + this.h(c.colab) : ""}</div><div class="col-previa-b">Carregando pré-visualização…</div>`;
    document.body.appendChild(pv);
    const r = btn.getBoundingClientRect(), w = 380, h = 500;
    let left = r.left - w - 10; if(left < 8) left = Math.min(r.right + 10, window.innerWidth - w - 8);
    pv.style.left = Math.max(8, left) + "px"; pv.style.top = Math.max(8, Math.min(r.top - 40, window.innerHeight - h - 8)) + "px";
    pv.addEventListener("mouseenter", ()=>{ clearTimeout(this._previaH); });
    pv.addEventListener("mouseleave", ()=> this.colPreviaFechar(true));
    try{
      let a = this._previaCache[c.termo];
      if(!a){ const r2 = await FeedbackAdv.buscarAnexo(c.termo); a = { url:URL.createObjectURL(r2.blob), mime:r2.mime }; this._previaCache[c.termo] = a; }
      if(!pv.isConnected) return;
      pv.querySelector(".col-previa-b").innerHTML = /^image\//.test(a.mime) ? `<img src="${a.url}" alt="Termo assinado">` : `<iframe src="${a.url}#toolbar=0&navpanes=0&view=FitH" title="Pré-visualização do termo"></iframe>`;
    }catch(e){
      if(pv.isConnected) pv.querySelector(".col-previa-b").textContent = e.message || "Não foi possível abrir o termo.";
    }
  },

  /* ---------------- cadastro / edição ---------------- */
  colEditar(c){
    const novo = !c; c = c || { id:"", nome:"", login:"", senhaCol:"", senhaRdp:"", winthor:"", senhaWin:"", mat:"", colab:"", setor:"", inv:"", obs:"", status:"Ativo", dtAtrib:"" };
    const setores = Array.from(new Set((this.ctx.listas.SETOR_COLETOR||[]).concat(c.setor ? [c.setor] : [])));
    const ta = `padding:9px 10px;border:1.5px solid var(--gray-200);border-radius:8px;font-size:14px;font-family:inherit;text-transform:none;letter-spacing:0;font-weight:500;`;
    const sug = (m)=>{ const d = this.soDigitos(m); return d.length > 4 ? d.slice(-4) : d; };     // senha Remote Desktop sugerida: 4 últimos dígitos do código do funcionário
    UI.openModal(`<div id="col-modal"><h3 style="margin-top:0">${novo ? "Novo coletor" : "Editar coletor " + this.h(c.id)}</h3>
      <div class="cx-sec">Equipamento</div>
      <div class="cx-g">
        <label>ID do coletor<input type="text" id="cx-id" class="cx-up" value="${this.h(String(c.id).toUpperCase())}" placeholder="Ex.: 7Q6220300198" autocomplete="off"></label>
        <label>Nome do coletor<input type="text" id="cx-nome" class="cx-up" value="${this.h(String(c.nome).toUpperCase())}" placeholder="Ex.: STA-COL15" autocomplete="off"></label>
        <div class="cx-full" id="cx-dup"></div>
        <label>Setor<select id="cx-setor" data-vazio="Selecione">${this.options(setores, c.setor, "Selecione")}</select></label>
        <label>Status<select id="cx-status">${COLETOR_STATUS.map(s=>`<option ${s===c.status?"selected":""}>${s}</option>`).join("")}</select></label>
        <div class="cx-full">${this.novoItem("SETOR_COLETOR", "cx-setor", "novo setor")}</div>
        <div class="cx-full"><span class="cx-lbl">Em manutenção?</span>
          <div class="cx-seg" id="cx-manut" role="group" aria-label="Em manutenção?"><button type="button" data-v="1">Sim</button><button type="button" data-v="0">Não</button></div>
          <small class="cx-dica">Só os coletores marcados como em manutenção entram no card “Em manutenção”.</small></div>
      </div>
      <div class="cx-sec">Acesso ao coletor</div>
      <div class="cx-g">
        <label>Login do coletor<input type="text" id="cx-login" class="cx-up" value="${this.h(String(c.login).toUpperCase())}" placeholder="Ex.: COL15" autocomplete="off"></label>
        <label>Senha do coletor<input type="text" id="cx-senhacol" value="${this.h(c.senhaCol)}" placeholder="Ex.: User@15" autocomplete="off"></label>
        <label class="cx-full">Senha Remote Desktop<input type="text" id="cx-senharp" value="${this.h(c.senhaRdp)}" placeholder="Ex.: 3928" autocomplete="off"><small class="cx-dica">Sugestão automática: os 4 últimos dígitos do código (matrícula) do funcionário. Pode alterar.</small></label>
      </div>
      <div class="cx-sec">Quem usa</div>
      <div class="cx-g">
        <label class="cx-full">Matrícula de quem usa<input type="text" id="cx-mat" inputmode="numeric" list="dl-cx" value="${this.h(c.mat)}" placeholder="Deixe em branco para cadastrar o coletor sem usuário" autocomplete="off"></label>
        <label>Nome (automático)<input type="text" id="cx-colab" readonly value="${this.h(c.colab)}" placeholder="—"></label>
        <label>Cargo (automático)<input type="text" id="cx-cargo" readonly value="${this.h(c.mat ? this.colCargo(c.mat) : "")}" placeholder="—"></label>
        <label>Login Winthor<input type="text" id="cx-winthor" value="${this.h(c.winthor)}" placeholder="Ex.: 10003928" autocomplete="off"></label>
        <label>Senha Winthor<input type="text" id="cx-senhawin" value="${this.h(c.senhaWin)}" placeholder="Ex.: 1" autocomplete="off"></label>
      </div>
      ${this.datalistPessoas("dl-cx", false)}
      <div class="cx-sec">Inventário e observações</div>
      <div class="cx-g">
        <label class="cx-full">Último inventário<span class="cx-data"><input type="date" id="cx-inv" value="${this.h(c.inv)}"><button type="button" class="btn btn-outline" id="cx-inv-hoje">Hoje</button></span></label>
        <label class="cx-full">Observações<textarea id="cx-obs" rows="3" style="${ta}">${this.h(c.obs)}</textarea></label>
      </div>
      <div id="cx-msg"></div>
      <div id="cx-pergunta"></div>
      <div class="adm-actions" id="cx-acoes"><button class="btn btn-outline" onclick="UI.closeModal()">Cancelar</button><button class="btn btn-primary" id="cx-salvar">${novo ? "Cadastrar" : "Salvar alterações"}</button></div></div>`);
    const $$ = (id)=> document.getElementById(id);
    this.ligarNovoItem($$("col-modal"));

    // ID, nome e login do coletor: sempre em CAIXA ALTA (já ao digitar)
    ["cx-id","cx-nome","cx-login"].forEach(id=> $$(id).addEventListener("input", ()=> this.colMaiusculo($$(id))));

    // "Em manutenção?" acompanha o status
    const segAtualizar = ()=>{ const on = $$("cx-status").value === "Manutenção"; $$("cx-manut").querySelectorAll("button").forEach(b=> b.classList.toggle("on", (b.dataset.v === "1") === on)); };
    $$("cx-manut").querySelectorAll("button").forEach(b=> b.addEventListener("click", ()=>{
      const sim = b.dataset.v === "1", s = $$("cx-status");
      if(sim) s.value = "Manutenção"; else if(s.value === "Manutenção") s.value = "Ativo";
      segAtualizar();
    }));
    $$("cx-status").addEventListener("change", segAtualizar); segAtualizar();

    // coletor que já existe: leva direto para a edição dele
    const checarDup = ()=>{
      const ex = this.colAchar($$("cx-id").value, novo ? 0 : c.linha), id = this.colNorm($$("cx-id").value);
      const dup = ex && id && this.colNorm(ex.id) === id ? ex : null;
      $$("cx-dup").innerHTML = dup ? `<div class="warn-box" style="margin:0">Já existe o coletor <strong>${this.h(dup.id)}</strong>${dup.nome ? " (" + this.h(dup.nome) + ")" : ""} — ${dup.colab ? "com " + this.h(dup.colab) : "sem usuário"}.
        <button type="button" class="btn btn-primary btn-sm" id="cx-dup-go" style="margin-left:8px">Ir para o coletor existente e editar</button></div>` : "";
      $$("cx-salvar").disabled = !!dup;
      if(dup) $$("cx-dup-go").addEventListener("click", ()=>{ UI.closeModal(); this.colEditar(dup); });
      return dup;
    };
    $$("cx-id").addEventListener("input", checarDup); checarDup();

    // matrícula → nome, cargo e sugestão da senha Remote Desktop
    const rdp = $$("cx-senharp");
    rdp.dataset.auto = (!rdp.value || (c.mat && rdp.value === sug(c.mat))) ? "1" : "";
    if(!rdp.value && c.mat){ rdp.value = sug(c.mat); }
    rdp.addEventListener("input", ()=>{ rdp.dataset.auto = (rdp.value === sug($$("cx-mat").value)) ? "1" : ""; });
    $$("cx-inv-hoje").addEventListener("click", ()=>{ $$("cx-inv").value = this.hojeISO(); });
    $$("cx-mat").addEventListener("input", ()=>{
      const m = this.soDigitos($$("cx-mat").value);
      $$("cx-colab").value = this.nomeDe(m) || ""; $$("cx-colab").placeholder = m ? "matrícula não encontrada" : "—";
      $$("cx-cargo").value = m ? this.colCargo(m) : "";
      if(rdp.dataset.auto === "1") rdp.value = sug(m);
    });

    const gravar = async ()=>{
      const id = $$("cx-id").value.trim().toUpperCase(), setor = $$("cx-setor").value, mat = this.soDigitos($$("cx-mat").value);
      const r = await this.enviar($$("cx-salvar"), { acao:"lanc_coletor_salvar", linha: novo ? 0 : c.linha, idOriginal:c.id, id, nome:$$("cx-nome").value.trim().toUpperCase(), login:$$("cx-login").value.trim().toUpperCase(),
        senhaCol:$$("cx-senhacol").value, senhaRdp:$$("cx-senharp").value, winthor:$$("cx-winthor").value, senhaWin:$$("cx-senhawin").value, mat, colab:$$("cx-colab").value, setor,
        status:$$("cx-status").value, inv:$$("cx-inv").value, obs:$$("cx-obs").value, dtAtrib: mat !== c.mat ? this.hojeISO() : c.dtAtrib });
      if(!r || !r.ok){ $$("cx-pergunta").innerHTML = ""; $$("cx-acoes").style.display = ""; return this.aviso("cx-msg", "erro", this.h((r && r.erro) || "Não foi possível salvar.")); }
      UI.closeModal(); toast(novo ? "Coletor cadastrado." : "Coletor atualizado."); this.colCarregar(true);
    };
    $$("cx-salvar").addEventListener("click", async ()=>{
      const id = $$("cx-id").value.trim(), setor = $$("cx-setor").value, mat = this.soDigitos($$("cx-mat").value);
      this.aviso("cx-msg", "", "");
      if(!id) return this.aviso("cx-msg", "erro", "Informe o ID do coletor.");
      if(checarDup()) return;
      if(mat && !setor) return this.aviso("cx-msg", "erro", "Escolha o setor do coletor que será atribuído.");
      if(mat && !this.nomeDe(mat)) return this.aviso("cx-msg", "erro", "Matrícula não encontrada no quadro.");
      // coletor novo, sem ninguém atribuído: pergunta se está em manutenção
      if(novo && !mat && $$("cx-status").value !== "Baixado"){
        $$("cx-acoes").style.display = "none";
        $$("cx-pergunta").innerHTML = `<div class="warn-box cx-pergunta"><strong>Este coletor ficou sem usuário. Ele está em manutenção?</strong>
          <div class="small-muted" style="margin:4px 0 10px">Sim: entra no card “Em manutenção”. Não: fica disponível e entra no card “Coletores não atribuídos”.</div>
          <div class="adm-actions" style="margin:0"><button type="button" class="btn btn-outline" id="cx-p-volta">Voltar</button>
          <button type="button" class="btn btn-outline" id="cx-p-nao">Não, está disponível</button><button type="button" class="btn btn-primary" id="cx-p-sim">Sim, está em manutenção</button></div></div>`;
        $$("cx-p-volta").addEventListener("click", ()=>{ $$("cx-pergunta").innerHTML = ""; $$("cx-acoes").style.display = ""; });
        $$("cx-p-nao").addEventListener("click", ()=>{ $$("cx-status").value = "Ativo"; segAtualizar(); gravar(); });
        $$("cx-p-sim").addEventListener("click", ()=>{ $$("cx-status").value = "Manutenção"; segAtualizar(); gravar(); });
        return;
      }
      gravar();
    });
  },

  /* ---------------- transferência ---------------- */
  colTransferir(pre){
    const st = this.col, hoje = this.hojeISO();
    UI.openModal(`<div id="col-modal"><h3 style="margin-top:0">Transferir coletor</h3>
      <p class="small-muted" style="margin-top:0">Passa o coletor para outro funcionário. O equipamento e o acesso ao coletor não mudam — só quem usa.</p>
      <div class="cx-sec">Coletor</div>
      <div class="cx-g">
        <label class="cx-full">Coletor (ID ou nome)<input type="text" id="tr-col" class="cx-up" list="dl-trc" value="${pre ? this.h(pre.id) : ""}" placeholder="Digite ou escolha o coletor" autocomplete="off"></label>
        <div class="cx-full" id="tr-atual"></div>
      </div>
      ${this.colDatalistColetores("dl-trc")}
      <div class="cx-sec">Novo usuário</div>
      <div class="cx-g">
        <label class="cx-full">Matrícula de quem vai receber<input type="text" id="tr-mat" inputmode="numeric" list="dl-tr" placeholder="Ex.: 10003928" autocomplete="off"></label>
        <label>Nome (automático)<input type="text" id="tr-nome" readonly placeholder="—"></label>
        <label>Cargo (automático)<input type="text" id="tr-cargo" readonly placeholder="—"></label>
        <label>Login Winthor<input type="text" id="tr-win" autocomplete="off"></label>
        <label>Senha Winthor<input type="text" id="tr-senhawin" autocomplete="off"></label>
        <label class="cx-full">Data da transferência<input type="date" id="tr-data" value="${this.h(hoje)}"></label>
      </div>
      ${this.datalistPessoas("dl-tr", true)}
      <div class="hint-box" style="margin:10px 0 0">O termo assinado atual (se houver) fica guardado no histórico do coletor. O novo usuário precisa assinar um novo termo.</div>
      <div id="tr-msg"></div>
      <div class="adm-actions"><button class="btn btn-outline" onclick="UI.closeModal()">Cancelar</button><button class="btn btn-primary" id="tr-ok">Transferir</button></div></div>`);
    const $$ = (id)=> document.getElementById(id);
    $$("tr-col").addEventListener("input", ()=> this.colMaiusculo($$("tr-col")));
    const atual = ()=> this.colAchar($$("tr-col").value);
    const msgs = ()=>{
      const c = atual(), m = this.soDigitos($$("tr-mat").value), out = [];
      $$("tr-atual").innerHTML = c ? `<div class="hint-box" style="margin:0">Coletor <strong>${this.h(c.id)}</strong>${c.nome ? " (" + this.h(c.nome) + ")" : ""} — ${c.colab ? "agora com <strong>" + this.h(c.colab) + "</strong> (" + this.h(c.mat) + ")" : "sem usuário"}.</div>`
        : ($$("tr-col").value ? `<div class="warn-box" style="margin:0">Coletor não encontrado.</div>` : "");
      if(m && this.nomeDe(m)){
        const outros = (st.itens||[]).filter(x=>x.mat === m && x.status !== "Baixado" && (!c || x.linha !== c.linha));
        if(outros.length) out.push(`<strong>${this.h(this.nomeDe(m))}</strong> já usa o coletor <strong>${outros.map(x=>this.h(x.id)).join(", ")}</strong>. Para trocar os dois entre si, use <em>Trocar coletor</em>.`);
      }
      this.aviso("tr-msg", out.length ? "aviso" : "", out.join("<br>"));
    };
    let winAuto = true;
    $$("tr-win").addEventListener("input", ()=>{ winAuto = false; });
    $$("tr-col").addEventListener("input", msgs);
    $$("tr-mat").addEventListener("input", ()=>{
      const m = this.soDigitos($$("tr-mat").value);
      $$("tr-nome").value = this.nomeDe(m) || ""; $$("tr-nome").placeholder = m ? "matrícula não encontrada" : "—"; $$("tr-cargo").value = m ? this.colCargo(m) : "";
      if(winAuto) $$("tr-win").value = this.nomeDe(m) ? m : "";
      msgs();
    });
    msgs();
    $$("tr-ok").addEventListener("click", async ()=>{
      const c = atual(), mat = this.soDigitos($$("tr-mat").value);
      if(!c) return this.aviso("tr-msg", "erro", "Escolha o coletor que será transferido.");
      if(!mat || !this.nomeDe(mat)) return this.aviso("tr-msg", "erro", "Informe a matrícula de quem vai receber (precisa existir no quadro).");
      if(c.mat === mat) return this.aviso("tr-msg", "erro", "Este coletor já está com " + this.h(this.nomeDe(mat)) + ".");
      const r = await this.enviar($$("tr-ok"), { acao:"lanc_coletor_transferir", linha:c.linha, idOriginal:c.id, mat, data:$$("tr-data").value, winthor:$$("tr-win").value, senhaWin:$$("tr-senhawin").value });
      if(!r || !r.ok) return this.aviso("tr-msg", "erro", this.h((r && r.erro) || "Não foi possível transferir."));
      UI.closeModal(); toast(`Coletor ${c.id} transferido para ${r.colab}.` + (r.termoArquivado ? " O termo anterior ficou no histórico." : "")); this.colCarregar(true);
    });
  },

  /* ---------------- troca ---------------- */
  colTrocar(pre){
    const st = this.col, hoje = this.hojeISO();
    UI.openModal(`<div id="col-modal"><h3 style="margin-top:0">Trocar coletor</h3>
      <p class="small-muted" style="margin-top:0">Troca o coletor escolhido com o de outro funcionário: cada um fica com o coletor do outro. Só “quem usa” muda — nada do equipamento nem do acesso ao coletor é alterado.</p>
      <div class="cx-sec">Coletor</div>
      <div class="cx-g">
        <label class="cx-full">Coletor (ID ou nome)<input type="text" id="tk-col" class="cx-up" list="dl-tkc" value="${pre ? this.h(pre.id) : ""}" placeholder="Digite ou escolha o coletor" autocomplete="off"></label>
        <div class="cx-full" id="tk-atual"></div>
      </div>
      ${this.colDatalistColetores("dl-tkc")}
      <div class="cx-sec">Trocar com o funcionário</div>
      <div class="cx-g">
        <label class="cx-full">Matrícula do outro funcionário<input type="text" id="tk-mat" inputmode="numeric" list="dl-tk" placeholder="Ex.: 10003928" autocomplete="off"></label>
        <label>Nome (automático)<input type="text" id="tk-nome" readonly placeholder="—"></label>
        <label>Cargo (automático)<input type="text" id="tk-cargo" readonly placeholder="—"></label>
        <div class="cx-full" id="tk-b"></div>
        <label class="cx-full">Data da troca<input type="date" id="tk-data" value="${this.h(hoje)}"></label>
      </div>
      ${this.datalistPessoas("dl-tk", true)}
      <div id="tk-prev"></div>
      <div class="hint-box" style="margin:10px 0 0">Os termos assinados atuais ficam guardados no histórico de cada coletor. Os dois funcionários precisam assinar um novo termo.</div>
      <div id="tk-msg"></div>
      <div class="adm-actions"><button class="btn btn-outline" onclick="UI.closeModal()">Cancelar</button><button class="btn btn-primary" id="tk-ok">Trocar</button></div></div>`);
    const $$ = (id)=> document.getElementById(id);
    $$("tk-col").addEventListener("input", ()=> this.colMaiusculo($$("tk-col")));
    const A = ()=> this.colAchar($$("tk-col").value);
    const candidatosB = ()=>{ const a = A(), m = this.soDigitos($$("tk-mat").value); return m ? (st.itens||[]).filter(x=>x.mat === m && x.status !== "Baixado" && (!a || x.linha !== a.linha)) : []; };
    const B = ()=>{ const l = candidatosB(); if(l.length <= 1) return l[0] || null; const s = $$("tk-bsel"); return (s && l.find(x=>String(x.linha) === s.value)) || l[0]; };
    const desenhar = ()=>{
      const a = A(), m = this.soDigitos($$("tk-mat").value), nomeB = this.nomeDe(m), lb = candidatosB();
      $$("tk-atual").innerHTML = a ? `<div class="hint-box" style="margin:0">Coletor <strong>${this.h(a.id)}</strong>${a.nome ? " (" + this.h(a.nome) + ")" : ""} — ${a.colab ? "agora com <strong>" + this.h(a.colab) + "</strong> (" + this.h(a.mat) + ")" : "sem usuário"}.</div>`
        : ($$("tk-col").value ? `<div class="warn-box" style="margin:0">Coletor não encontrado.</div>` : "");
      let bhtml = "";
      if(m && nomeB){
        if(!lb.length) bhtml = `<div class="warn-box" style="margin:0"><strong>${this.h(nomeB)}</strong> não tem coletor atribuído. Para passar o coletor para essa pessoa, use <em>Transferir coletor</em>.</div>`;
        else if(lb.length === 1) bhtml = `<div class="hint-box" style="margin:0">Coletor de <strong>${this.h(nomeB)}</strong>: <strong>${this.h(lb[0].id)}</strong>${lb[0].nome ? " (" + this.h(lb[0].nome) + ")" : ""}.</div>`;
        else bhtml = `<label>Qual coletor de ${this.h(nomeB)} entra na troca?<select id="tk-bsel">${lb.map(x=>`<option value="${x.linha}">${this.h(x.id)}${x.nome ? " — " + this.h(x.nome) : ""}</option>`).join("")}</select></label>`;
      }
      const keep = $$("tk-bsel") ? $$("tk-bsel").value : ""; $$("tk-b").innerHTML = bhtml;
      if(keep && $$("tk-bsel")) $$("tk-bsel").value = keep;
      if($$("tk-bsel")) $$("tk-bsel").addEventListener("change", prev);
      prev();
    };
    const prev = ()=>{
      const a = A(), b = B(), m = this.soDigitos($$("tk-mat").value);
      $$("tk-prev").innerHTML = (a && b) ? `<div class="col-troca-prev"><div><strong>${this.h(a.id)}</strong> passa de <em>${this.h(a.colab||"sem usuário")}</em> para <strong>${this.h(b.colab)}</strong></div>
        <div><strong>${this.h(b.id)}</strong> passa de <em>${this.h(b.colab)}</em> para <strong>${this.h(a.colab||"sem usuário")}</strong></div></div>` : "";
      if(a && m && a.mat === m) this.aviso("tk-msg", "aviso", "Este coletor já é de " + this.h(this.nomeDe(m)) + ". Escolha outro funcionário."); else this.aviso("tk-msg", "", "");
    };
    $$("tk-col").addEventListener("input", desenhar);
    $$("tk-mat").addEventListener("input", ()=>{
      const m = this.soDigitos($$("tk-mat").value);
      $$("tk-nome").value = this.nomeDe(m) || ""; $$("tk-nome").placeholder = m ? "matrícula não encontrada" : "—"; $$("tk-cargo").value = m ? this.colCargo(m) : "";
      desenhar();
    });
    desenhar();
    $$("tk-ok").addEventListener("click", async ()=>{
      const a = A(), m = this.soDigitos($$("tk-mat").value);
      if(!a) return this.aviso("tk-msg", "erro", "Escolha o coletor que será trocado.");
      if(!m || !this.nomeDe(m)) return this.aviso("tk-msg", "erro", "Informe a matrícula do outro funcionário (precisa existir no quadro).");
      if(a.mat === m) return this.aviso("tk-msg", "erro", "Este coletor já é de " + this.h(this.nomeDe(m)) + ".");
      const b = B(); if(!b) return this.aviso("tk-msg", "erro", this.h(this.nomeDe(m)) + " não tem coletor atribuído. Use Transferir coletor.");
      const r = await this.enviar($$("tk-ok"), { acao:"lanc_coletor_trocar", linhaA:a.linha, idA:a.id, linhaB:b.linha, idB:b.id, matB:m, data:$$("tk-data").value });
      if(!r || !r.ok) return this.aviso("tk-msg", "erro", this.h((r && r.erro) || "Não foi possível trocar."));
      UI.closeModal(); toast(`Troca feita: ${a.id} ⇄ ${b.id}.` + (r.termosArquivados ? " Os termos anteriores ficaram no histórico." : "")); this.colCarregar(true);
    });
  },

  /* ---------------- exportar a página (PNG ou PDF em 1 folha A4) ---------------- */
  async colExportar(fmt){
    const st = this.col, cards = document.getElementById("col-cards"), lista = document.getElementById("col-lista");
    if(!st.itens || !cards || !lista || !cards.innerHTML){ toast("Aguarde os coletores carregarem.", "error"); return; }
    if(typeof html2canvas === "undefined" || (fmt === "pdf" && typeof window.jspdf === "undefined")){ toast("As bibliotecas de exportação (html2canvas/jsPDF) ainda não carregaram. Aguarde e tente novamente.", "error"); return; }
    toast(fmt === "pdf" ? "Gerando o PDF (1 folha A4)..." : "Gerando a imagem PNG...");
    const agora = new Date(), carimbo = agora.toLocaleDateString("pt-BR") + " " + agora.toLocaleTimeString("pt-BR", { hour:"2-digit", minute:"2-digit" });
    const quem = (this.ctx.usuario && this.ctx.usuario.nome) ? " · por " + this.h(this.ctx.usuario.nome) : "", filtros = this.colFiltrosTexto();
    const logo = (typeof LOGO_BASE64 !== "undefined") ? `<img src="data:image/png;base64,${LOGO_BASE64}" alt="" style="height:40px">` : "";
    const stage = document.createElement("div");
    stage.className = "col-export export-no-anim";
    stage.style.cssText = "position:fixed;left:-99999px;top:0;width:1500px;";
    stage.innerHTML = `<div class="col-ex-h">${logo}<div><h1>Controle de Coletores</h1><p>Gerado em ${carimbo}${quem}${filtros ? " · " + this.h(filtros) : ""}</p></div></div><div class="col-ex-cards"></div><div class="col-ex-lista"></div>`;
    stage.querySelector(".col-ex-cards").appendChild(cards.cloneNode(true));
    const L = lista.cloneNode(true);
    L.querySelectorAll(".col-filtros, .col-act, .col-act-th, .col-termo-btns, [data-col-hist-x]").forEach(e=> e.remove());
    L.querySelectorAll("table.col-table:not(.col-hist-table) colgroup col:last-child").forEach(e=> e.remove());
    L.querySelectorAll(".col-id-link").forEach(b=>{ const s = document.createElement("span"); s.className = "col-id-link"; s.innerHTML = b.innerHTML; b.replaceWith(s); });
    L.querySelectorAll("tr.col-sel").forEach(r=> r.classList.remove("col-sel"));
    stage.querySelector(".col-ex-lista").appendChild(L);
    document.body.appendChild(stage);
    document.body.classList.add("export-no-anim");
    try{
      await new Promise(r=> requestAnimationFrame(()=> requestAnimationFrame(r)));
      await Promise.all(Array.from(stage.querySelectorAll("img")).map(i=> i.decode ? i.decode().catch(()=>{}) : Promise.resolve()));
      const canvas = await html2canvas(stage, { backgroundColor:"#ffffff", scale:2, useCORS:true, onclone:(doc)=>{ doc.documentElement.setAttribute("data-theme", "light"); } });
      const dia = this.hojeISO();
      if(fmt === "png"){
        const a = document.createElement("a"); a.download = `Controle_de_Coletores_${dia}.png`; a.href = canvas.toDataURL("image/png"); document.body.appendChild(a); a.click(); a.remove();
        toast("PNG baixado.", "success");
      } else {
        const { jsPDF } = window.jspdf, M = 6, w = canvas.width, h = canvas.height;
        const ajuste = (W, H)=> Math.min((W - 2*M) / w, (H - 2*M) / h);
        const land = ajuste(297, 210) >= ajuste(210, 297), W = land ? 297 : 210, H = land ? 210 : 297, k = ajuste(W, H);
        const pdf = new jsPDF({ orientation: land ? "landscape" : "portrait", unit:"mm", format:"a4" });
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", (W - w*k) / 2, M, w*k, h*k);
        pdf.save(`Controle_de_Coletores_${dia}.pdf`);
        toast("PDF baixado (1 folha A4).", "success");
      }
    }catch(e){
      console.error(e); toast("Não foi possível gerar o arquivo: " + (e.message || e), "error");
    }finally{
      document.body.classList.remove("export-no-anim"); stage.remove();
    }
  },

  /* ---------------- termo de compromisso (PDF) ---------------- */
  colGerarTermo(c){
    if(!c) return;
    if(!c.mat){ toast("Atribua o coletor a um colaborador (matrícula) antes de gerar o termo.", "error"); return this.colEditar(c); }
    if(typeof window.jspdf === "undefined"){ toast("A biblioteca de PDF ainda não carregou. Aguarde um instante e tente de novo.", "error"); return; }
    const { jsPDF } = window.jspdf, pdf = new jsPDF({ unit:"mm", format:"a4" }), W = 210, M = 20, larg = W - 2*M;
    let y = 16;
    try{ if(typeof LOGO_BASE64 !== "undefined") pdf.addImage("data:image/png;base64," + LOGO_BASE64, "PNG", M, y, 36, 15); }catch(e){}
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(14); pdf.setTextColor(15, 42, 74);
    pdf.text("TERMO DE COMPROMISSO E RESPONSABILIDADE", W - M, y + 6, { align:"right" });
    pdf.setFontSize(10.5); pdf.setFont("helvetica", "normal");
    pdf.text("Uso de coletor de dados — Reposição", W - M, y + 12, { align:"right" });
    y += 26; pdf.setDrawColor(15, 42, 74); pdf.setLineWidth(.5); pdf.line(M, y, W - M, y); y += 8;
    pdf.setTextColor(30, 30, 30);
    const campo = (rot, val, x, w)=>{ pdf.setFont("helvetica", "bold"); pdf.setFontSize(8.5); pdf.setTextColor(110, 120, 135); pdf.text(rot.toUpperCase(), x, y);
      pdf.setFont("helvetica", "normal"); pdf.setFontSize(11); pdf.setTextColor(20, 20, 20); pdf.text(pdf.splitTextToSize(String(val || "—"), w)[0], x, y + 5.5); };
    const sec = (t)=>{ pdf.setFont("helvetica", "bold"); pdf.setFontSize(11); pdf.setTextColor(15, 42, 74); pdf.text(t, M, y); y += 7; };
    sec("Colaborador");
    campo("Nome", c.colab, M, larg*0.6); campo("Matrícula", c.mat, M + larg*0.62, larg*0.38); y += 12;
    campo("Setor", c.setor, M, larg*0.6); campo("Login Winthor", c.winthor, M + larg*0.62, larg*0.38); y += 15;
    sec("Equipamento");
    campo("ID do coletor", c.id, M, larg*0.3); campo("Nome do coletor", c.nome, M + larg*0.32, larg*0.38); campo("Login do coletor", c.login, M + larg*0.72, larg*0.28); y += 15;
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(10.5); pdf.setTextColor(30, 30, 30);
    const intro = pdf.splitTextToSize("Declaro que recebi o equipamento acima identificado, em perfeitas condições de uso e funcionamento, e me comprometo a:", larg);
    pdf.text(intro, M, y); y += intro.length * 5 + 3;
    const itens = [
      "Utilizá-lo exclusivamente para as atividades da minha função na empresa;",
      "Zelar pela conservação e guarda do equipamento, evitando quedas, umidade, calor excessivo e qualquer mau uso, mantendo-o carregado e com sua proteção;",
      "Não emprestar, trocar ou deixar o equipamento com outra pessoa, nem compartilhar meu login e senha;",
      "Não instalar aplicativos, alterar configurações nem abrir o equipamento;",
      "Comunicar imediatamente ao meu líder qualquer dano, defeito, perda ou furto;",
      "Devolvê-lo quando solicitado, ao mudar de função ou setor ou no meu desligamento, nas mesmas condições em que o recebi, ressalvado o desgaste natural;",
      "Estar ciente de que o equipamento é patrimônio da empresa e de que seu uso inadequado, dano ou extravio poderá ser apurado conforme as normas internas da empresa e a legislação vigente."
    ];
    itens.forEach((t, i)=>{ const l = pdf.splitTextToSize(`${i+1}. ${t}`, larg - 4); pdf.text(l, M + 2, y); y += l.length * 5 + 2; });
    y += 8;
    const dt = new Date(), meses = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
    pdf.text(`____________________________, ${dt.getDate()} de ${meses[dt.getMonth()]} de ${dt.getFullYear()}.`, M, y); y += 28;
    pdf.setDrawColor(40, 40, 40); pdf.setLineWidth(.3);
    pdf.line(M, y, M + 78, y); pdf.line(W - M - 78, y, W - M, y); y += 5;
    pdf.setFontSize(9.5); pdf.text(c.colab || "Colaborador", M, y); pdf.text("Líder / Responsável pela entrega", W - M - 78, y); y += 4.5;
    pdf.setFontSize(8.5); pdf.setTextColor(110, 120, 135); pdf.text(`Matrícula ${c.mat}`, M, y); pdf.text("Assinatura e carimbo", W - M - 78, y);
    pdf.setFontSize(8); pdf.text(`Documento gerado pelo Núcleo Reposição em ${dt.toLocaleDateString("pt-BR")} · coletor ${c.id}`, M, 287);
    pdf.save(`Termo_Coletor_${String(c.id).replace(/[^\w-]+/g, "_")}_${c.mat}.pdf`);
    toast("Termo gerado. Imprima, colha as assinaturas e use 📎 Anexar para guardar o escaneado.");
  },

  /* ---------------- termo assinado (anexar) ---------------- */
  colAnexar(c){
    if(!c) return;
    UI.openModal(`<h3 style="margin-top:0">Termo assinado — coletor ${this.h(c.id)}</h3>
      <p class="small-muted" style="margin-top:0">${c.colab ? "Colaborador: <strong>" + this.h(c.colab) + "</strong> (" + this.h(c.mat) + ")" : "Este coletor ainda não tem usuário atribuído."}</p>
      ${this.anexoHtml("ct", "Foto ou PDF do termo assinado")}
      <div class="adm-form" style="margin-top:10px"><label>Data da assinatura<input type="date" id="ct-data" value="${this.hojeISO()}"></label></div>
      <div id="ct-msg"></div>
      <div class="adm-actions">${c.termo ? `<button class="btn btn-outline" id="ct-rm">Remover termo atual</button>` : ""}<button class="btn btn-outline" onclick="UI.closeModal()">Cancelar</button><button class="btn btn-primary" id="ct-salvar">Salvar termo</button></div>`);
    const $$ = (id)=> document.getElementById(id);
    this.ligarAnexo("ct");
    $$("ct-salvar").addEventListener("click", async ()=>{
      const a = this.anexos.ct; if(!a) return this.aviso("ct-msg", "erro", "Tire a foto ou escolha o arquivo do termo assinado.");
      const r = await this.enviar($$("ct-salvar"), { acao:"lanc_coletor_termo", linha:c.linha, idOriginal:c.id, dataTermo:$$("ct-data").value, anexo:{ nome:a.nome, mime:a.mime, base64:a.base64 } });
      if(!r || !r.ok) return this.aviso("ct-msg", "erro", this.h((r && r.erro) || "Não foi possível salvar."));
      UI.closeModal(); toast("Termo assinado guardado."); this.colCarregar(true);
    });
    const rm = $$("ct-rm");
    if(rm) rm.addEventListener("click", async ()=>{
      if(!confirm("Remover o termo anexado deste coletor?")) return;
      const r = await this.enviar(rm, { acao:"lanc_coletor_termo", linha:c.linha, idOriginal:c.id, remover:true });
      if(!r || !r.ok) return this.aviso("ct-msg", "erro", this.h((r && r.erro) || "Não foi possível remover."));
      UI.closeModal(); toast("Termo removido."); this.colCarregar(true);
    });
  }
});
