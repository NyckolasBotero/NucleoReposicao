/* Núcleo Reposição — Indicadores > Nível Abastecimento > Saldo Baixo (1707 PREV)
   Lê o arquivo 1707 PREV (sem cabeçalho, colunas A a V) e procura produtos que têm produto no pique (AP)
   mas NÃO têm aéreo (AE) disponível: são o "saldo baixo". Com a 8022 Nova (QTUNITCX) a quantidade vira caixas
   e o limite (ex.: abaixo de 5 caixas) é editável. Mostra as ruas com mais produtos em saldo baixo e a % por
   classificação do endereço (Inteiro, Meio, Terço…).
   Colunas da 1707: A Cod End | B Rua | C Prédio | D Nível | E Apto | F Status | G Cod Prod | H Descrição | I Bloq |
   J Dt Val | K Bem | L Lastro | M Camada | N Cap Pick | O Tipo (AE/AP) | P Palete Pick | Q Palete End | R Qtd Tot |
   S Qtd | T Pend Entrada | U Pend Saída | V Qtd Disp */
const PrevUI = {
  rows:null, nome:"", quando:null, carregando:false, erro:"",
  opts:{ limite:5, limiteDigitado:null, ignorarRuins:true, soAbaixo:true, rua:"", busca:"" },
  _cache:null, DB:"gestao_sta_prev", ST:"arq",

  /* ---------------- armazenamento local (último arquivo) ---------------- */
  _abrir(){ return new Promise((ok, err)=>{ if(!window.indexedDB){ err(new Error("sem IndexedDB")); return; } const q = indexedDB.open(this.DB, 1); q.onupgradeneeded = ()=> q.result.createObjectStore(this.ST); q.onsuccess = ()=> ok(q.result); q.onerror = ()=> err(q.error); }); },
  async _tx(modo, fn){ const db = await this._abrir(); try{ return await new Promise((ok, err)=>{ const t = db.transaction(this.ST, modo), rq = fn(t.objectStore(this.ST)); t.oncomplete = ()=> ok(rq && rq.result); t.onerror = ()=> err(t.error); t.onabort = ()=> err(t.error); }); } finally{ db.close(); } },
  salvar(){ return this._tx("readwrite", st=> st.put({ rows:this.rows, nome:this.nome, em:Date.now() }, "ultimo")); },
  ler(){ return this._tx("readonly", st=> st.get("ultimo")); },
  limparSalvo(){ return this._tx("readwrite", st=> st.delete("ultimo")); },

  /* ---------------- util ---------------- */
  esc(s){ return escapeHtml(String(s==null?"":s)); },
  fn(n,d){ return (n==null||isNaN(n)) ? "—" : Number(n).toLocaleString("pt-BR",{ maximumFractionDigits:d==null?0:d }); },
  pc(a,b){ return b>0 ? a/b*100 : null; },
  fp(v){ return v==null ? "—" : Number(v).toLocaleString("pt-BR",{ maximumFractionDigits:1 })+"%"; },
  num(v){ return abastToNum(v); },
  txt(v){ return v==null ? "" : String(v).trim(); },
  classe(v){
    const t = normStr(this.txt(v));
    if(t.startsWith("INTEIRO")) return "Inteiro";
    if(t.startsWith("MEIO")) return "Meio";
    if(t.startsWith("TERCO")) return "Terço";
    if(t.startsWith("DRIVE")) return "Drive-in";
    return t ? "Outros" : "Sem classe";
  },
  CLASSES:["Inteiro","Meio","Terço","Drive-in","Outros","Sem classe"],
  COR:{ "Inteiro":"#2f6fce", "Meio":"#e08a1f", "Terço":"#d64545", "Drive-in":"#1a9c62", "Outros":"#7a8798", "Sem classe":"#b6c0cc" },

  /* ---------------- leitura do arquivo ---------------- */
  parse(aoa){
    if(!aoa || !aoa.length) throw new Error("O arquivo está vazio.");
    const larg = aoa.slice(0,300).reduce((m,r)=>Math.max(m, r ? r.length : 0), 0);
    if(larg < 22) throw new Error(`O arquivo tem ${larg} colunas, mas o layout da 1707 tem 22 (A a V, terminando em Qtd Disp).`);
    const q0 = aoa[0] ? aoa[0][21] : null;
    const ini = (typeof q0==="string" && q0.trim()!=="" && isNaN(Number(q0.replace(",",".")))) ? 1 : 0;   // pula título, se houver
    const out = []; const tipos = new Map();
    for(let i=ini;i<aoa.length;i++){
      const r = aoa[i]; if(!r) continue;
      const cod = this.txt(r[6]); if(!cod || cod==="0") continue;
      const tipo = normStr(this.txt(r[14])).replace(/^PK$/,"AP");
      tipos.set(tipo, (tipos.get(tipo)||0)+1);
      out.push([ this.num(r[1]), this.num(r[2]), this.num(r[3]), this.num(r[4]), normStr(this.txt(r[5])), cod, this.txt(r[7]), normStr(this.txt(r[8])),
        this.num(r[13]), tipo, this.txt(r[15]), this.txt(r[16]), this.num(r[18]), this.num(r[19]), this.num(r[20]), this.num(r[21]) ]);
    }
    if(!out.length) throw new Error("Não encontrei códigos de produto na coluna G.");
    if(!(tipos.get("AP") || tipos.get("AE"))) throw new Error("A coluna O (Tipo) não tem valores AE nem AP. Confira a ordem das colunas.");
    return out;
  },
  carregarArquivo(input){
    const f = input.files && input.files[0]; if(!f) return;
    if(typeof XLSX==="undefined"){ toast("A biblioteca de planilhas ainda não carregou. Aguarde um instante e tente de novo.", "error"); input.value = ""; return; }
    this.carregando = true; this.erro = ""; this.render();
    const fr = new FileReader();
    fr.onload = async ()=>{
      try{
        const wb = XLSX.read(fr.result, { type:"array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        this.rows = this.parse(XLSX.utils.sheet_to_json(ws, { header:1, raw:true, defval:null }));
        this.nome = f.name; this.quando = new Date(); this._cache = null;
        try{ await this.salvar(); }catch(e){}
        toast("1707 PREV carregada: "+this.fn(this.rows.length)+" endereços com produto.", "success");
      }catch(err){ this.erro = err && err.message ? err.message : String(err); this.rows = null; }
      this.carregando = false; this.render();
    };
    fr.onerror = ()=>{ this.carregando = false; this.erro = "Não consegui abrir o arquivo."; this.render(); };
    fr.readAsArrayBuffer(f); input.value = "";
  },
  async limpar(){
    this.rows = null; this.nome = ""; this.quando = null; this._cache = null; this.erro = "";
    try{ await this.limparSalvo(); }catch(e){}
    this.render();
  },

  /* ---------------- cálculo ---------------- */
  qtunitcx(){
    const p = window.APP_STATE && APP_STATE.processed, nova = p && p.p8022Nova;
    if(!nova) return null;
    if(this._cxSrc === nova && this._cx) return this._cx;
    const m = new Map();
    nova.forEach(n=>{ if(!(n.qtunitcx>0)) return; if(!m.has(n.codprod)) m.set(n.codprod, n.qtunitcx); });
    this._cxSrc = nova; this._cx = m; return m;
  },
  calcular(){
    const o = this.opts, cx = this.qtunitcx();
    const chave = [o.ignorarRuins, !!cx].join("|");
    if(this._cache && this._cache.rows === this.rows && this._cache.chave === chave && this._cache.cx === cx) return this._cache.base;
    const prod = new Map();   // cod → { cod, desc, ap:[], aeDisp, aeEnd }
    this.rows.forEach(r=>{
      const [rua,pred,niv,apto,status,cod,desc,bloq,cap,tipo,pPick,qEnd,qtd,pe,ps,disp] = r;
      let p = prod.get(cod); if(!p){ p = { cod, desc, ap:[], aeDisp:0, aeEnds:0 }; prod.set(cod, p); }
      if(tipo==="AP") p.ap.push({ rua,pred,niv,apto,status,bloq,cap,qEnd,disp:Math.max(0,disp),pPick });
      else if(tipo==="AE"){
        p.aeEnds++;
        const ruim = o.ignorarRuins && (status!=="NORMAL" || bloq==="S");
        if(!ruim) p.aeDisp += Math.max(0, disp);
      }
    });
    const itens = []; let pickTot = 0;
    const porRuaTot = new Map(), porClasseTot = new Map();
    prod.forEach(p=>{
      const aps = p.ap.filter(a=>a.disp>0);
      if(!aps.length) return;                       // pique sem produto: não é o caso
      pickTot++;
      aps.sort((a,b)=>b.disp-a.disp);
      const a0 = aps[0], un = aps.reduce((s,a)=>s+a.disp,0), classe = this.classe(a0.qEnd);
      porRuaTot.set(a0.rua, (porRuaTot.get(a0.rua)||0)+1);
      porClasseTot.set(classe, (porClasseTot.get(classe)||0)+1);
      if(p.aeDisp > 0) return;                      // tem aéreo: sem problema
      const f = cx ? cx.get(p.cod) : null;
      itens.push({ cod:p.cod, desc:p.desc, rua:a0.rua, end:[a0.rua,a0.pred,a0.niv,a0.apto].join("-"), classe, un,
        cx: f ? un/f : null, fator:f||null, cap:aps.reduce((s,a)=>s+a.cap,0), status:a0.status, bloq:a0.bloq, aeEnds:p.aeEnds });
    });
    const base = { itens, pickTot, porRuaTot, porClasseTot, temCx: !!cx };
    this._cache = { rows:this.rows, chave, cx, base };
    return base;
  },
  /** aplica o limite de caixas e agrega por rua e por classe */
  agregar(base){
    const o = this.opts, lim = Number(o.limite)||0;
    const semCad = base.itens.filter(i=>i.cx==null).length;
    let sel = base.itens.filter(i=> o.soAbaixo ? (i.cx!=null && i.cx < lim) : true);
    const busca = normStr(o.busca||"");
    const ruas = new Map(), classes = new Map();
    const get = (m,k,mk)=>{ if(!m.has(k)) m.set(k, mk()); return m.get(k); };
    sel.forEach(i=>{
      const r = get(ruas, i.rua, ()=>({ rua:i.rua, n:0, cl:{} })); r.n++; r.cl[i.classe] = (r.cl[i.classe]||0)+1;
      get(classes, i.classe, ()=>({ classe:i.classe, n:0 })).n++;
    });
    const semAE = base.itens.length;
    const ruasArr = Array.from(ruas.values()).map(r=>({ ...r, tot:base.porRuaTot.get(r.rua)||0, semAE:base.itens.filter(i=>i.rua===r.rua).length })).sort((a,b)=>b.n-a.n || a.rua-b.rua);
    const detalhe = sel.filter(i=> (!o.rua || String(i.rua)===String(o.rua)) && (!busca || normStr(i.cod+" "+i.desc).includes(busca))).sort((a,b)=> (a.cx==null?1e9:a.cx) - (b.cx==null?1e9:b.cx) || a.rua-b.rua);
    return { sel, ruasArr, classes, semAE, semCad, detalhe, lim };
  },

  /* ---------------- tela ---------------- */
  async renderPane(){
    this.pane = document.getElementById("pane-prev");
    if(!this.rows && !this.carregando && !this._tentou){
      this._tentou = true;
      try{ const s = await this.ler(); if(s && s.rows){ this.rows = s.rows; this.nome = s.nome||""; this.quando = s.em ? new Date(s.em) : null; } }catch(e){}
    }
    this.render();
  },
  render(){
    const pane = this.pane || document.getElementById("pane-prev"); if(!pane) return; this.pane = pane;
    const up = `<label class="btn btn-primary btn-sm" style="cursor:pointer;margin:0">${this.rows?"Trocar arquivo":"Carregar 1707 PREV"}<input type="file" accept=".xlsx,.xls,.csv" style="display:none" onchange="PrevUI.carregarArquivo(this)"></label>`;
    if(this.carregando){ pane.innerHTML = `<div class="panel"><h3 class="adm-h2">Saldo Baixo (1707 PREV)</h3><p class="small-muted">Lendo o arquivo…</p></div>`; return; }
    if(!this.rows){
      pane.innerHTML = `<div class="panel"><div class="panel-header"><h3>Saldo Baixo (1707 PREV)</h3><div class="panel-actions">${up}</div></div>
        ${this.erro?`<div class="error-box">${this.esc(this.erro)}</div>`:""}
        <p class="small-muted" style="line-height:1.6">Carregue o arquivo <strong>1707 PREV</strong> (sem cabeçalho, colunas A a V). O sistema procura produtos que <strong>têm produto no pique (AP) e não têm aéreo (AE) disponível</strong> — o saldo baixo —, converte para caixas pela <strong>8022 Nova</strong> e mostra as ruas mais afetadas e a % por classificação do endereço (Inteiro, Meio, Terço). O último arquivo fica salvo neste navegador.</p></div>`;
      return;
    }
    const base = this.calcular(), ag = this.agregar(base), o = this.opts;
    const top = ag.ruasArr.slice(0, 15);
    const totSel = ag.sel.length;
    const card = (rot, v, sub, tom)=>`<div class="card ${tom||""}"><div class="card-label">${rot}</div><div class="card-value ${tom||""}">${v}</div>${sub?`<div class="small-muted" style="font-size:10.5px">${sub}</div>`:""}</div>`;
    const classRows = this.CLASSES.map(c=>{
      const tot = base.porClasseTot.get(c)||0, n = (ag.classes.get(c)||{}).n||0;
      return { c, tot, n, pShare:this.pc(n, totSel), pRate:this.pc(n, tot) };
    }).filter(x=>x.tot||x.n);
    const ruasOpts = ag.ruasArr.map(r=>`<option value="${r.rua}" ${String(o.rua)===String(r.rua)?"selected":""}>Rua ${r.rua} (${r.n})</option>`).join("");
    const nSemCxMsg = !base.temCx ? `<div class="warn-box">A <strong>8022 Nova</strong> não está carregada (use "Buscar dados online"). Sem ela não dá para converter em caixas; mostrando todos os produtos sem aéreo.</div>` : "";
    pane.innerHTML = `
      <div class="panel">
        <div class="panel-header"><h3>Saldo Baixo — pique com produto e sem aéreo</h3><div class="panel-actions">${up}<button class="btn btn-outline btn-sm" onclick="PrevUI.limpar()">Limpar</button></div></div>
        <div class="small-muted" style="margin-bottom:8px">Arquivo: <strong>${this.esc(this.nome)}</strong>${this.quando?" · carregado em "+this.esc(this.quando.toLocaleString("pt-BR")):""} · ${this.fn(this.rows.length)} endereços com produto</div>
        ${nSemCxMsg}
        <div class="toolbar">
          <div class="filter-group"><label>Abaixo de (caixas)</label><div style="display:flex;gap:6px"><input type="number" min="0" step="0.5" id="pv-lim" value="${this.esc(o.limiteDigitado!=null?o.limiteDigitado:o.limite)}" style="width:90px" onkeydown="if(event.key==='Enter')PrevUI.aplicarLimite()" oninput="PrevUI.opts.limiteDigitado=this.value"><button class="btn btn-primary btn-sm" onclick="PrevUI.aplicarLimite()">Buscar</button></div></div>
          <div class="filter-group"><label>Considerar</label><div class="toggle-group"><button class="${o.soAbaixo?"active":""}" onclick="PrevUI.set('soAbaixo',true)">Abaixo do limite</button><button class="${!o.soAbaixo?"active":""}" onclick="PrevUI.set('soAbaixo',false)">Todos sem aéreo</button></div></div>
          <div class="filter-group" title="Aéreo com avaria, falta ou bloqueio não conta como saldo disponível"><label>Ignorar AE avariado/bloqueado</label><div class="toggle-group"><button class="${o.ignorarRuins?"active":""}" onclick="PrevUI.set('ignorarRuins',true)">Sim</button><button class="${!o.ignorarRuins?"active":""}" onclick="PrevUI.set('ignorarRuins',false)">Não</button></div></div>
        </div>
        <div class="cards-grid">
          ${card("Pickings com produto", this.fn(base.pickTot), "produtos com saldo no AP")}
          ${card("Sem aéreo (AE)", this.fn(ag.semAE), this.fp(this.pc(ag.semAE, base.pickTot))+" dos pickings", "warn")}
          ${card("Saldo baixo", this.fn(totSel), o.soAbaixo ? "abaixo de "+this.fn(ag.lim,1)+" caixas" : "todos sem aéreo", totSel?"neg":"")}
          ${card("% saldo baixo", this.fp(this.pc(totSel, base.pickTot)), "dos pickings com produto", totSel?"neg":"")}
          ${card("Ruas afetadas", this.fn(ag.ruasArr.length), ag.ruasArr[0]?"mais crítica: rua "+ag.ruasArr[0].rua+" ("+ag.ruasArr[0].n+")":"")}
          ${base.temCx && ag.semCad ? card("Sem cadastro na 8022", this.fn(ag.semCad), "sem QTUNITCX: fora do limite", "warn") : ""}
        </div>
      </div>

      <div class="panel">
        <div class="panel-header"><h3>Ruas com mais produtos em saldo baixo</h3><span class="panel-note">top 15</span></div>
        ${top.length ? `<div class="chart-wrap" style="height:${Math.max(220, top.length*26+40)}px"><canvas id="pv-chart-ruas"></canvas></div>` : `<p class="small-muted">Nenhum produto em saldo baixo com este critério.</p>`}
      </div>

      <div class="panel">
        <div class="panel-header"><h3>Classificação do endereço (Inteiro, Meio, Terço…)</h3><span class="panel-note">% do saldo baixo por classe e % de cada classe que está em saldo baixo</span></div>
        <div style="display:grid;grid-template-columns:minmax(220px,320px) 1fr;gap:16px;align-items:start">
          <div class="chart-wrap" style="height:240px"><canvas id="pv-chart-cls"></canvas></div>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Classe</th><th class="num">Pickings</th><th class="num">Saldo baixo</th><th class="num">% do saldo baixo</th><th class="num">% da classe em saldo baixo</th></tr></thead><tbody>
            ${classRows.map(x=>`<tr><td><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${this.COR[x.c]};margin-right:6px"></span><strong>${x.c}</strong></td><td class="num">${this.fn(x.tot)}</td><td class="num">${this.fn(x.n)}</td><td class="num"><strong>${this.fp(x.pShare)}</strong></td><td class="num">${this.fp(x.pRate)}</td></tr>`).join("")}
          </tbody></table></div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header"><h3>Ranking de ruas</h3><span class="panel-note">clique na rua para ver os produtos</span></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>#</th><th>Rua</th><th class="num">Pickings</th><th class="num">Sem AE</th><th class="num">Saldo baixo</th><th class="num">% da rua</th>${["Inteiro","Meio","Terço"].map(c=>`<th class="num">${c} %</th>`).join("")}<th class="num">Outras %</th></tr></thead><tbody>
          ${ag.ruasArr.map((r,i)=>{ const outras = r.n - (r.cl["Inteiro"]||0) - (r.cl["Meio"]||0) - (r.cl["Terço"]||0); return `<tr class="clickable" onclick="PrevUI.set('rua','${r.rua}')"><td>${i+1}</td><td><strong>Rua ${r.rua}</strong></td><td class="num">${this.fn(r.tot)}</td><td class="num">${this.fn(r.semAE)}</td><td class="num"><strong>${this.fn(r.n)}</strong></td><td class="num" style="color:${this.pc(r.n,r.tot)>=30?"#d64545":"inherit"}">${this.fp(this.pc(r.n,r.tot))}</td><td class="num">${this.fp(this.pc(r.cl["Inteiro"]||0,r.n))}</td><td class="num">${this.fp(this.pc(r.cl["Meio"]||0,r.n))}</td><td class="num">${this.fp(this.pc(r.cl["Terço"]||0,r.n))}</td><td class="num">${this.fp(this.pc(outras,r.n))}</td></tr>`; }).join("") || `<tr><td colspan="10" class="small-muted">Nada para mostrar.</td></tr>`}
        </tbody></table></div>
      </div>

      <div class="panel">
        <div class="panel-header"><h3>Produtos em saldo baixo <span class="small-muted" style="font-weight:500">· ${this.fn(ag.detalhe.length)}</span></h3>
          <div class="panel-actions"><button class="btn btn-outline btn-sm" onclick="PrevUI.exportar()">Exportar CSV</button></div></div>
        <div class="toolbar">
          <div class="filter-group"><label>Rua</label><select onchange="PrevUI.set('rua',this.value)"><option value="">Todas</option>${ruasOpts}</select></div>
          <div class="filter-group" style="flex:2"><label>Buscar produto</label><input type="text" id="pv-busca" placeholder="código ou descrição" value="${this.esc(o.busca)}" oninput="PrevUI.buscar(this.value)"></div>
        </div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Rua</th><th>Endereço</th><th>Cód.</th><th>Produto</th><th>Classe</th><th class="num">Unidades</th><th class="num">Caixas</th><th class="num">Cap. pick</th></tr></thead><tbody>
          ${ag.detalhe.slice(0,300).map(i=>`<tr><td><strong>${i.rua}</strong></td><td>${this.esc(i.end)}</td><td>${this.esc(i.cod)}</td><td>${this.esc(i.desc)}</td><td>${i.classe}</td><td class="num">${this.fn(i.un)}</td><td class="num" style="color:${i.cx!=null&&i.cx<1?"#d64545":"inherit"}"><strong>${this.fn(i.cx,1)}</strong></td><td class="num">${this.fn(i.cap)}</td></tr>`).join("") || `<tr><td colspan="8" class="small-muted">Nenhum produto.</td></tr>`}
        </tbody></table></div>
        ${ag.detalhe.length>300?`<p class="small-muted">Mostrando os 300 primeiros (menor saldo primeiro). Use Exportar CSV para ver todos.</p>`:""}
      </div>`;
    this.graficos(top, classRows);
  },
  graficos(top, classRows){
    if(typeof Chart==="undefined") return;
    if(top.length){
      Charts.make("pv-chart-ruas", { type:"bar",
        data:{ labels: top.map(r=>"Rua "+r.rua), datasets:[ ...["Inteiro","Meio","Terço"].map(c=>({ label:c, data:top.map(r=>r.cl[c]||0), backgroundColor:this.COR[c], stack:"s" })),
          { label:"Outras", data:top.map(r=>r.n-(r.cl["Inteiro"]||0)-(r.cl["Meio"]||0)-(r.cl["Terço"]||0)), backgroundColor:this.COR["Outros"], stack:"s" } ] },
        options: Charts.baseOptions({ indexAxis:"y", scales:{ x:{ stacked:true, beginAtZero:true, ticks:{ precision:0 } }, y:{ stacked:true } } }) });
    }
    const cs = classRows.filter(x=>x.n>0);
    if(cs.length){
      Charts.make("pv-chart-cls", { type:"doughnut",
        data:{ labels:cs.map(x=>x.c), datasets:[{ data:cs.map(x=>x.n), backgroundColor:cs.map(x=>this.COR[x.c]) }] },
        options: Charts.baseOptions({}) });
    }
  },
  set(k, v){ this.opts[k] = v; this.render(); },
  aplicarLimite(){
    const el = document.getElementById("pv-lim"), v = el ? Number(String(el.value).replace(",",".")) : NaN;
    if(!isFinite(v) || v < 0){ toast("Informe um número de caixas (0 ou mais).", "error"); return; }
    this.opts.limite = v; this.opts.limiteDigitado = null; this.render();
  },
  buscar(v){
    this.opts.busca = v; clearTimeout(this._tb);
    this._tb = setTimeout(()=>{ this.render(); const el = document.getElementById("pv-busca"); if(el){ el.focus(); el.setSelectionRange(v.length, v.length); } }, 350);
  },
  exportar(){
    const ag = this.agregar(this.calcular());
    const linhas = [["Rua","Endereço","Código","Produto","Classe","Unidades","Caixas","Cap. pick"]].concat(ag.detalhe.map(i=>[i.rua,i.end,i.cod,i.desc,i.classe,i.un,i.cx==null?"":i.cx.toFixed(2).replace(".",","),i.cap]));
    const csv = "﻿" + linhas.map(l=>l.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(";")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type:"text/csv;charset=utf-8" }));
    a.download = "saldo-baixo-1707-prev.csv"; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
};
window.PrevUI = PrevUI;
