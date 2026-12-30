// Painel de administração: estatísticas do jogo, jogadores e últimas partidas.
// A chave de administração fica guardada em data/admin-key.txt no servidor.
(function () {
  "use strict";
  var root = document.getElementById("admin");
  var KEY_STORE = "ilhas_admin_key";
  var key = sessionStorage.getItem(KEY_STORE) || "";
  var stats = null;
  var players = null;
  var query = "";
  var msg = "";
  var busy = false;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fmtDate(ts) {
    if (!ts) return "—";
    var d = new Date(ts);
    function p(n) { return String(n).padStart(2, "0"); }
    return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear() + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  function askKey() {
    root.innerHTML =
      '<div class="brand big"><span class="codename">codinome</span><b>ILHAS DO CÉU</b><span class="tag">admin</span></div>' +
      '<section class="panel" style="max-width:520px">' +
      "<h2>Painel de administração</h2>" +
      '<p class="muted">Digite a chave de administração. Ela fica no arquivo <code>data/admin-key.txt</code> do servidor (ou na variável ADMIN_KEY).</p>' +
      '<div class="field"><label for="adm-key">Chave</label><input id="adm-key" type="password" autocomplete="off" value="' + esc(key) + '"></div>' +
      (msg ? '<div class="msg err">' + esc(msg) + "</div>" : "") +
      '<div class="actions"><button class="btn primary" id="adm-enter"' + (busy ? " disabled" : "") + ">" + (busy ? "Entrando…" : "Entrar") + "</button></div>" +
      "</section>";
    var btn = document.getElementById("adm-enter");
    var inp = document.getElementById("adm-key");
    btn.addEventListener("click", submitKey);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") submitKey(); });
    inp.focus();
  }

  function get(path) {
    return fetch(path, { headers: { "x-admin-key": key } }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        return { ok: r.ok, status: r.status, data: data };
      });
    }).catch(function () {
      return { ok: false, status: 0, data: { error: "Servidor fora do ar." } };
    });
  }

  function submitKey() {
    if (busy) return;
    var v = document.getElementById("adm-key").value.trim();
    if (!v) { msg = "Digite a chave."; askKey(); return; }
    busy = true;
    msg = "";
    askKey();
    fetch("/api/admin/stats", { headers: { "x-admin-key": v } }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        return { ok: r.ok, data: data };
      });
    }).then(function (res) {
      busy = false;
      if (!res.ok) {
        msg = res.data.error || "Chave inválida.";
        key = "";
        sessionStorage.removeItem(KEY_STORE);
        askKey();
        return;
      }
      key = v;
      sessionStorage.setItem(KEY_STORE, key);
      stats = res.data;
      render();
      loadPlayers();
    }).catch(function () {
      busy = false;
      msg = "Servidor fora do ar.";
      askKey();
    });
  }

  function loadPlayers() {
    return get("/api/admin/players?q=" + encodeURIComponent(query)).then(function (res) {
      if (res.ok) players = res.data.players || [];
      render();
    });
  }

  function refresh() {
    if (!key) return;
    busy = true;
    render();
    get("/api/admin/stats").then(function (res) {
      busy = false;
      if (res.status === 401) { key = ""; sessionStorage.removeItem(KEY_STORE); msg = "Chave inválida ou expirada."; askKey(); return; }
      if (res.ok) { stats = res.data; loadPlayers(); }
      else render();
    });
  }

  function view() {
    if (!key) { askKey(); return; }
    if (!stats) {
      root.innerHTML = '<div class="adm-top"><h1>Painel de administração</h1></div><p class="muted">Carregando…</p>';
      return;
    }
    var t = stats.totals;
    var frag = stats.fragments || {};
    var cards = stats.cardsByRarity || [];
    function statCard(v, label) {
      return '<div class="adm-card"><b>' + esc(v) + "</b><span>" + esc(label) + "</span></div>";
    }
    var cardsHtml = "";
    cards.forEach(function (c) {
      cardsHtml +=
        "<tr><td>" + esc(c.rarity) + "</td><td>" + esc(c.cards) + "</td><td>" + esc(c.fragmentValue) + "</td><td>" + esc(frag[c.rarity] || 0) + "</td></tr>";
    });
    var topRows = (stats.topPlayers || []).map(function (p, i) {
      return (
        "<tr><td>" + (i + 1) + "</td><td>" + esc(p.avatar) + " " + esc(p.nickname) + "</td><td>@" + esc(p.username) +
        "</td><td>" + esc(p.level) + "</td><td>" + esc(p.xp) + "</td><td>" + esc(p.wins) + "/" + esc(p.tournaments) +
        "</td><td>" + esc(p.coins) + "</td><td>" + esc(p.boostersOpened) + "</td></tr>"
      );
    }).join("");
    var recentAcc = (stats.recentAccounts || []).map(function (a) {
      return (
        "<tr><td>" + esc(a.avatar) + " " + esc(a.nickname) + "</td><td>@" + esc(a.username) + "</td><td>Nv&nbsp;" + esc(a.level) +
        "</td><td>" + esc(fmtDate(a.createdAt)) + "</td><td>" + esc(a.lastSeenAt ? fmtDate(a.lastSeenAt) : "—") + "</td></tr>"
      );
    }).join("");
    var matches = (stats.recentMatches || []).map(function (m) {
      var place = m.champion ? "🏆 #1" : "#" + m.placement;
      var phase = m.qualified ? "Vidas" + (m.livesWins ? " " + m.livesWins + "V" : "") : "Grupos";
      return (
        "<tr><td>" + esc(fmtDate(m.at)) + "</td><td>" + esc(m.avatar) + " " + esc(m.nickname) + "</td><td>" + esc(place) +
        "</td><td>" + esc(m.groupWins) + "V " + esc(m.groupDraws) + "E</td><td>" + esc(phase) + "</td><td>+" + esc(m.xp) +
        " XP</td><td>+" + esc(m.coins) + " 🪙</td></tr>"
      );
    }).join("");
    var playerRows = (players || []).map(function (p) {
      return (
        "<tr><td>" + esc(p.avatar) + " " + esc(p.nickname) + "</td><td>@" + esc(p.username) + "</td><td>Nv&nbsp;" + esc(p.level) +
        "</td><td>" + esc(p.xp) + "</td><td>" + esc(p.wins) + "/" + esc(p.tournaments) + "</td><td>" + esc(p.coins) +
        "</td><td>" + esc(p.boostersOpened) + "</td><td>" + esc(p.cardsOwned) + "</td><td>" + esc(fmtDate(p.createdAt)) +
        "</td><td>" + esc(p.lastSeenAt ? fmtDate(p.lastSeenAt) : "—") + "</td></tr>"
      );
    }).join("");
    var ttlDays = stats.teamTtlDays || 7;
    var byRound = stats.teamsByRound || [];
    var roundSummary = byRound
      .map(function (r) {
        return '<span class="adm-round-chip">Rodada ' + esc(r.round) + ': <b>' + esc(r.count) + '</b></span>';
      })
      .join("");
    var teamsRows = "";
    byRound.forEach(function (r) {
      r.teams.forEach(function (tm) {
        teamsRows +=
          "<tr><td>R" + esc(r.round) + "</td><td>" + esc(tm.avatar) + " " + esc(tm.nickname) +
          "</td><td>@" + esc(tm.username) + ' <span class="adm-real">jogador</span></td><td>Nv&nbsp;' + esc(tm.level) +
          "</td><td>" + esc(tm.units) + "</td><td>" + esc(fmtDate(tm.savedAt)) + "</td></tr>";
      });
    });
    root.innerHTML =
      '<div class="adm-top"><div><h1>Painel de administração</h1><p class="muted">Atualizado em ' + esc(fmtDate(stats.generatedAt)) + ' · versão v' + esc(stats.version || "?") + '</p></div>' +
      '<div class="actions"><button class="btn" id="adm-refresh"' + (busy ? " disabled" : "") + ">🔄 Atualizar</button>" +
      '<button class="btn" id="adm-out">Sair</button></div></div>' +
      '<h2>Resumo</h2><div class="adm-cards">' +
      statCard(t.accounts, "contas") +
      statCard(t.activeToday, "ativas hoje") +
      statCard(t.newToday, "novas hoje") +
      statCard(t.newWeek, "novas na semana") +
      statCard(t.tournaments, "torneios") +
      statCard(t.champions, "campeões (1º)") +
      statCard(t.wins || 0, "vitórias (top 4)") +
      statCard(t.boosters, "boosters abertos") +
      statCard(t.teamsSaved, "times salvos (online)") +
      statCard(t.matches, "partidas no histórico") +
      statCard(t.coins, "moedas em circulação") +
      statCard(t.xp, "XP total") +
      statCard(t.avgLevel, "nível médio") +
      statCard(t.maxLevel, "maior nível") +
      statCard(t.cardsOwned, "cópias de cartas") +
      "</div>" +
      '<h2>Fragmentos e raridades</h2><div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Raridade</th><th>Cartas no jogo</th><th>Fragmentos por repetida</th><th>Fragmentos em circulação</th></tr></thead><tbody>' +
      cardsHtml + "</tbody></table></div>" +
      '<div class="adm-grid">' +
      '<section><h2>Top jogadores</h2><div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>#</th><th>Apelido</th><th>Usuário</th><th>Nv</th><th>XP</th><th>Vitórias (top 4)/Torneios</th><th>Moedas</th><th>Boosters</th></tr></thead><tbody>' +
      (topRows || '<tr><td colspan="8">Sem contas ainda.</td></tr>') + "</tbody></table></div></section>" +
      '<section><h2>Contas recentes</h2><div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Apelido</th><th>Usuário</th><th>Nv</th><th>Criada</th><th>Último acesso</th></tr></thead><tbody>' +
      (recentAcc || '<tr><td colspan="5">Sem contas ainda.</td></tr>') + "</tbody></table></div></section>" +
      "</div>" +
      '<h2>Times salvos por rodada <small>partidas online · expiram em ' + esc(ttlDays) + ' dias</small></h2>' +
      '<p class="muted">Cada time é de uma conta real de jogador (não é robô). O usuário dono só aparece aqui no admin.</p>' +
      (roundSummary ? '<div class="adm-rounds">' + roundSummary + '</div>' : '') +
      '<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Rodada</th><th>Apelido</th><th>Dono (usuário)</th><th>Nv</th><th>Unidades</th><th>Salvo em</th></tr></thead><tbody>' +
      (teamsRows || '<tr><td colspan="6">Nenhum time salvo no momento.</td></tr>') + "</tbody></table></div>" +
      '<h2>Últimas partidas</h2><div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Data</th><th>Jogador</th><th>Colocação</th><th>Grupos</th><th>Fase</th><th>XP</th><th>Moedas</th></tr></thead><tbody>' +
      (matches || '<tr><td colspan="7">Nenhuma partida registrada.</td></tr>') + "</tbody></table></div>" +
      '<section class="panel" style="margin-top:16px"><h2>Jogadores <small>buscar e ver dados</small></h2>' +
      '<div class="adm-key-row"><div class="field"><label for="adm-q">Buscar por usuário ou apelido</label><input id="adm-q" maxlength="32" value="' + esc(query) + '"></div>' +
      '<button class="btn" id="adm-search">Buscar</button></div>' +
      '<div class="adm-table-wrap" style="margin-top:10px"><table class="adm-table"><thead><tr><th>Apelido</th><th>Usuário</th><th>Nv</th><th>XP</th><th>Vitórias (top 4)/Torneios</th><th>Moedas</th><th>Boosters</th><th>Cartas</th><th>Criada</th><th>Último acesso</th></tr></thead><tbody>' +
      (playerRows || '<tr><td colspan="10">Nenhum jogador encontrado.</td></tr>') + "</tbody></table></div></section>";
    document.getElementById("adm-refresh").addEventListener("click", refresh);
    document.getElementById("adm-out").addEventListener("click", function () {
      key = ""; sessionStorage.removeItem(KEY_STORE); stats = null; players = null; msg = ""; askKey();
    });
    function doSearch() {
      var el = document.getElementById("adm-q");
      query = el.value.trim();
      loadPlayers();
    }
    document.getElementById("adm-search").addEventListener("click", doSearch);
    document.getElementById("adm-q").addEventListener("keydown", function (e) { if (e.key === "Enter") doSearch(); });
  }

  function render() {
    view();
  }

  if (key) {
    get("/api/admin/stats").then(function (res) {
      if (res.ok) { stats = res.data; render(); loadPlayers(); }
      else {
        key = "";
        sessionStorage.removeItem(KEY_STORE);
        msg = res.status === 401 ? "Chave inválida. Digite de novo." : "";
        askKey();
      }
    });
  } else {
    askKey();
  }
})();
