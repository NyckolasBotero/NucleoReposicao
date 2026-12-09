/* =========================================================================
   Painel de TV — ranking de repositores em tela cheia (botão Play, no topo).
   Usa os mesmos números da Comissão (pontos + % qualidade), sem filtros manuais.
   Abre na 2ª tela quando existir (Window Management API); senão, na tela atual.
   ========================================================================= */
const PainelTV = {
  aberto:false, previaOn:false, modoJanela:(location.hash === "#painel-tv"), modoIframe:(window.self !== window.top), _win:null, root:null, _t:[], _dados:null, _id:0, _ver:0, _cacheMes:{}, fotos:{}, cfg:null,
  /* parâmetros padrão (o administrador muda em Administração > Parâmetros Painel TV) */
  DEF: {
    destaque:"anterior",            // "anterior" = mês passado | "atual" = mês atual
    criterio:"pontos",              // "pontos" | "combinado" (pontos × qualidade)
    mostrarQualidade:false,
    mostrarFotos:true, mostrarObs:true, mostrarTrimestre:true,
    colunas:{ media3:true, mesAnt:true, mesAtu:true, proj:true, ritmo:true },
    ritmoSemana:true, ritmoMes:true,
    sequenciaMin:2,
    cargos:[],                      // cargos do quadro que aparecem (vazio = só Repositores)
    fundo:"aurora", velocidade:3,
    cores:{ preset:"azul", c0:"#0a1f3f", c1:"#2a63b8", c2:"#f28c28" },
    pulso1:true,
    aura:{ 1:{ estilo:"brilho", cor:"#ffd24d" }, 2:{ estilo:"brilho", cor:"#cfd6df" }, 3:{ estilo:"brilho", cor:"#e0955a" } },
    auraSeq:{ ativa:true, cor:"#4dd8ff" },
    slides:{ fotos:true, pivos:true, abast:true, seg:14, titulo:"EQUIPE REPOSIÇÃO 2026!", fonte:"cinzel", textos:{} }   // telas extras ao fim de cada volta da tabela
  },
  FOTOS_EQUIPE:[{ src:"fotos/equipe-1.jpg" }, { src:"fotos/equipe-2.jpg" }, { src:"fotos/equipe-3.jpg" }],   // fotos que já vêm no sistema (usadas enquanto não houver fotos enviadas em Parâmetros Painel TV)
  /** fontes do texto da foto: gf = nome no Google Fonts; w = peso; ls = espaçamento entre letras; sz = tamanho (em) */
  FONTES:{
    cinzel:{ nome:"Cinzel (clássica)", gf:"Cinzel:wght@600;800", css:"'Cinzel','Trajan Pro','Palatino Linotype',Georgia,serif", w:800, ls:.09, sz:3 },
    playfair:{ nome:"Playfair Display (elegante)", gf:"Playfair+Display:wght@700;800", css:"'Playfair Display',Georgia,serif", w:800, ls:.03, sz:3 },
    cormorant:{ nome:"Cormorant Garamond (refinada)", gf:"Cormorant+Garamond:wght@600;700", css:"'Cormorant Garamond',Georgia,serif", w:700, ls:.05, sz:3.4 },
    greatvibes:{ nome:"Great Vibes (cursiva fina)", gf:"Great+Vibes", css:"'Great Vibes','Brush Script MT',cursive", w:400, ls:.02, sz:4.4 },
    dancing:{ nome:"Dancing Script (cursiva)", gf:"Dancing+Script:wght@700", css:"'Dancing Script','Brush Script MT',cursive", w:700, ls:.02, sz:3.9 },
    montserrat:{ nome:"Montserrat (moderna)", gf:"Montserrat:wght@700;800", css:"'Montserrat','Segoe UI',Arial,sans-serif", w:800, ls:.08, sz:2.7 },
    poppins:{ nome:"Poppins (arredondada)", gf:"Poppins:wght@600;700", css:"'Poppins','Segoe UI',Arial,sans-serif", w:700, ls:.04, sz:2.8 },
    oswald:{ nome:"Oswald (condensada)", gf:"Oswald:wght@500;700", css:"'Oswald','Arial Narrow',Arial,sans-serif", w:700, ls:.1, sz:3.3 },
    bebas:{ nome:"Bebas Neue (impacto)", gf:"Bebas+Neue", css:"'Bebas Neue',Impact,sans-serif", w:400, ls:.12, sz:3.8 },
    abril:{ nome:"Abril Fatface (destaque)", gf:"Abril+Fatface", css:"'Abril Fatface',Georgia,serif", w:400, ls:.03, sz:3.2 },
    lobster:{ nome:"Lobster (divertida)", gf:"Lobster", css:"'Lobster','Brush Script MT',cursive", w:400, ls:.03, sz:3.5 }
  },
  fonteDe(k){ return this.FONTES[k] || this.FONTES.cinzel; },
  FLUXO:`<div class="tv-flow" aria-hidden="true"><i></i><i></i><i></i><b></b></div>`,   // desfoque em movimento atrás das tabelas
  fotosEquipe:[], _equipeVer:"", _fi:0, _cid:0,
  PRESETS: {
    azul:     { nome:"Azul e laranja", c0:"#0a1f3f", c1:"#2a63b8", c2:"#f28c28", b1:"#4d8fff", b2:"#7be0c3" },
    verde:    { nome:"Verde",          c0:"#06261c", c1:"#1f8f68", c2:"#e0c23a", b1:"#3ee0a0", b2:"#9be37a" },
    roxo:     { nome:"Roxo e rosa",    c0:"#1a0d3a", c1:"#6a3fd0", c2:"#f0509a", b1:"#a77bff", b2:"#ff8ad0" },
    vermelho: { nome:"Vermelho",       c0:"#2a0b10", c1:"#b3283a", c2:"#f2a33a", b1:"#ff6b6b", b2:"#ffc36b" },
    grafite:  { nome:"Grafite",        c0:"#111418", c1:"#3a4658", c2:"#8aa0b8", b1:"#7c8da4", b2:"#c6d2e0" }
  },
  FUNDOS: { aurora:"Aurora (luzes suaves)", particulas:"Partículas subindo", grade:"Grade em movimento", estatico:"Estático (sem animação)" },
  AURAS: { nenhuma:"Sem aura", brilho:"Brilho suave", anel:"Anel giratório", energia:"Energia", chama:"Chama" },
  mesclar(a, b){
    const o = Array.isArray(a) ? a.slice() : Object.assign({}, a);
    if(!b || typeof b !== "object") return o;
    Object.keys(b).forEach(k=>{ o[k] = (o[k] && typeof o[k] === "object" && !Array.isArray(o[k]) && b[k] && typeof b[k] === "object") ? this.mesclar(o[k], b[k]) : b[k]; });
    return o;
  },
  cfgAtual(){ return this.cfg || (this.cfg = this.mesclar(this.DEF, {})); },
  async cfgCarregar(){
    try{ const r = await Api.call({ acao:"tv_cfg_ler" }); if(r && r.ok){ const novo = this.mesclar(this.DEF, r.config || {}); const mudou = JSON.stringify(novo) !== JSON.stringify(this.cfg); this.cfg = novo; return mudou; } }catch(e){}
    this.cfgAtual(); return false;
  },
  chaveFoto(c){ return String(c||"").replace(/\D/g,"").replace(/^0+/,""); },
  async fotosCarregar(){
    try{ const r = await Api.call({ acao:"tv_fotos_ler" }); if(r && r.ok){ const m = {}; Object.keys(r.fotos||{}).forEach(k=>{ m[this.chaveFoto(k)] = r.fotos[k]; }); this.fotos = m; } }catch(e){}
  },
  MESES: ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"],

  /* ------------------------------ dados ------------------------------ */
  pronto(){ return !!(window.APP_STATE && APP_STATE.ready && APP_STATE.processed && Production.maxDataDate()); },
  nomeCurto(n){ const p = String(n||"").trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0,2); return p.map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(" ") || "—"; },
  idx(p, q){ return this.cfgAtual().criterio === "combinado" ? p * (q === null || q === undefined ? 1 : q/100) : p; },
  /** pontos (O.S. 58 + missões) e % de qualidade de cada colaborador no período — direto da produção, sem
      os filtros de tela nem as exclusões da Comissão (a pessoa aparece com o que realmente produziu). */
  pontos(ini, fim){
    const mp = new Map(); if(!ini || !fim) return mp;
    const di = dateOnly(ini), df = dateOnly(fim), reg = APP_STATE.nameRegistry;
    APP_STATE.processed.p8460.forEach(r=>{
      if(r.tipoos !== 58 || !r.dtinicio) return;
      const d = dateOnly(r.dtinicio); if(d < di || d > df) return;
      let e = mp.get(r.codKey); if(!e){ e = { codKey:r.codKey, nome:(reg && reg.get(r.codKey)) || r.nome, producao:0, missoes:0 }; mp.set(r.codKey, e); }
      e.producao++;
    });
    let usaMissoes = true; try{ usaMissoes = ComissaoParams.paraPeriodo(di, df).considerarMissoes === "SIM"; }catch(e){}
    if(usaMissoes){
      try{ Missions.realMissionsOsAll(di, df).forEach((info, cod)=>{
        let e = mp.get(cod); if(!e){ e = { codKey:cod, nome:(reg && reg.get(cod)) || cod, producao:0, missoes:0 }; mp.set(cod, e); }
        e.missoes = info.totalOs || 0;
      }); }catch(e){}
    }
    // qualidade = GERAL (média simples de ruas e retornos), a mesma do site (Auditoria, Mapa de ruas) e dos quadros de pivô
    let qMap = new Map(), rMap = new Map(), media = null;
    try{ qMap = AuditOnline.qualidadePorRepositorNoIntervalo(di, df); media = ComissaoResumo.qualidadeComFallback(di, df).geral.q; }catch(e){}
    try{ if(window.RetornoQ) rMap = RetornoQ.porRepositor(di, df); }catch(e){}
    mp.forEach(e=>{
      e.pontos = e.producao + e.missoes;
      const qi = qMap.get(e.codKey), ri = rMap.get(e.codKey), qu = qi && qi.qualidadeMedia != null ? qi.qualidadeMedia : null, qr = ri && ri.qualidade != null ? ri.qualidade : null;
      e.qualidade = qu !== null && qr !== null ? (qu + qr) / 2 : (qu !== null ? qu : qr); e.qualidadeEstimada = false;
      if(e.qualidade === null && media !== null && media !== undefined){ e.qualidade = media; e.qualidadeEstimada = true; }
    });
    return mp;
  },
  normCargo(c){ return String(c==null ? "" : c).trim().replace(/\s+/g," ").toUpperCase(); },
  /** cargos distintos do quadro atual (texto da coluna CARGO) com a quantidade de pessoas */
  cargosDoQuadro(){
    const team = APP_STATE.currentTeam, m = new Map();
    ((team && team.members) || []).forEach(x=>{ const k = this.normCargo(x.cargoRaw || x.cargo); if(k) m.set(k, (m.get(k)||0)+1); });
    return Array.from(m.entries()).sort((a,b)=>b[1]-a[1]);
  },
  /** quem entra no ranking: o quadro atual (repositores, quando o cargo está disponível) */
  permitidos(){
    const team = APP_STATE.currentTeam; if(!team || !team.members) return null;
    const esc = (this.cfgAtual().cargos || []).map(x=>this.normCargo(x)).filter(Boolean);
    if(esc.length) return new Set(team.members.filter(m=> esc.indexOf(this.normCargo(m.cargoRaw || m.cargo)) >= 0).map(m=>m.codKey));
    const so = typeof commissionOnlyRepositor === "undefined" ? true : !!commissionOnlyRepositor;
    return new Set(team.members.filter(m=> !team.cargoDisponivel || !so || m.cargo === "REPOSITOR").map(m=>m.codKey));
  },
  /** top 3 de um mês fechado (usa o mesmo critério do painel); guardado em cache até a próxima carga de dados */
  topMes(m0){
    const k = this._ver + ":" + m0.getFullYear() + "-" + m0.getMonth();
    if(this._cacheMes[k]) return this._cacheMes[k];
    let r = [];
    try{
      const fim = new Date(m0.getFullYear(), m0.getMonth()+1, 0);
      const ok = this.permitidos();
      r = Array.from(this.pontos(m0, fim).values()).filter(e=>e.pontos > 0 && (!ok || ok.has(e.codKey)))
        .map(e=>({ cod:e.codKey, p:e.pontos, i:this.idx(e.pontos, e.qualidade) })).sort((x,y)=>y.i-x.i || y.p-x.p).slice(0,3).map(x=>x.cod);
    }catch(e){}
    return (this._cacheMes[k] = r);
  },
  calc(){
    const max = Production.maxDataDate(); if(!max) return null;
    const cfg = this.cfgAtual(), usaAtual = cfg.destaque === "atual";
    const hoje = dateOnly(max), m0 = new Date(hoje.getFullYear(), hoje.getMonth(), 1), fim0 = new Date(hoje.getFullYear(), hoje.getMonth()+1, 0);
    const m1 = addMonths(m0,-1), fim1 = new Date(m1.getFullYear(), m1.getMonth()+1, 0), m3 = addMonths(m0,-3);
    const mapa = (a,b)=> this.pontos(a,b);
    const ant = mapa(m1, fim1), tri = mapa(m3, fim1), atu = mapa(m0, hoje);
    // ritmo: só compara períodos EQUIVALENTES (mesmos dias da semana / mesmos dias do mês), nunca período parcial × fechado
    const dow = (hoje.getDay()+6)%7;                                          // 0 = segunda
    const s0i = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()-dow), s1i = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()-dow-7), s1f = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()-7);
    const sem0 = mapa(s0i, hoje), sem1 = mapa(s1i, s1f), du0 = diasUteisEntre(s0i, hoje) || 0, du1 = diasUteisEntre(s1i, s1f) || 0;
    const fimMesAntIgual = new Date(m1.getFullYear(), m1.getMonth(), Math.min(hoje.getDate(), fim1.getDate()));
    const antIgual = mapa(m1, fimMesAntIgual), duAntIgual = diasUteisEntre(m1, fimMesAntIgual) || 0;
    const DS = ["seg","ter","qua","qui","sex","sáb","dom"];
    const txtSem = dow === 0 ? "segunda" : `seg a ${DS[dow]}`, txtMes = `dia 1 a ${hoje.getDate()}`;
    // meses (dos 3 anteriores) que realmente têm produção: a média não pode contar mês vazio
    const tem = new Set(); APP_STATE.processed.p8460.forEach(r=>{ if(r.tipoos===58 && r.dtinicio) tem.add(r.dtinicio.getFullYear()*12+r.dtinicio.getMonth()); });
    const n3 = [-3,-2,-1].map(k=>{ const d = addMonths(m0,k); return d.getFullYear()*12+d.getMonth(); }).filter(k=>tem.has(k)).length || 1;
    const dec = diasUteisEntre(m0, hoje) || 1, totMes = diasUteisEntre(m0, fim0) || dec;
    // quadro atual (repositores)
    const team = APP_STATE.currentTeam, reg = APP_STATE.nameRegistry;
    const perm = this.permitidos();
    let base = perm ? new Set(perm) : new Set(Array.from(atu.keys()));
    const var_ = (novo, velho)=> velho > 0 ? (novo/velho - 1)*100 : null;
    const linhas = [];
    base.forEach(cod=>{
      const a = ant.get(cod), t = tri.get(cod), c = atu.get(cod);
      const nome = (reg && reg.get(cod)) || (c && c.nome) || (a && a.nome) || (t && t.nome) || cod;
      const pAnt = a ? a.pontos : 0, p3 = t ? t.pontos / n3 : 0, pAtu = c ? c.pontos : 0;
      const ritmo = pAtu / dec, ritmoAntIgual = duAntIgual ? ((antIgual.get(cod)||{}).pontos||0) / duAntIgual : 0;
      const rs0 = du0 ? ((sem0.get(cod)||{}).pontos||0) / du0 : 0, rs1 = du1 ? ((sem1.get(cod)||{}).pontos||0) / du1 : 0;
      linhas.push({ cod, nome:this.nomeCurto(nome),
        pAnt, qAnt:a ? a.qualidade : null, p3, q3:t ? t.qualidade : null, pAtu, qAtu:c ? c.qualidade : null,
        proj:Math.round(ritmo * totMes), ritmo, dMes:var_(ritmo, ritmoAntIgual), dSem:var_(rs0, rs1), estAtu: !!(c && c.qualidadeEstimada) });
    });
    linhas.forEach(l=>{ l.iAnt = this.idx(l.pAnt, l.qAnt); l.i3 = this.idx(l.p3, l.q3); l.iAtu = this.idx(l.pAtu, l.qAtu); });
    const top = (campo, ind)=> linhas.filter(l=>l[campo] > 0).sort((x,y)=>y[ind]-x[ind] || y[campo]-x[campo]).slice(0,3);
    const tabela = linhas.filter(l=> (usaAtual ? l.pAtu : l.pAnt) > 0).sort((x,y)=>y.iAtu-x.iAtu || y.pAtu-x.pAtu);
    const pod = usaAtual ? top("pAtu","iAtu") : top("pAnt","iAnt");
    const medal = new Map(); pod.forEach((l,i)=> medal.set(l.cod, i+1));
    // sequência: meses seguidos no top 3 (conta o mês de referência e volta enquanto a pessoa continuar entre os 3)
    const seq = new Map(); pod.forEach(l=> seq.set(l.cod, 1));
    const vivos = new Set(seq.keys()), mRef = usaAtual ? m0 : m1;
    for(let i=1; i<=12 && vivos.size; i++){
      const t = new Set(this.topMes(addMonths(mRef,-i)));
      Array.from(vivos).forEach(c=>{ if(t.has(c)) seq.set(c, seq.get(c)+1); else vivos.delete(c); });
    }
    const rot3 = [-3,-1].map(k=>{ const d = addMonths(m0,k); return this.MESES[d.getMonth()].slice(0,3); }).join(" a ");
    const mp = usaAtual ? m0 : m1;
    return { ref:hoje, usaAtual, txtSem, txtMes, mesAnt:`${this.MESES[m1.getMonth()]}/${m1.getFullYear()}`, mesAtu:`${this.MESES[m0.getMonth()]}`, rot3, dec, totMes,
      mesDestaque:`${this.MESES[mp.getMonth()]} ${mp.getFullYear()}`,
      podio:pod, trimestre:top("p3","i3"), tabela, medal, seq };
  },

  /* ------------------------------ medalhas ------------------------------ */
  medalha(pos, tam){
    const id = "mdl" + pos + "_" + (++this._id);
    const c = { 1:["#fff3b0","#f2c230","#a9750b","#7d1f2a","#b3283a"], 2:["#ffffff","#cfd6df","#7d8897","#1d4f91","#2f6fce"], 3:["#ffd9b5","#d08a4b","#8a4f1f","#1c6b4a","#2a9a6b"] }[pos];
    return `<svg class="tv-medal" viewBox="0 0 120 168" width="${tam}" height="${Math.round(tam*1.4)}" aria-label="${pos}º lugar">
      <defs>
        <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".45" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>
        <linearGradient id="${id}d" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>
        <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[4]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient>
        <radialGradient id="${id}h" cx=".3" cy=".25" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <filter id="${id}s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="3.2" flood-color="#000" flood-opacity=".45"/></filter>
      </defs>
      <g filter="url(#${id}s)">
        <path d="M30 2h22l22 62-24 10z" fill="url(#${id}f)"/><path d="M90 2H68L46 64l24 10z" fill="url(#${id}f)" opacity=".92"/>
        <path d="M30 2h10l22 62-9 4z M90 2H80L58 64l9 4z" fill="#fff" opacity=".16"/>
        <path d="M52 2h16l-8 22z" fill="#000" opacity=".18"/>
        <circle cx="60" cy="108" r="50" fill="url(#${id}r)"/>
        <circle cx="60" cy="108" r="50" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>
        <circle cx="60" cy="108" r="40" fill="url(#${id}d)"/>
        <circle cx="60" cy="108" r="40" fill="none" stroke="${c[2]}" stroke-opacity=".55" stroke-width="1.4"/>
        <circle cx="60" cy="108" r="34" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1" stroke-dasharray="2 3"/>
        <ellipse cx="46" cy="86" rx="24" ry="14" fill="url(#${id}h)" transform="rotate(-28 46 86)"/>
        <text x="60" y="124" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="46" font-weight="700" fill="${c[2]}" fill-opacity=".9" stroke="#fff" stroke-opacity=".5" stroke-width=".8">${pos}</text>
        <path d="M60 70l3.2 6.5 7.2 1-5.2 5 1.2 7.1-6.4-3.4-6.4 3.4 1.2-7.1-5.2-5 7.2-1z" fill="#fff" fill-opacity=".85" transform="translate(0,-2) scale(1) "/>
      </g></svg>`;
  },
  iniciais(n){ return String(n).split(" ").map(x=>x.charAt(0)).join("").slice(0,2).toUpperCase(); },
  cor(n){ let h = 0; for(const ch of String(n)) h = (h*31 + ch.charCodeAt(0)) % 360; return h; },
  fotoDe(l){ return this.cfgAtual().mostrarFotos ? (this.fotos[this.chaveFoto(l.cod)] || "") : ""; },
  av(l){ const f = this.fotoDe(l); return f ? `<span class="tv-av foto"><img src="${f}" alt=""></span>` : `<span class="tv-av" style="--h:${this.cor(l.nome)}">${this.iniciais(l.nome)}</span>`; },
  q(v, est){ return v === null || v === undefined ? "—" : fmtNum(v,1) + "%" + (est ? "*" : ""); },
  qcls(v){ return v === null || v === undefined ? "" : v >= 90 ? "ok" : v >= 70 ? "mid" : "bad"; },
  n(v){ return fmtNum(Math.round(v)); },
  BOLT: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M13.2 2 4.5 13.4h6.1L9.8 22l9.7-12.2h-6.3z"/></svg>`,
  /** meses seguidos entre os 3 destaques (0 se não atingiu o mínimo configurado) */
  meses(d, l){ const n = (d.seq && d.seq.get(l.cod)) || 0; return n >= Math.max(2, Number(this.cfgAtual().sequenciaMin) || 2) ? n : 0; },
  selo(n, peq){ return n ? `<i class="tv-selo s${Math.min(n,4)}${peq ? " peq" : ""}" title="${n} meses seguidos entre os 3 destaques">${n}x</i>` : ""; },
  /** foto (ou iniciais) redonda com aura, medalha e selo de sequência */
  foto(d, l, pos, tam){
    const c = this.cfgAtual(), n = this.meses(d, l), f = this.fotoDe(l);
    let estilo = "nenhuma", cor = "#fff";
    const ap = pos && c.aura && c.aura[pos]; if(ap){ estilo = ap.estilo; cor = ap.cor; }
    if(n && c.auraSeq && c.auraSeq.ativa){ estilo = "energia"; cor = c.auraSeq.cor; }
    const mid = f ? `<img src="${f}" alt="">` : `<b style="--h:${this.cor(l.nome)}">${this.iniciais(l.nome)}</b>`;
    return `<span class="tv-ph ${tam} au-${estilo}" style="--ac:${this.h(cor)}"><i class="tv-sp"></i><span class="tv-pi${f ? "" : " ini"}">${mid}</span>${pos ? this.medalha(pos, 60) : ""}${this.selo(n)}</span>`;
  },

  /* ------------------------------ tela ------------------------------ */
  colunas(d){
    const c = this.cfgAtual(), col = c.colunas || {}, q = !!c.mostrarQualidade, out = [];
    const dl = v=> v === null || v === undefined ? `<span class="tv-dl na">—</span>` : `<span class="tv-dl ${v>=0?"up":"dn"}">${v>=0?"▲":"▼"} ${fmtNum(Math.abs(v),0)}%</span>`;
    // ordem: média 3 meses · qualidades (3 meses, mês ant., mês atual, diferença) · pontos de cada mês · projeção · ritmo
    const dq = l=> (l.qAtu === null || l.qAtu === undefined || l.qAnt === null || l.qAnt === undefined) ? null : l.qAtu - l.qAnt;
    const dqh = l=>{ const v = dq(l); if(v === null) return `<span class="tv-dl na">—</span>`; if(Math.abs(v) < .05) return `<span class="tv-dl na">= 0,0 pp</span>`;
      return `<span class="tv-dl ${v>0?"up":"dn"}">${v>0?"▲":"▼"} ${fmtNum(Math.abs(v),1)} pp</span>`; };
    if(col.media3) out.push({ h:`Média 3 meses<small>pontos/mês</small>`, c:l=>this.n(l.p3) });
    if(q && col.media3) out.push({ h:`Qual. 3 meses<small>média</small>`, c:l=>this.q(l.q3), k:l=>this.qcls(l.q3) });
    if(q && col.mesAnt) out.push({ h:`Qual. mês ant.<small>${this.h(d.mesAnt.split("/")[0])}</small>`, c:l=>this.q(l.qAnt), k:l=>this.qcls(l.qAnt) });
    if(q && col.mesAtu) out.push({ h:`Qual. mês atual<small>${this.h(d.mesAtu.split("/")[0])}</small>`, c:l=>this.q(l.qAtu, l.estAtu), k:l=>this.qcls(l.qAtu) });
    if(q && col.mesAnt && col.mesAtu) out.push({ h:`Dif. qual.<small>atual × anterior</small>`, c:dqh, k:()=>"var" });
    if(col.mesAnt) out.push({ h:`${this.h(d.mesAnt.split("/")[0])}<small>pontos</small>`, c:l=>this.n(l.pAnt) });
    if(col.mesAtu) out.push({ h:`${this.h(d.mesAtu.split("/")[0])}<small>pontos até hoje</small>`, c:l=>this.n(l.pAtu), k:()=>"strong" });
    if(col.proj) out.push({ h:`Projeção<small>fim do mês</small>`, c:l=>this.n(l.proj), k:()=>"strong proj" });
    if(col.ritmo){
      out.push({ h:`Ritmo<small>pontos/dia útil</small>`, c:l=>`<b>${fmtNum(l.ritmo,1)}</b>`, k:()=>"strong" });
      if(c.ritmoSemana) out.push({ h:`% Semana<small>variação</small>`, c:l=>dl(l.dSem), k:()=>"var" });
      if(c.ritmoMes) out.push({ h:`% Mês<small>variação</small>`, c:l=>dl(l.dMes), k:()=>"var" });
    }
    return out;
  },
  html(d){
    const cfg = this.cfgAtual(), q = !!cfg.mostrarQualidade;
    const f = d.ref, dd = `${String(f.getDate()).padStart(2,"0")}/${String(f.getMonth()+1).padStart(2,"0")}/${f.getFullYear()}`;
    const ordem = [d.podio[1], d.podio[0], d.podio[2]];             // 2º - 1º - 3º (1º no centro, mais alto)
    const campoP = d.usaAtual ? "pAtu" : "pAnt", campoQ = d.usaAtual ? "qAtu" : "qAnt";
    const card = (l, pos)=>{ if(!l) return `<div class="tv-pc vazio"></div>`;
      const n = this.meses(d, l);
      return `<div class="tv-pc p${pos}${pos===1 && cfg.pulso1 ? " pulso" : ""}">
        ${this.foto(d, l, pos, pos===1 ? "g" : "m")}
        <div class="tv-pn">${this.h(l.nome)}</div>
        ${n ? `<div class="tv-seq">${this.BOLT}<span>${n} meses seguidos</span></div>` : ""}
        <div class="tv-pm"><div><b>${this.n(l[campoP])}</b><span>pontos</span></div>${q ? `<div class="${this.qcls(l[campoQ])}"><b>${this.q(l[campoQ])}</b><span>qualidade</span></div>` : ""}</div></div>`; };
    const tri = d.trimestre.map((l,i)=>`<div class="tv-tr"><span class="tv-trm">${this.medalha(i+1, 40)}</span>${this.av(l)}
        <div class="tv-trn"><strong>${this.h(l.nome)}</strong><small>média de ${this.n(l.p3)} pontos/mês</small></div>
        ${q ? `<div class="tv-trq ${this.qcls(l.q3)}"><b>${this.q(l.q3)}</b><small>qualidade</small></div>` : `<div class="tv-trq"><b>${this.n(l.p3)}</b><small>pts/mês</small></div>`}</div>`).join("") || `<div class="tv-vazio">Sem dados no período.</div>`;
    const cols = this.colunas(d);
    // todo cabeçalho tem título (reserva 2 linhas) e subtítulo: assim tudo fica alinhado ao topo, na mesma altura
    const hd = h=>{ const m = String(h).split("<small>"); return `<span class="ht">${m[0]}</span><small>${m[1] ? m[1].replace("</small>","") : "&nbsp;"}</small>`; };
    const thead = `<tr><th class="r">${hd("#")}</th><th class="nm">${hd("Colaborador")}</th>${cols.map(c=>`<th class="r">${hd(c.h)}</th>`).join("")}</tr>`;
    const linhas = d.tabela.map((l,i)=>{ const m = d.medal.get(l.cod), n = this.meses(d, l);
      return `<tr><td class="r pos">${i+1}</td><td class="nm"><div class="nmw">${this.av(l)}<span>${this.h(l.nome)}</span>${m?`<i class="tv-mm">${this.medalha(m, 18)}</i>`:""}${this.selo(n, true)}</div></td>
        ${cols.map(c=>`<td class="r ${c.k ? c.k(l) : ""}">${c.c(l)}</td>`).join("")}</tr>`; }).join("");
    const nCols = cols.length + 2;
    // colunas numéricas com a mesma largura (o ritmo, que traz as variações, ocupa uma fatia maior); colaborador e # fixos
    const W_NM = 16, W_POS = 3.2, un = cols.reduce((t,c)=> t + (c.u || 1), 0) || 1, uw = (100 - W_NM - W_POS) / un;
    const cg = `<colgroup><col style="width:${W_POS}%"><col style="width:${W_NM}%">${cols.map(c=>`<col style="width:${((c.u || 1) * uw).toFixed(3)}%">`).join("")}</colgroup>`;
    const obs = cfg.criterio === "combinado"
      ? `Para <b>1º, 2º e 3º lugar</b> avaliamos a <b>pontuação</b> e a <b>qualidade da rua</b> juntas: quanto maior a pontuação e maior o % de qualidade, melhor a posição.`
      : `Para <b>1º, 2º e 3º lugar</b> avaliamos a <b>pontuação</b>: quanto maior a pontuação, melhor a posição.`;
    const ordemTxt = cfg.criterio === "combinado" ? "pontos × qualidade" : "pontos";
    return `<div class="tv-wrap${cfg.mostrarTrimestre ? "" : " sem-tri"}${cfg.mostrarObs ? "" : " sem-obs"}">${this.FLUXO}
      <header class="tv-top"><img src="logo-branco.png" alt="" class="tv-logo"><div class="tv-tt"><h1>Ranking de Repositores</h1><p>Dados até ${dd} · ${d.dec} dia(s) útil(eis) no mês</p></div>
        <div class="tv-clock"><b id="tv-hora"></b><small id="tv-upd"></small></div>${this.previaOn ? `<div class="tv-bt"><button type="button" class="tv-x" id="tv-x" title="${this.rotuloSair()}">${Icons.svg("x",18)}<span>${this.rotuloSair()}</span></button></div>` : ""}</header>
      <section class="tv-hero">
        <div class="tv-box tv-podio"><h2><span>Funcionários do Mês</span><small>${this.h(d.mesDestaque)}</small></h2>
          <div class="tv-pg">${card(ordem[0],2)}${card(ordem[1],1)}${card(ordem[2],3)}</div></div>
        ${cfg.mostrarTrimestre ? `<div class="tv-box tv-tri"><h2><span>Destaques Últimos 3 Meses</span><small>${this.h(d.rot3)}</small></h2>${tri}</div>` : ""}
      </section>
      ${cfg.mostrarObs ? `<div class="tv-obs">${Icons.svg("info",22)}<p>${obs}</p></div>` : ""}
      <section class="tv-box tv-lista"><div class="tv-lh"><h2>Desempenho Geral <small>— ordenado pelo mês atual (${ordemTxt})</small></h2></div>
        <div class="tv-th"><table>${cg}<thead>${thead}</thead></table></div>
        <div class="tv-sc" id="tv-sc"><table>${cg}<tbody>${linhas || `<tr><td colspan="${nCols}" class="tv-vazio">Sem dados.</td></tr>`}</tbody></table></div>
        <div class="tv-rod">${q ? "* qualidade estimada pela média da equipe (sem auditoria no período) · Dif. qual. = qualidade do mês atual − mês anterior, em pontos percentuais (pp) · " : ""}Projeção = ritmo por dia útil × dias úteis do mês${cfg.ritmoSemana || cfg.ritmoMes ? ` · ▲▼ ritmo comparado só com o mesmo período: ${cfg.ritmoSemana ? `semana (${d.txtSem}) × semana anterior (${d.txtSem})` : ""}${cfg.ritmoSemana && cfg.ritmoMes ? "; " : ""}${cfg.ritmoMes ? `mês (${d.txtMes}) × ${d.txtMes} do mês anterior` : ""}` : ""}</div></section></div>`;
  },
  rotuloSair(){ return this.previaOn ? "Fechar prévia" : "Encerrar painel"; },
  /** botão "Encerrar painel": na janela própria fecha a janela; na prévia fecha a prévia */
  sair(){
    if(this.modoJanela && !this.previaOn){ this.fechar(); try{ window.close(); }catch(e){} return; }
    this.fechar();
  },
  h(s){ return typeof escapeHtml === "function" ? escapeHtml(String(s)) : String(s); },

  /** cores, fundo animado e velocidade vindos dos parâmetros */
  aplicarTema(){
    const r = this.root; if(!r) return; const c = this.cfgAtual(), cs = c.cores || {};
    const pr = this.PRESETS[cs.preset];
    const t = pr ? pr : { c0:cs.c0, c1:cs.c1, c2:cs.c2, b1:cs.c1, b2:cs.c2 };
    r.style.setProperty("--tv0", t.c0); r.style.setProperty("--tv1", t.c1); r.style.setProperty("--tv2", t.c2); r.style.setProperty("--tvb1", t.b1); r.style.setProperty("--tvb2", t.b2);
    r.className = "fx-" + (this.FUNDOS[c.fundo] ? c.fundo : "aurora") + (this.previaOn ? " previa" : "");
    let fx = r.querySelector(":scope > .tv-fx");
    if(!fx){ fx = document.createElement("div"); fx.className = "tv-fx"; fx.setAttribute("aria-hidden","true"); r.insertBefore(fx, r.firstChild); }
    if(c.fundo === "particulas" && !fx.firstChild){
      let h = ""; for(let i=0;i<30;i++){ const sz = 3+Math.random()*8; h += `<span style="left:${(Math.random()*100).toFixed(1)}%;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;animation-duration:${(14+Math.random()*16).toFixed(1)}s;animation-delay:-${(Math.random()*28).toFixed(1)}s;opacity:${(.25+Math.random()*.45).toFixed(2)}"></span>`; }
      fx.innerHTML = h;
    } else if(c.fundo !== "particulas"){ fx.innerHTML = ""; }
  },
  desenhar(){
    if(!this.root) return;
    let d = null; try{ d = this.calc(); }catch(e){ console.error(e); }
    this._dados = d; this._cid++;   // redesenhou: interrompe telas extras em andamento
    if(!d){ this.root.innerHTML = `<div class="tv-wrap"><div class="tv-vazio">Sem dados para o painel. Atualize os dados e tente de novo.</div>${this.previaOn ? `<button type="button" class="tv-x" id="tv-x">${Icons.svg("x",18)}<span>${this.rotuloSair()}</span></button>` : ""}</div>`; }
    else this.root.innerHTML = this.html(d);
    this.aplicarTema();
    if(this._montar){ this._montar = false; this.montar(); }
    const x = this.root.querySelector("#tv-x"); if(x) x.onclick = ()=> this.sair();
    this.relogio(); this.rolar(true);
  },
  relogio(){
    const h = this.root && this.root.querySelector("#tv-hora"); if(!h) return;
    const n = new Date(), p = v=>String(v).padStart(2,"0");
    h.textContent = `${p(n.getHours())}:${p(n.getMinutes())}`;
    const u = this.root.querySelector("#tv-upd"); if(u) u.textContent = `atualizado às ${this._upd || `${p(n.getHours())}:${p(n.getMinutes())}`}`;
  },
  /** rolagem automática suave da lista (para quando cabe tudo) */
  /** efeito de montagem do ranking: as caixas, o pódio e as linhas entram em sequência */
  montar(){
    const w = this.root && this.root.querySelector(".tv-wrap"); if(!w) return;
    w.classList.remove("montar"); void w.offsetWidth; w.classList.add("montar");
    clearTimeout(this._tm); this._tm = setTimeout(()=>{ w.classList.remove("montar"); }, 5000);
  },
  rolar(reinicia){
    if(this._rol){ clearInterval(this._rol); this._rol = null; }
    if(this._pausado) return;
    const sc = this.root && this.root.querySelector("#tv-sc"); if(!sc) return;
    let pausa = 60, fase = "desce", parado = false, t0 = Date.now(); if(reinicia) sc.scrollTop = 0;
    const volta = ()=>{
      parado = true;
      this.ciclo().then(ok=>{ if(ok === false) return; sc.scrollTop = 0; fase = "desce"; pausa = 80; t0 = Date.now(); parado = false; });
    };
    this._rol = setInterval(()=>{
      if(parado) return;
      if(sc.scrollHeight <= sc.clientHeight + 2){ if(Date.now() - t0 > 30000) volta(); return; }   // tabela cabe toda: dá a volta a cada 30 s
      if(pausa > 0){ pausa--; return; }
      if(fase === "desce"){ sc.scrollTop += 1; if(sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1){ fase = "sobe"; pausa = 100; } }
      else volta();
    }, Math.max(8, Math.round(120 / Math.min(10, Math.max(1, Number(this.cfgAtual().velocidade) || 3)))));   // velocidade 1 (lenta) a 10 (rápida)
  },

  /* ------------------------------ telas extras: foto da equipe, pivôs e abastecimento ------------------------------ */
  esperar(ms, id){ return new Promise(r=> setTimeout(()=> r(id === this._cid && !!this.root), ms)); },
  corQ2(v){ return v == null ? "#9fb0c6" : v >= 95 ? "#3fe0a0" : v >= 90 ? "#7ab4ff" : v >= 80 ? "#ffc15a" : "#ff7b7b"; },
  statusQ(v){ return v == null ? "Sem auditoria" : v >= 95 ? "Excelente" : v >= 90 ? "Bom" : v >= 80 ? "Atenção" : "Crítico"; },
  /** cor do mapa de calor de abastecimento (claro → laranja → vermelho); zero fica apagado */
  heatCor(v, max){
    if(!v) return "rgba(255,255,255,.10)";
    const r = Math.min(1, v / Math.max(1, max)), st = [[240,201,110],[224,138,31],[214,69,69]];
    let a = st[0], b = st[1], p0 = 0; if(r > .5){ a = st[1]; b = st[2]; p0 = .5; }
    const t = (r - p0) / .5, c = a.map((x,i)=> Math.round(x + (b[i]-x)*t));
    return `rgb(${c.join(",")})`;
  },
  async garantirRuas(){
    const R = window.RuasUI; if(!R) return false;
    if(!R.carregado){ try{ await R.carregar(); }catch(e){} }
    try{
      const ps = [];
      if(window.AuditOnline && AuditOnline.rows === null && !AuditOnline.loading) ps.push(AuditOnline.load());
      if(window.RetornoQ && !RetornoQ.dados && !RetornoQ.carregando && !RetornoQ.erro) ps.push(RetornoQ.carregar());
      if(ps.length) await Promise.all(ps.map(x=>Promise.resolve(x).catch(()=>{})));
    }catch(e){}
    return !!R.carregado;
  },
  /** um bloco de pivô: quem é o pivô, qualidade das ruas do bloco (por rua), produção e a equipe */
  pivosDados(d){
    const R = window.RuasUI; if(!R || !R.carregado) return [];
    const bl = R.blocos(); if(!bl.length) return [];
    const met = R.metricas(), lin = new Map(d.tabela.map(l=>[l.cod, l])), out = [];
    bl.forEach((b, i)=>{
      const a = Number(b.ruaIni), z = Number(b.ruaFim);
      const pivos = R.codsDe(b).map(c=>{
        const pe = (R.pessoas||[]).find(x=>R.dig(x.mat) === c), ck = R.ck(pe ? pe.mat : c), nome = pe ? R.curto(pe.nome) : c;
        return { l: lin.get(ck) || { cod:ck, nome }, nome, m: met.get(ck) || null };
      });
      const pset = new Set(pivos.map(x=>x.l.cod)), eq = new Map();
      for(let n=a;n<=z;n++) (R.estado[n]||[]).forEach(p=>{
        const ck = R.ck(p.mat); if(pset.has(ck)) return;
        if(!eq.has(ck)) eq.set(ck, { ck, nome:p.nome, ruas:[] }); eq.get(ck).ruas.push(n);
      });
      const equipe = Array.from(eq.values()).map(e=>{ const l = lin.get(e.ck); return { l: l || { cod:e.ck, nome:R.curto(e.nome) }, ruas:e.ruas, m: met.get(e.ck) || null, pts: l ? l.pAtu : 0 }; }).sort((x,y)=> y.pts - x.pts);
      if(!pivos.length && !equipe.length) return;
      const todos = equipe.map(x=>x.l.pAtu !== undefined ? x.l : lin.get(x.l.cod)).concat(pivos.map(x=>lin.get(x.l.cod))).filter(Boolean);
      const sum = (f)=> todos.reduce((t,l)=> t + (Number(l[f])||0), 0);
      out.push({ b, i, a, z, pivos, equipe, q:R.qualBloco(b).q, qr:R.qualPorRua(b), pts:sum("pAtu"), proj:sum("proj"),
        os: equipe.concat(pivos).reduce((t,x)=> t + (x.m ? x.m.os : 0), 0) });
    });
    return out;
  },
  fontes(k){
    const f = this.FONTES[k] || this.FONTES.cinzel, id = "tv-fonte-" + (this.FONTES[k] ? k : "cinzel");
    if(document.getElementById(id)) return;
    const l = document.createElement("link"); l.id = id; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=" + f.gf + "&display=swap"; document.head.appendChild(l);   // sem internet cai em uma fonte do sistema
  },
  async equipeCarregar(){
    try{ const r = await Api.call({ acao:"tv_equipe_ler", ver:this._equipeVer }); if(r && r.ok && !r.same){ this._equipeVer = r.ver || ""; this.fotosEquipe = r.itens || []; } }catch(e){}
  },
  htmlFoto(s){
    const c = this.cfgAtual().slides || {}, t = String(s.titulo || c.titulo || "EQUIPE REPOSIÇÃO 2026!"), src = this.h(s.src), f = this.fonteDe(c.fonte);
    return `<div class="sl-foto"><div class="sf-bg" style="background-image:url('${src}')"></div>
      <div class="sf-stage"><div class="sf-frame"><span class="sf-spin"></span><span class="sf-spin b"></span><div class="sf-in"><img src="${src}" alt=""><i class="sf-shine"></i></div></div></div>
      <div class="sf-bar"><div class="sf-id"><img src="logo-branco.png" alt=""></div><div class="sf-tx"><h2 style="font-family:${this.h(f.css)};font-weight:${f.w};letter-spacing:${f.ls}em;font-size:${f.sz}em">${this.h(t)}</h2></div></div></div>`;
  },
  htmlPivo(d, p){
    const R = window.RuasUI, h = s=>this.h(s), cor = R.COR_BLOCO[p.i % R.COR_BLOCO.length];
    const q = p.q, ref = d.ref, mes = `${h(d.mesAtu)}`;
    const lead = p.pivos.length ? p.pivos.map(pv=>`<div class="pv-p">${this.foto(d, pv.l, 0, "g")}<b>${h(pv.nome)}</b><small>Pivô${pv.l.pAtu !== undefined ? ` · ${this.n(pv.l.pAtu)} pontos no mês` : ""}</small></div>`).join("")
      : `<div class="pv-p"><b>Sem pivô definido</b></div>`;
    const geral = m=> m ? m.geral : null;
    const cartao = e=>{ const g = geral(e.m);
      return `<div class="pv-m">${this.av(e.l)}<div class="pv-mn"><strong>${h(e.l.nome)}</strong><small>${e.ruas.length > 1 ? "Ruas" : "Rua"} ${e.ruas.join(", ")}</small></div>
        <div class="pv-mq" style="color:${this.corQ2(g)}"><b>${g == null ? "—" : fmtNum(g,1)+"%"}</b><small>${this.statusQ(g)}</small></div>
        <div class="pv-mp"><b>${this.n(e.pts)}</b><small>pontos</small></div></div>`; };
    const eq = p.equipe.slice(0, 12), mais = p.equipe.length - eq.length;
    const stat = (v, rot, estilo)=>`<div class="pv-s"><b${estilo ? ` style="${estilo}"` : ""}>${v}</b><span>${rot}</span></div>`;
    return `<div class="pv-wrap" style="--pc:${cor}">${this.FLUXO}
      <header class="tv-top"><img src="logo-branco.png" alt="" class="tv-logo"><div class="tv-tt"><h1>${h(p.b.nome || "Bloco")} · ruas ${p.a} a ${p.z}</h1><p>Pivô, qualidade por rua e produção da equipe · ${mes} até hoje</p></div></header>
      <section class="pv-main">
        <div class="tv-box pv-lead"><h2><span>${p.pivos.length > 1 ? "Pivôs do bloco" : "Pivô do bloco"}</span></h2><div class="pv-ps${p.pivos.length > 1 ? " dois" : ""}">${lead}</div>
          <div class="pv-bq" style="color:${this.corQ2(q)}"><b>${q == null ? "—" : fmtNum(q,1)+"%"}</b><span>qualidade do bloco</span></div>
          <div class="pv-ss">${stat(this.n(p.pts), "pontos no mês")}${stat(this.n(p.proj), "projeção do mês")}${stat(fmtNum(p.os,0), "O.S. 58 no mês")}</div></div>
        <div class="tv-box pv-map"><h2><span>Mapa de calor da qualidade</span><small>cada rua com o seu %</small></h2>
          <div class="pv-mapa">${R.svgRecorte(p, p.qr, null) || `<div class="tv-vazio">Nenhuma rua deste bloco tem repositor atribuído.</div>`}</div>
          <div class="pv-leg"><span>Baixa</span><i></i><span>Alta</span><em>cinza = sem auditoria no período</em></div></div>
      </section>
      <section class="tv-box pv-eq"><h2><span>Equipe do pivô</span><small>${p.equipe.length} colaborador(es)</small></h2>
        <div class="pv-eg">${eq.map(cartao).join("") || `<div class="tv-vazio">Nenhum repositor atribuído às ruas deste bloco.</div>`}</div>${mais > 0 ? `<div class="pv-mais">+ ${mais} colaborador(es)</div>` : ""}</section>
    </div>`;
  },
  htmlAbast(){
    const P = window.Projection; if(!P) return "";
    let rows = []; try{ rows = P.getRows(); }catch(e){}
    if(!rows.length) return "";
    const r61 = P.ruas61(), r58 = P.os58PorRua(), c61 = P.cards61(), c58 = P.cards58();
    const m61 = Math.max(1, ...r61.map(x=>x.count)), m58 = Math.max(1, ...r58.map(x=>x.count));
    const grade = (lista, max)=> lista.map((x,i)=>`<div class="ab-c${x.count ? "" : " z"}" style="background:${this.heatCor(x.count, max)};animation-delay:${(.45+i*.02).toFixed(2)}s"><span>Rua ${x.rua}</span><b>${x.count}</b></div>`).join("");
    return `<div class="pv-wrap">${this.FLUXO}
      <header class="tv-top"><img src="logo-branco.png" alt="" class="tv-logo"><div class="tv-tt"><h1>Abastecimento · Mapa de calor</h1><p>Onde vai descer (tipo 61) e as O.S. pendentes (tipo 58), rua por rua</p></div></header>
      <section class="ab-main">
        <div class="tv-box ab-bx"><h2><span>Tipo 61 — de onde vai descer</span><small>${fmtNum(c61.total)} no total${c61.maiorDemanda ? ` · maior demanda: rua ${c61.maiorDemanda.rua} (${fmtNum(c61.maiorDemanda.count)})` : ""}</small></h2><div class="ab-g">${grade(r61, m61)}</div></div>
        <div class="tv-box ab-bx"><h2><span>Tipo 58 — O.S. pendentes por rua</span><small>${fmtNum(c58.doisOuMaisDias)} há 2+ dias · ${fmtNum(c58.doDiaHoje)} para hoje · ${fmtNum(c58.total)} no total</small></h2><div class="ab-g">${grade(r58, m58) || `<div class="tv-vazio">Nenhuma O.S. 58.</div>`}</div></div>
      </section></div>`;
  },
  slidesLista(d){
    const c = this.cfgAtual().slides || {}, a = [];
    const pool = this.fotosEquipe.length ? this.fotosEquipe.map(x=>({ src:x.dados, titulo:x.titulo })) : this.FOTOS_EQUIPE.map(x=>({ src:x.src, titulo:(c.textos || {})[x.src] || "" }));
    if(c.fotos !== false && pool.length) a.push(Object.assign({ tipo:"foto" }, pool[this._fi++ % pool.length]));
    if(c.pivos !== false) this.pivosDados(d).forEach(p=> a.push({ tipo:"pivo", p }));
    if(c.abast !== false){ const hh = this.htmlAbast(); if(hh) a.push({ tipo:"abast", html:hh }); }
    return a;
  },
  /** ao fim de cada volta da tabela: foto da equipe → um quadro por pivô → abastecimento → volta ao ranking.
      As telas se sucedem direto (uma entra por cima da outra, cada uma com um efeito), sem mostrar a tabela entre elas. Devolve false se foi interrompido. */
  async ciclo(){
    if(this._pausado) return false;
    const id = ++this._cid, d = this._dados; if(!d || !this.root) return true;
    const c = this.cfgAtual().slides || {}; if(c.fotos === false && c.pivos === false && c.abast === false) return true;
    try{ if(c.pivos !== false || c.abast !== false) await this.garantirRuas(); }catch(e){}
    if(id !== this._cid || !this.root) return false;
    let lista = []; try{ lista = this.slidesLista(d); }catch(e){ console.error(e); }
    if(!lista.length) return true;
    this.fontes((this.cfgAtual().slides || {}).fonte);
    const host = document.createElement("div"); host.className = "tv-slh"; this.root.appendChild(host);
    const seg = Math.min(60, Math.max(5, Number(c.seg) || 14)), fx = ["fx-a","fx-b","fx-c","fx-d"];
    let ant = null, k = 0;
    for(const s of lista){
      if(id !== this._cid || !this.root) return false;
      const el = document.createElement("div"); el.className = "tv-sl " + fx[k++ % fx.length];
      try{ el.innerHTML = s.tipo === "foto" ? this.htmlFoto(s) : s.tipo === "pivo" ? this.htmlPivo(d, s.p) : s.html; }catch(e){ console.error(e); continue; }
      host.appendChild(el);
      if(ant){ const a = ant; setTimeout(()=> a.remove(), 1300); }   // a anterior sai só depois que a nova cobriu a tela
      ant = el;
      if(!await this.esperar(seg * 1000, id)) return false;
    }
    if(ant){ ant.classList.add("sai"); this.montar(); if(!await this.esperar(1000, id)) return false; }
    host.remove(); return id === this._cid;
  },

  /* ------------------------------ tela de carregamento (ao clicar em Play) ------------------------------ */
  logoHtml(){
    return `<div class="tl-logo"><svg class="tl-ring" viewBox="0 0 200 200" aria-hidden="true"><circle class="tl-r0" cx="100" cy="100" r="95"/><circle class="tl-r1" cx="100" cy="100" r="95"/><circle class="tl-r2" cx="100" cy="100" r="84"/><circle class="tl-r3" cx="100" cy="100" r="73"/></svg><i class="tl-p"></i><img src="logo-branco.png" alt=""></div>`;
  },
  /** pausa: a logo fica pulsando na tela (sem nenhum texto de carregamento); clique, espaço ou P retomam */
  pausar(){
    if(this._pausado || !this.aberto) return;
    this._pausado = true; this._cid++;
    if(this._rol){ clearInterval(this._rol); this._rol = null; }
    document.documentElement.classList.add("tv-modo");
    const ov = document.createElement("div"); ov.id = "tv-load"; ov.className = "pausa";
    ov.innerHTML = `<div class="tl-fx"></div><div class="tl-c">${this.logoHtml()}</div>`;
    ov.addEventListener("click", ()=> this.retomar());
    document.body.appendChild(ov);
  },
  retomar(){
    if(!this._pausado) return;
    this._pausado = false;
    const ov = document.querySelector("#tv-load.pausa"); if(ov){ ov.classList.add("sai"); setTimeout(()=> ov.remove(), 900); }
    if(this.aberto && this.root){ this._montar = true; this.desenhar(); }
  },
  alternarPausa(){ this._pausado ? this.retomar() : this.pausar(); },
  carregando(){
    if(document.getElementById("tv-load")) return;
    document.documentElement.classList.add("tv-modo");   // sem barra de rolagem da página por trás do painel
    const el = document.createElement("div"); el.id = "tv-load"; this._tl0 = Date.now();
    el.innerHTML = `<div class="tl-fx"></div><div class="tl-c">${this.logoHtml()}
      <p id="tl-st">Buscando os dados mais recentes<span class="tl-d"><i></i><i></i><i></i></span></p></div>`;
    document.body.appendChild(el);
    // se pedir login (sessão vencida), sai da frente para a pessoa conseguir entrar; trava de segurança em 90 s
    this._tlW = setInterval(()=>{
      const ls = document.getElementById("login-screen"), idade = Date.now() - this._tl0;
      if(idade > 90000 || (idade > 5000 && ls && !ls.classList.contains("hidden") && !ls.classList.contains("carregando") && !ls.classList.contains("saindo"))) this.fimCarga(true);
    }, 800);
  },
  /** o que está sendo feito agora (aparece sob a logo na tela de carregamento) */
  status(t){
    const e = document.getElementById("tl-st"); if(!e || e.dataset.t === t) return;
    e.dataset.t = t; e.classList.remove("troca"); void e.offsetWidth;
    e.innerHTML = `${this.h(t)}<span class="tl-d"><i></i><i></i><i></i></span>`; e.classList.add("troca");
  },
  fimCarga(ja){
    const el = document.getElementById("tv-load"); if(!el) return;
    clearInterval(this._tlW);
    const falta = ja ? 0 : Math.max(0, 2800 - (Date.now() - (this._tl0 || 0)));   // fica pelo menos um tempinho, para a animação não "piscar"
    setTimeout(()=>{ el.classList.add("sai"); setTimeout(()=> el.remove(), 900); }, falta);
  },

  /* ------------------------------ abrir / fechar ------------------------------ */
  /** botão Play do topo: abre o painel em uma janela própria (o PC continua livre); com a janela aberta, vira "Encerrar painel" */
  /** liga/desliga a transmissão em tela cheia na 2ª tela (por computador; começa desligado) */
  transmitir(){ try{ return localStorage.getItem("nr_tv_transmitir") === "1"; }catch(e){ return false; } },
  definirTransmitir(v){ try{ localStorage.setItem("nr_tv_transmitir", v ? "1" : "0"); }catch(e){} },
  async tocar(){
    if(this.modoJanela) return;
    if(this._win && !this._win.closed){ this.encerrarJanela(); return; }
    // com a transmissão ligada e uma 2ª tela disponível, a janela já abre cobrindo a 2ª tela (sem pedir clique de tela cheia);
    // sem 2ª tela, abre uma janela menor na tela principal
    let feat = "popup=yes,width=1280,height=720";
    if(this.transmitir() && window.getScreenDetails){
      try{
        const det = await getScreenDetails(), o = det.screens.find(x=>x !== det.currentScreen && !x.isPrimary) || det.screens.find(x=>x !== det.currentScreen);
        if(o) feat = `popup=yes,left=${o.availLeft},top=${o.availTop},width=${o.availWidth},height=${o.availHeight}`;
      }catch(e){}
    }
    const w = window.open(location.href.split("#")[0] + "#painel-tv", "nucleo_painel_tv", feat);
    if(!w){ toast("O navegador bloqueou a nova janela. Permita pop-ups deste site e clique de novo.", "error"); return; }
    this._win = w; this.botao(true);
    this._vig = setInterval(()=>{ if(!this._win || this._win.closed){ clearInterval(this._vig); this._win = null; this.botao(false); } else this.botaoPausa(); }, 1000);
    if(this.transmitir()) this.moverJanela(w);
  },
  /** se houver 2ª tela, leva a janela para lá (precisa de permissão do navegador; se negar, fica onde abriu) */
  async moverJanela(w){
    try{
      if(!window.getScreenDetails) return;
      const det = await getScreenDetails(), o = det.screens.find(s=>s !== det.currentScreen && !s.isPrimary) || det.screens.find(s=>s !== det.currentScreen);
      if(o && w && !w.closed){ w.moveTo(o.availLeft, o.availTop); w.resizeTo(o.availWidth, o.availHeight); }
    }catch(e){}
  },
  encerrarJanela(){
    try{ if(this._win) this._win.close(); }catch(e){}
    this._win = null; if(this._vig) clearInterval(this._vig); this.botao(false);
  },
  /** botão Pausar/Retomar do site (ao lado de Atualizar dados): comanda a janela do painel */
  pausarJanela(){
    try{ const w = this._win; if(w && !w.closed && w.PainelTV){ w.PainelTV.alternarPausa(); } }catch(e){}
    this.botaoPausa();
  },
  botaoPausa(){
    const b = document.getElementById("btn-tv-pausa"); if(!b) return;
    const w = this._win, aberto = !!(w && !w.closed); b.style.display = aberto ? "" : "none";
    let p = false; try{ p = aberto && !!(w.PainelTV && w.PainelTV._pausado); }catch(e){}
    const t = b.querySelector(".btn-tx"); if(t) t.textContent = p ? "Retomar painel" : "Pausar painel";
    const ic = b.querySelector("[data-ic]"); if(ic){ const n = p ? "play" : "pause"; if(ic.dataset.ic !== n){ ic.dataset.ic = n; if(window.Icons && Icons.svg) ic.innerHTML = Icons.svg(n, 16); } }
    b.classList.toggle("tv-pz-on", p); b.title = p ? "Voltar a exibir o ranking na TV" : "Pausar o painel: a TV mostra só a logo";
  },
  botao(on){
    this.botaoPausa();
    const b = document.getElementById("btn-tv"); if(!b) return;
    const t = b.querySelector(".btn-tx"); if(t) t.textContent = on ? "Encerrar painel" : "Painel TV";
    b.classList.toggle("tv-on", !!on); b.title = on ? "Fechar a janela do Painel TV" : "Abre o Painel TV em uma nova janela";
  },
  /** miniatura ao vivo do painel (uma cópia do painel carregada em quadro pequeno, atualizando sozinha) na tela de parâmetros */
  pip(){
    const ant = document.getElementById("tv-pip");
    if(ant){ ant.remove(); return; }
    const box = document.createElement("div"); box.id = "tv-pip";
    box.innerHTML = `<div class="tvpip-h"><span>Painel TV — ao vivo</span><button type="button" aria-label="Fechar" title="Fechar">&times;</button></div><div class="tvpip-f"><iframe src="${location.href.split("#")[0]}#painel-tv" title="Painel TV ao vivo" allow="autoplay"></iframe></div>`;
    box.querySelector("button").onclick = ()=> box.remove();
    document.body.appendChild(box);
  },
  /** pré-visualização na própria tela, com os parâmetros do formulário (sem gravar) */
  async previa(cfgForm){
    if(this.aberto) return;
    if(!this.pronto()){ toast("Carregue os dados primeiro (Atualizar dados).", "error"); return; }
    this._cfgReal = this.cfg; this.cfg = this.mesclar(this.DEF, cfgForm || {}); this.previaOn = true; this.aberto = true; this._upd = null; this._montar = true; document.documentElement.classList.add("tv-modo");
    await Promise.all([this.fotosCarregar(), this.equipeCarregar()]);
    const r = document.createElement("div"); r.id = "tv-root"; r.setAttribute("role","dialog"); document.body.appendChild(r); this.root = r;
    this._k = e=>{ if(e.key === "Escape") this.fechar(); }; document.addEventListener("keydown", this._k);
    this._kp = e=>{ if((e.key === "p" || e.key === "P" || e.key === " ") && !/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||"")){ e.preventDefault(); this.alternarPausa(); } };
    document.addEventListener("keydown", this._kp);
    this.desenhar();
  },
  /** abre o painel nesta janela (usado pela janela própria do painel) */
  async abrirAqui(){
    if(this.aberto) return;
    this.aberto = true; this._upd = null; this._montar = true; document.documentElement.classList.add("tv-modo");
    this.status("Carregando auditorias");
    try{ if(window.AuditOnline && AuditOnline.rows === null) await AuditOnline.load(); }catch(e){}
    this.status("Carregando parâmetros e fotos");
    await Promise.all([this.cfgCarregar(), this.fotosCarregar(), this.equipeCarregar()]);
    if(!this.aberto) return;
    this.status("Montando o painel");
    document.title = "Painel TV — Gestão STA";
    const r = document.createElement("div"); r.id = "tv-root"; r.setAttribute("role","dialog"); r.setAttribute("aria-label","Painel de pontuação");
    document.body.appendChild(r); this.root = r; this.desenhar(); this.fimCarga();
    this._kp = e=>{ if((e.key === "p" || e.key === "P" || e.key === " ") && !/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||"")){ e.preventDefault(); this.alternarPausa(); } };
    document.addEventListener("keydown", this._kp);
    this._t.push(setInterval(()=> this.relogio(), 20000));
    this._t.push(setInterval(async ()=>{ if(!this.aberto) return; await this.cfgCarregar(); await this.fotosCarregar(); await this.equipeCarregar(); this.desenhar(); }, 5*60*1000));   // pega mudanças de parâmetros e fotos
    this._t.push(setInterval(()=>{ const b = document.getElementById("btn-refresh-online"); if(b && this.aberto) b.click(); }, 15*60*1000));   // recarrega os dados sozinho
    try{ if(!this.modoIframe) this._wl = navigator.wakeLock && await navigator.wakeLock.request("screen"); }catch(e){}
    await this.telaCheia();
  },
  /** tela cheia na 2ª tela, se existir; senão, na tela atual */
  async telaCheia(){
    if(this.modoIframe || !this.transmitir()) return;   // prévia ao vivo e transmissão desligada: sem tela cheia
    this._entrando = true; let alvo = null;
    try{
      if(window.getScreenDetails){
        const det = await getScreenDetails();
        // na janela do painel, a "tela atual" é a 2ª tela quando o painel foi enviado para lá; se estiver na principal, não há 2ª tela
        if(this.modoJanela) alvo = (det.currentScreen && !det.currentScreen.isPrimary && det.screens.length > 1) ? det.currentScreen : null;
        else alvo = det.screens.find(s=>s !== det.currentScreen && !s.isPrimary) || det.screens.find(s=>s !== det.currentScreen) || null;
      }
    }catch(e){}
    if(!alvo){ this._entrando = false; return; }   // sem 2ª tela: fica na janela menor
    try{ await this.root.requestFullscreen({ screen:alvo, navigationUI:"hide" }); this._seg = "2ª tela"; }
    catch(e){ /* o navegador não deixou entrar em tela cheia sem clique: a janela já cobre a 2ª tela */ }
    setTimeout(()=>{ this._entrando = false; }, 800);
  },
  fechar(){
    if(this.previaOn){ this.previaOn = false; this.cfg = this._cfgReal || this.cfg; this._cfgReal = null; document.removeEventListener("keydown", this._k); }
    this.aberto = false; this._entrando = false; this._cid++;
    this._t.forEach(clearInterval); this._t = []; if(this._rol){ clearInterval(this._rol); this._rol = null; }
    document.removeEventListener("fullscreenchange", this._esc);
    try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(e){}
    try{ if(this._wl) this._wl.release(); }catch(e){} this._wl = null;
    if(this.root){ this.root.remove(); this.root = null; }
    this._pausado = false; const pv = document.querySelector("#tv-load.pausa"); if(pv) pv.remove();
    document.removeEventListener("keydown", this._kp);
    if(!this.modoJanela) document.documentElement.classList.remove("tv-modo");
  },
  /* ------------------------------ Administração > Parâmetros Painel TV ------------------------------ */
  async renderPane(){
    const pane = document.getElementById("pane-tv"); if(!pane) return;
    pane.innerHTML = `<div class="panel"><p class="small-muted">Carregando parâmetros...</p></div>`;
    await this.cfgCarregar();
    const c = this.cfgAtual(), h = s=>this.h(s);
    const chk = (id, v, t, d)=>`<label class="tvp-chk"><input type="checkbox" id="tvp-${id}"${v ? " checked" : ""}><span><b>${t}</b>${d ? `<small>${d}</small>` : ""}</span></label>`;
    const sel = (id, opts, v)=>`<select id="tvp-${id}">${Object.keys(opts).map(k=>`<option value="${k}"${k===v ? " selected" : ""}>${h(typeof opts[k]==="string" ? opts[k] : opts[k].nome)}</option>`).join("")}</select>`;
    const aura = (pos, nome)=>`<div class="tvp-aura"><strong>${nome}</strong>${sel("au"+pos, this.AURAS, (c.aura[pos]||{}).estilo)}<input type="color" id="tvp-ac${pos}" value="${h((c.aura[pos]||{}).cor)}" title="Cor da aura"></div>`;
    pane.innerHTML = `<div class="panel tvp">
      <div class="adm-head"><h3 class="adm-h2" style="margin:0">Parâmetros do Painel TV</h3>
        <div class="adm-head-r"><button type="button" class="btn btn-outline" id="tvp-previa">${Icons.svg("eye",16)} Prévia</button><button type="button" class="btn btn-outline" id="tvp-abrir">${Icons.svg("play",16)} Abrir em nova janela</button></div></div>
      <p class="small-muted">O painel da TV lê estes parâmetros sozinho (confere a cada 5 minutos, sem precisar fechar).</p>
      <div class="tvp-tx">
        <label class="tvp-chk"><input type="checkbox" id="tvp-transmitir"${this.transmitir() ? " checked" : ""}><span><b>Transmitir em tela cheia na 2ª tela</b><small>Desligado por padrão e vale só neste computador. Ao ligar, o painel abre já cobrindo a 2ª tela (sem clique de confirmação); sem 2ª tela, abre numa janela menor. Na primeira vez o navegador pede permissão para ver as telas.</small></span></label>
        <button type="button" class="btn btn-outline btn-sm" id="tvp-pip">${Icons.svg("eye",16)} Ver ao vivo (PIP)</button>
      </div>

      <fieldset class="tvp-fs"><legend>Funcionários do Mês</legend>
        <div class="adm-form">
          <label>Mostrar os funcionários de<select id="tvp-destaque"><option value="anterior"${c.destaque==="anterior" ? " selected" : ""}>Mês passado</option><option value="atual"${c.destaque==="atual" ? " selected" : ""}>Mês atual (até hoje)</option></select></label>
          <label>Critério do ranking<select id="tvp-criterio"><option value="pontos"${c.criterio==="pontos" ? " selected" : ""}>Somente pontuação</option><option value="combinado"${c.criterio==="combinado" ? " selected" : ""}>Pontuação × qualidade</option></select></label>
          <label>Selo de sequência a partir de (meses)<input type="number" id="tvp-seqmin" min="2" max="12" value="${Number(c.sequenciaMin)||2}"></label>
        </div>
        <p class="small-muted">Quem ficar entre os 3 destaques por meses seguidos ganha o selo 2x, 3x, 4x... e a aura de energia na foto.</p>
      </fieldset>

      <fieldset class="tvp-fs"><legend>Quem aparece no painel</legend>
        ${(()=>{ const cs = this.cargosDoQuadro(), esc = (c.cargos||[]).map(x=>this.normCargo(x)); if(!cs.length) return `<p class="small-muted">Carregue os dados para escolher os cargos do quadro. Sem escolha, aparecem só os Repositores.</p>`;
          return `<p class="small-muted">Marque os cargos do seu quadro que entram no ranking. Sem nenhum marcado, aparecem só os Repositores. Só entra quem tem pontuação maior que 0 no período.</p><div class="tvp-grid" id="tvp-cargos">` + cs.map(([k,n])=>`<label class="tvp-chk"><input type="checkbox" data-cargo="${h(k)}"${esc.indexOf(k)>=0 ? " checked" : ""}><span><b>${h(k)}</b><small>${n} no quadro</small></span></label>`).join("") + `</div>`; })()}
      </fieldset>

      <fieldset class="tvp-fs"><legend>O que aparece no painel</legend>
        <div class="tvp-grid">
          ${chk("q", c.mostrarQualidade, "Qualidade (%)", "Desmarcado: nenhuma informação de qualidade aparece.")}
          ${chk("fotos", c.mostrarFotos, "Fotos dos colaboradores", "Cadastradas em Lançar Quadro.")}
          ${chk("tri", c.mostrarTrimestre, "Destaques Últimos 3 Meses")}
          ${chk("obs", c.mostrarObs, "Observação sobre 1º, 2º e 3º lugar")}
          ${chk("rs", c.ritmoSemana, "Ritmo × semana anterior", "Subiu ou caiu em relação aos 7 dias anteriores.")}
          ${chk("rm", c.ritmoMes, "Ritmo × mês anterior", "Subiu ou caiu em relação ao mês passado.")}
        </div>
        <h4 class="tvp-h">Colunas do quadro completo</h4>
        <div class="tvp-grid">
          ${chk("c-media3", c.colunas.media3, "Média 3 meses")}${chk("c-mesAnt", c.colunas.mesAnt, "Mês anterior")}${chk("c-mesAtu", c.colunas.mesAtu, "Mês atual")}
          ${chk("c-proj", c.colunas.proj, "Projetado")}${chk("c-ritmo", c.colunas.ritmo, "Ritmo")}
        </div>
      </fieldset>

      <fieldset class="tvp-fs"><legend>Aparência</legend>
        <div class="adm-form">
          <label>Efeito do fundo${sel("fundo", this.FUNDOS, c.fundo)}</label>
          <label>Cores predominantes${sel("preset", Object.assign({}, this.PRESETS, { custom:"Personalizadas (escolher abaixo)" }), c.cores.preset in this.PRESETS ? c.cores.preset : "custom")}</label>
          <label>Velocidade da rolagem da tabela: <b id="tvp-vv">${Number(c.velocidade)||3}</b><input type="range" id="tvp-vel" min="1" max="10" step="1" value="${Number(c.velocidade)||3}"></label>
        </div>
        <div class="tvp-cores" id="tvp-cores"><label>Fundo<input type="color" id="tvp-c0" value="${h(c.cores.c0)}"></label><label>Destaque 1<input type="color" id="tvp-c1" value="${h(c.cores.c1)}"></label><label>Destaque 2<input type="color" id="tvp-c2" value="${h(c.cores.c2)}"></label></div>
        <div class="tvp-grid">${chk("pulso", c.pulso1, "1º lugar pulsando devagar")}</div>
        <h4 class="tvp-h">Telas extras (ao fim de cada volta da tabela)</h4>
        <div class="tvp-grid">${chk("sl-fotos", (c.slides||{}).fotos !== false, "Foto da equipe", "Uma foto por volta, em ordem (fotos da pasta fotos/)")}${chk("sl-pivos", (c.slides||{}).pivos !== false, "Pivô de cada equipe", "Qualidade por rua (mapa de calor), produção e como a equipe está")}${chk("sl-abast", (c.slides||{}).abast !== false, "Mapa de calor do abastecimento", "Tipo 61 (de onde vai descer) e O.S. 58 pendentes por rua")}</div>
        <h4 class="tvp-h">Fotos da equipe</h4>
        <p class="small-muted">Envie as fotos aqui. Cada volta da tabela mostra uma foto, em ordem. Em cada foto você pode escrever um texto próprio; em branco, vale o texto padrão abaixo. Sem fotos enviadas, o painel usa as 3 fotos que já vêm no sistema.</p>
        <div id="tvp-eq" class="tve"><p class="small-muted">Carregando fotos...</p></div>
        <div class="tve-ac"><label class="btn btn-outline btn-sm tve-up">${Icons.svg("plus",16)} Adicionar fotos<input type="file" id="tvp-eq-file" accept="image/*" multiple hidden></label><button type="button" class="btn btn-primary btn-sm" id="tvp-eq-salvar">Salvar fotos e textos</button><span id="tvp-eq-msg" class="small-muted"></span></div>
        <div class="adm-form"><label>Texto padrão sobre a foto<input type="text" id="tvp-sl-titulo" maxlength="60" value="${h((c.slides||{}).titulo || "EQUIPE REPOSIÇÃO 2026!")}"></label>
          <label>Fonte do texto<select id="tvp-sl-fonte">${Object.keys(this.FONTES).map(k=>`<option value="${k}"${((c.slides||{}).fonte || "cinzel") === k ? " selected" : ""}>${h(this.FONTES[k].nome)}</option>`).join("")}</select></label>
          <label>Segundos em cada tela extra<input type="number" id="tvp-sl-seg" min="5" max="60" value="${Number((c.slides||{}).seg)||14}"></label></div>
        <div class="tve-prev" id="tvp-sl-prev"></div>
        <h4 class="tvp-h">Aura ao redor da foto</h4>
        <div class="tvp-auras">${aura(1,"1º lugar")}${aura(2,"2º lugar")}${aura(3,"3º lugar")}
          <div class="tvp-aura"><strong>Em sequência</strong><label class="tvp-mini"><input type="checkbox" id="tvp-as"${c.auraSeq.ativa ? " checked" : ""}> energia</label><input type="color" id="tvp-asc" value="${h(c.auraSeq.cor)}" title="Cor da aura de sequência"></div></div>
      </fieldset>
      <div id="tvp-msg"></div>
      <div class="adm-actions"><button type="button" class="btn btn-outline" id="tvp-padrao">Restaurar padrão</button><button type="button" class="btn btn-primary" id="tvp-salvar">Salvar parâmetros</button></div></div>`;
    const $ = id=> document.getElementById("tvp-"+id);
    this.equipeUI($);
    const custom = ()=>{ $("cores").style.display = $("preset").value === "custom" ? "" : "none"; };
    $("preset").addEventListener("change", custom); custom();
    $("vel").addEventListener("input", ()=>{ $("vv").textContent = $("vel").value; });
    const textos = ()=>{   // texto próprio de cada foto que já vem no sistema (em branco = texto padrão)
      const o = Object.assign({}, (this.cfgAtual().slides || {}).textos || {});
      pane.querySelectorAll("#tvp-eq [data-tf]").forEach(i=>{ const v = i.value.trim(); if(v) o[i.dataset.src] = v; else delete o[i.dataset.src]; });
      return o;
    };
    const prever = ()=>{
      const f = this.fonteDe($("sl-fonte").value); this.fontes($("sl-fonte").value);
      $("sl-prev").innerHTML = `<span style="font-family:${f.css};font-weight:${f.w};letter-spacing:${f.ls}em;font-size:${Math.min(2.4, f.sz * .62)}em">${h($("sl-titulo").value.trim() || "EQUIPE REPOSIÇÃO 2026!")}</span>`;
    };
    $("sl-fonte").addEventListener("change", prever); $("sl-titulo").addEventListener("input", prever); prever();
    const coletar = ()=>({
      cargos:Array.from(pane.querySelectorAll("#tvp-cargos [data-cargo]:checked")).map(e=>e.dataset.cargo),
      destaque:$("destaque").value, criterio:$("criterio").value, sequenciaMin:Math.min(12, Math.max(2, Number($("seqmin").value)||2)),
      mostrarQualidade:$("q").checked, mostrarFotos:$("fotos").checked, mostrarTrimestre:$("tri").checked, mostrarObs:$("obs").checked,
      ritmoSemana:$("rs").checked, ritmoMes:$("rm").checked,
      colunas:{ media3:$("c-media3").checked, mesAnt:$("c-mesAnt").checked, mesAtu:$("c-mesAtu").checked, proj:$("c-proj").checked, ritmo:$("c-ritmo").checked },
      fundo:$("fundo").value, velocidade:Number($("vel").value)||3, pulso1:$("pulso").checked,
      slides:{ fotos:$("sl-fotos").checked, pivos:$("sl-pivos").checked, abast:$("sl-abast").checked, titulo:($("sl-titulo").value||"").trim() || "EQUIPE REPOSIÇÃO 2026!", fonte:$("sl-fonte").value, textos:textos(), seg:Math.min(60, Math.max(5, Number($("sl-seg").value)||14)) },
      cores:{ preset:$("preset").value, c0:$("c0").value, c1:$("c1").value, c2:$("c2").value },
      aura:{ 1:{ estilo:$("au1").value, cor:$("ac1").value }, 2:{ estilo:$("au2").value, cor:$("ac2").value }, 3:{ estilo:$("au3").value, cor:$("ac3").value } },
      auraSeq:{ ativa:$("as").checked, cor:$("asc").value }
    });
    const msg = (t, ok)=>{ $("msg").innerHTML = t ? `<div class="${ok ? "ok-box" : "error-box"}">${h(t)}</div>` : ""; };
    const salvar = async ()=>{
      const b = $("salvar"); b.disabled = true; msg("");
      try{
        const cfg = coletar(), r = await Api.call({ acao:"tv_cfg_salvar", config:cfg });
        if(!r || !r.ok) throw new Error((r && r.erro) || "Não foi possível salvar.");
        this.cfg = this.mesclar(this.DEF, cfg); toast("Parâmetros do Painel TV salvos."); msg("Parâmetros salvos. O painel aberto na TV se ajusta em até 5 minutos.", true);
        return true;
      }catch(e){ msg(e.message); return false; }
      finally{ b.disabled = false; }
    };
    $("salvar").addEventListener("click", salvar);
    $("padrao").addEventListener("click", ()=>{ this.cfg = this.mesclar(this.DEF, {}); this.renderPaneLocal(); });
    $("previa").addEventListener("click", ()=> this.previa(coletar()));
    $("abrir").addEventListener("click", async ()=>{ if(await salvar()) this.tocar(); });
    $("transmitir").addEventListener("change", e=>{
      this.definirTransmitir(e.target.checked);
      if(e.target.checked){ if(!(this._win && !this._win.closed)) this.tocar(); }
      else if(this._win && !this._win.closed) this.encerrarJanela();
    });
    $("pip").addEventListener("click", ()=> this.pip());
  },
  /** envio das fotos da equipe: reduz no navegador, mostra miniatura + texto por foto, ordem e remover */
  async equipeUI($){
    const box = $("eq"), msg = t=>{ const m = $("eq-msg"); if(m) m.textContent = t || ""; }, h = x=>this.h(x);
    let itens = [];
    try{ const r = await Api.call({ acao:"tv_equipe_ler" }); if(r && r.ok && r.itens) itens = r.itens.map(x=>({ id:x.id, titulo:x.titulo || "", dados:x.dados, novo:false })); else if(r && !r.ok) msg("Atualize o Apps Script (nova versão) para enviar fotos."); }catch(e){}
    const padrao = ()=> ($("sl-titulo") && $("sl-titulo").value.trim()) || "EQUIPE REPOSIÇÃO 2026!";
    const desenhar = ()=>{
      box.innerHTML = itens.map((it,i)=>`<div class="tve-it" data-i="${i}"><img src="${it.dados}" alt=""><div class="tve-f"><input type="text" maxlength="80" data-t placeholder="${h(padrao())}" value="${h(it.titulo)}"><small>Foto ${i+1} · em branco = texto padrão</small></div>
        <div class="tve-b"><button type="button" class="btn btn-outline btn-sm" data-up${i ? "" : " disabled"} title="Subir">↑</button><button type="button" class="btn btn-outline btn-sm" data-dn${i < itens.length-1 ? "" : " disabled"} title="Descer">↓</button><button type="button" class="btn btn-outline btn-sm" data-rm>Remover</button></div></div>`).join("")
        || (this.FOTOS_EQUIPE.map((f,i)=>`<div class="tve-it"><img src="${h(f.src)}" alt=""><div class="tve-f"><input type="text" maxlength="80" data-tf data-src="${h(f.src)}" placeholder="${h(padrao())}" value="${h(((this.cfgAtual().slides || {}).textos || {})[f.src] || "")}"><small>Foto ${i+1} do sistema · em branco = texto padrão</small></div></div>`).join("")
          + `<p class="small-muted">Estas são as fotos que já vêm no sistema. Ao enviar fotos suas, elas passam a valer no lugar destas.</p>`);
      box.querySelectorAll(".tve-it[data-i]").forEach(row=>{
        const i = Number(row.dataset.i);
        row.querySelector("[data-t]").addEventListener("input", e=>{ itens[i].titulo = e.target.value; });
        row.querySelector("[data-up]").addEventListener("click", ()=>{ if(i > 0){ [itens[i-1], itens[i]] = [itens[i], itens[i-1]]; desenhar(); } });
        row.querySelector("[data-dn]").addEventListener("click", ()=>{ if(i < itens.length-1){ [itens[i+1], itens[i]] = [itens[i], itens[i+1]]; desenhar(); } });
        row.querySelector("[data-rm]").addEventListener("click", ()=>{ itens.splice(i, 1); desenhar(); });
      });
    };
    const reduzir = f=> new Promise((ok, err)=>{
      const fr = new FileReader();
      fr.onload = ()=>{ const im = new Image(); im.onload = ()=>{
        const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width*k); c.height = Math.round(im.height*k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        let q = .82, d = c.toDataURL("image/jpeg", q); while(d.length > 800000 && q > .4){ q -= .08; d = c.toDataURL("image/jpeg", q); }
        ok(d); }; im.onerror = ()=> err(new Error("Imagem inválida.")); im.src = fr.result; };
      fr.onerror = ()=> err(new Error("Não foi possível ler o arquivo.")); fr.readAsDataURL(f);
    });
    $("eq-file").addEventListener("change", async e=>{
      const fs = Array.from(e.target.files || []); e.target.value = "";
      for(const f of fs){
        if(itens.length >= 12){ msg("Máximo de 12 fotos."); break; }
        try{ msg("Preparando " + f.name + "..."); itens.push({ id:Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-4), titulo:"", dados:await reduzir(f), novo:true }); desenhar(); msg("Foto adicionada. Clique em Salvar fotos e textos."); }
        catch(er){ msg(er.message); }
      }
    });
    $("sl-titulo").addEventListener("input", ()=> box.querySelectorAll("[data-t],[data-tf]").forEach(x=>{ x.placeholder = padrao(); }));
    $("eq-salvar").addEventListener("click", async ()=>{
      const b = $("eq-salvar"); b.disabled = true;
      if(!itens.length){ $("salvar").click(); msg("Textos salvos."); b.disabled = false; return; }   // fotos do sistema: o texto de cada uma vai junto com os parâmetros
      try{
        for(let i=0;i<itens.length;i++){ const it = itens[i]; if(!it.novo) continue; msg(`Enviando foto ${i+1} de ${itens.length}...`); const r = await Api.call({ acao:"tv_equipe_foto", id:it.id, dados:it.dados }); if(!r || !r.ok) throw new Error((r && r.erro) || "Não foi possível enviar a foto."); it.novo = false; }
        const r = await Api.call({ acao:"tv_equipe_meta", itens:itens.map(x=>({ id:x.id, titulo:x.titulo.trim() })) });
        if(!r || !r.ok) throw new Error((r && r.erro) || "Não foi possível salvar.");
        this._equipeVer = ""; msg("Fotos salvas. O painel na TV se atualiza em até 5 minutos."); toast("Fotos da equipe salvas.");
      }catch(er){ msg(er.message); }
      finally{ b.disabled = false; }
    });
    desenhar();
  },
  renderPaneLocal(){ // restaura o padrão apenas no formulário (não grava até clicar em Salvar)
    const guardado = this.cfg; this.cfg = guardado;
    const antes = this.cfgCarregar; this.cfgCarregar = async ()=>false;
    this.renderPane().finally(()=>{ this.cfgCarregar = antes; });
  },

  /** chamado depois de cada carga de dados: redesenha o painel aberto */
  atualizar(){
    if(this.modoJanela && !this.aberto && this.pronto()){ this.abrirAqui(); return; }
    if(!this.aberto || !this.root || this.previaOn) return;
    const n = new Date(), p = v=>String(v).padStart(2,"0"); this._upd = `${p(n.getHours())}:${p(n.getMinutes())}`;
    this._ver++; this._cacheMes = {};   // dados novos: refaz o histórico de sequência
    Promise.all([this.cfgCarregar(), this.fotosCarregar(), this.equipeCarregar()]).then(()=> this.desenhar());
  }
};
window.PainelTV = PainelTV;
if(PainelTV.modoJanela){ if(document.body) PainelTV.carregando(); else document.addEventListener("DOMContentLoaded", ()=> PainelTV.carregando()); }
