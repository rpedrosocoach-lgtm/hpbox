/* Optional interface tools. Programming changes use the existing HPBOX save paths. */
(() => {
  "use strict";
  const history = [];
  let clipboard = null;
  let dialog;
  let toastTimeout;
  const clone = value => JSON.parse(JSON.stringify(value));
  const esc = value => escapeHtml(value);
  const key = () => "hpbox-tools-v1:" + (getSessionUser()?.id || "local");
  function readPrefs() {
    try { return JSON.parse(localStorage.getItem(key()) || "{}") || {}; } catch { return {}; }
  }
  function writePrefs(prefs) {
    try { localStorage.setItem(key(), JSON.stringify(prefs)); return true; }
    catch { toast("Não foi possível guardar as preferências neste dispositivo."); return false; }
  }
  function note(message) {
    let node = document.getElementById("hp-tools-feedback");
    if (!node) {
      node = document.createElement("div");
      node.id = "hp-tools-feedback";
      node.setAttribute("role", "status");
      document.body.append(node);
    }
    node.textContent = message;
    node.classList.add("visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => node.classList.remove("visible"), 2200);
  }
  function snapshot(date, mode = "cross") {
    if (mode === "hyrox") {
      const item = (app.state.hyroxWorkouts || []).find(w => w.date === date);
      return item ? clone(getHyroxProgrammingPayload(item)) : null;
    }
    const workout = getWorkout(date);
    return workout ? clone(getWorkoutProgrammingPayload(workout)) : null;
  }
  function restore(date, mode, payload) {
    if (!payload) return false;
    if (mode === "hyrox") applyHyroxProgrammingPayload(date, clone(payload));
    else {
      const workout = getWorkout(date);
      if (!workout) return false;
      applyWorkoutProgrammingPayload(workout, clone(payload), new Date().toISOString());
    }
    return true;
  }
  function remember(label, before) {
    const entries = before.map(e => ({ ...e, after: snapshot(e.date, e.mode) }))
      .filter(e => e.before && e.after && JSON.stringify(e.before) !== JSON.stringify(e.after));
    if (!entries.length) return;
    history.push({ label, entries });
    if (history.length > 30) history.shift();
    refreshUndo();
    note("Alteração guardada.");
  }
  function capture(dates, mode) {
    return [...new Set(dates.filter(Boolean))].map(date => ({ date, mode, before: snapshot(date, mode) }));
  }
  function refreshUndo() {
    document.querySelectorAll("[data-hp-tool='undo']").forEach(b => {
      b.disabled = !history.length;
      b.title = history.length ? history.at(-1).label : "Sem alterações para desfazer";
    });
  }
  function undo() {
    if (!canAdmin() || !history.length || !persistAdminProgrammingDraft()) return;
    const item = history.at(-1);
    if (item.entries.some(e => JSON.stringify(snapshot(e.date, e.mode)) !== JSON.stringify(e.after))) {
      toast("O treino foi alterado entretanto. O histórico não foi aplicado.");
      history.pop(); refreshUndo(); return;
    }
    item.entries.forEach(e => restore(e.date, e.mode, e.before));
    if (!saveState()) return;
    history.pop(); render(); note("Alteração desfeita.");
  }
  function track(name, getDates, mode = "cross") {
    const original = globalThis[name];
    if (typeof original !== "function") return;
    globalThis[name] = function(...args) {
      if (!app.state || !canAdmin()) return original.apply(this, args);
      const before = capture(getDates(...args), mode);
      const result = original.apply(this, args);
      remember("Alteração de programação", before);
      return result;
    };
  }
  const selected = () => app.state.selectedDate;
  track("saveWeeklyQuickField", field => [field?.dataset.weeklyDate]);
  track("saveWeeklyHyroxQuickField", field => [field?.dataset.weeklyDate], "hyrox");
  track("applyWeeklyStrengthEditor", date => [date]);
  track("applyWeeklyWodEditor", date => [date]);
  track("saveWorkout", () => [selected()]);
  track("saveHyroxWorkout", () => [selected()], "hyrox");
  const weekDates = date => {
    if (!date) return [];
    const start = startOfWeek(new Date(date + "T12:00:00"));
    return Array.from({length:7},(_,i) => isoDate(addDays(start,i)));
  };
  track("moveWeeklyWorkoutProgramming", date => weekDates(date));
  track("moveWeeklyHyroxProgramming", date => weekDates(date), "hyrox");
  const persistDraft = persistAdminProgrammingDraft;
  persistAdminProgrammingDraft = function(...args) {
    if (!app.state || !canAdmin() || !hasUnsavedAdminProgrammingDraft()) return persistDraft.apply(this,args);
    const date = app.ui.adminDraftDate || selected();
    const before = [...capture([date],"cross"), ...capture([date],"hyrox")];
    const result = persistDraft.apply(this,args);
    if (result) remember("Edição diária",before);
    return result;
  };
  function button(action, label, extra = "") {
    return `<button type="button" class="btn secondary hp-tool-button" data-hp-tool="${action}" ${extra}>${esc(label)}</button>`;
  }
  function openDialog(title, content) {
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "hp-tools-dialog";
      document.body.append(dialog);
    }
    dialog.innerHTML = `<div class="hp-dialog-head"><h2>${esc(title)}</h2>${button("close", "Fechar")}</div><div class="hp-dialog-body">${content}</div>`;
    if (!dialog.open) dialog.showModal();
  }
  const dateField = (id, label, value) => `<label class="hp-tool-field">${esc(label)}<input type="date" id="${id}" value="${esc(value)}"></label>`;
  const blocks = [["warmup", "Warm-up"], ["warmupNotes", "Coach Notes · Warm-up"],
    ["strength", "Strength / Sets e Reps"], ["strengthPublicNotes", "Descrição da força"],
    ["strengthNotes", "Coach Notes · Força"], ["metcon", "WOD"], ["notes", "Coach Notes · WOD"],
    ["hyrox", "Sessão HYROX"]];
  function blockSelect() {
    return `<label class="hp-tool-field">Bloco<select id="hp-block">${blocks.map(([v,l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select></label>`;
  }
  function copyBlock(date, block) {
    const mode = block === "hyrox" ? "hyrox" : "cross";
    const payload = snapshot(date, mode);
    if (!payload) return toast("Não existe treino nesta data.");
    clipboard = { date, block, mode, payload };
    dialog.close();
    document.querySelectorAll("[data-hp-tool='paste']").forEach(b => b.disabled = false);
    note("Bloco copiado."); enhance();
  }
  function mergeBlock(target, source, block) {
    const next = clone(target);
    if (block === "strength") {
      for (const k of ["strengthScoreType","prType","movement","movementId","strengthRepTarget","strengthParts","strengthPlan"]) {
        if (k in source) next[k] = clone(source[k]); else delete next[k];
      }
      next.blocks.strength = source.blocks.strength;
    } else if (block === "metcon") {
      for (const k of ["scoreType","teamMode","wodKind","benchmarkId","benchmarkName"]) next[k] = source[k];
      next.blocks.metcon = source.blocks.metcon;
    } else next.blocks[block] = source.blocks[block];
    return next;
  }
  function applyCopied(date) {
    if (!clipboard) return;
    const { block, mode, payload } = clipboard;
    const current = snapshot(date, mode);
    if (!current) return toast("Cria primeiro o treino de destino.");
    const next = mode === "hyrox" ? payload : mergeBlock(current, payload, block);
    const before = capture([date], mode);
    if (!restore(date, mode, next) || !saveState()) return;
    remember("Colar bloco", before);
    dialog.close(); render(); note("Bloco colado.");
  }
  function showLibrary(query = "") {
    const templates = readPrefs().templates || [];
    const matches = templates.filter(t => t.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
    openDialog("Biblioteca de treinos", `
      <label class="hp-tool-field">Nome do modelo<input id="hp-template-name" placeholder="Ex: Força de segunda"></label>
      ${button("template-save", "Guardar treino selecionado")}
      <label class="hp-tool-field">Pesquisar<input id="hp-template-search" value="${esc(query)}" placeholder="Nome do modelo"></label>
      <div class="hp-tool-list">${matches.map(t => `<div class="hp-tool-list-row"><strong>${esc(t.name)}</strong>
        ${button("template-load", "Aplicar", `data-id="${esc(t.id)}"`)}
        ${button("template-delete", "Remover", `data-id="${esc(t.id)}"`)}</div>`).join("") || "<p>Sem modelos guardados neste dispositivo.</p>"}</div>
      <p class="item-sub">Os modelos ficam neste dispositivo, associados à conta atual.</p>`);
  }
  function saveTemplate() {
    const name = document.getElementById("hp-template-name").value.trim();
    if (!name) return toast("Indica um nome para o modelo.");
    const mode = getWeeklyConfirmMode() === "hyrox" ? "hyrox" : "cross";
    const payload = snapshot(selected(), mode);
    if (!payload) return toast("Sem treino para guardar.");
    const prefs = readPrefs();
    prefs.templates = [...(prefs.templates || []), { id: String(Date.now()), name, mode, payload }];
    if (writePrefs(prefs)) { showLibrary(); note("Modelo guardado."); }
  }
  function showTemplateApply(id) {
    const t = (readPrefs().templates || []).find(x => x.id === id);
    if (!t) return;
    openDialog("Aplicar modelo", `<p><strong>${esc(t.name)}</strong> · ${t.mode === "hyrox" ? "HYROX" : "CrossTraining"}</p>
      ${dateField("hp-target", "Data de destino", selected())}
      <p>O conteúdo da programação do destino será substituído. Os resultados mantêm-se.</p>
      ${button("template-confirm", "Aplicar modelo", `data-id="${esc(id)}"`)}`);
  }
  function applyTemplate(id) {
    const t = (readPrefs().templates || []).find(x => x.id === id);
    const date = document.getElementById("hp-target").value;
    if (!t || !snapshot(date, t.mode)) return toast("Escolhe uma data com treino existente.");
    const before = capture([date], t.mode);
    if (!restore(date, t.mode, t.payload) || !saveState()) return;
    remember("Aplicar modelo", before); dialog.close(); render(); note("Modelo aplicado.");
  }
  function showWeekCopy() {
    const start = startOfWeek(new Date(selected() + "T12:00:00"));
    const target = isoDate(addDays(start, 7));
    openDialog("Duplicar semana", `${dateField("hp-week-target", "Segunda-feira da semana de destino", target)}
      <div id="hp-week-preview"></div>${button("week-confirm", "Confirmar duplicação")}`);
    previewWeek();
  }
  function previewWeek() {
    const input = document.getElementById("hp-week-target");
    const output = document.getElementById("hp-week-preview");
    if (!input || !output || !isValidIsoDate(input.value)) return;
    const source = startOfWeek(new Date(selected() + "T12:00:00"));
    const target = startOfWeek(new Date(input.value + "T12:00:00"));
    output.innerHTML = `<p>Destino: ${esc(formatWeekRange(isoDate(target)))}. A programação existente será substituída.</p>
      <ul>${Array.from({ length: 7 }, (_, i) => {
        const from = isoDate(addDays(source, i)), to = isoDate(addDays(target, i));
        const slots = getClassesForDate(from).map(c => c.time).join(", ");
        return `<li>${esc(formatDateLong(to))} · ${esc(getWorkout(from)?.title || "Sem treino")} · ${esc(slots || "Sem aulas")}</li>`;
      }).join("")}</ul><p class="item-sub">Ao criar uma semana, os horários disponíveis são copiados. Resultados e presenças não são copiados.</p>`;
  }
  function duplicateWeek() {
    const input = document.getElementById("hp-week-target");
    if (!isValidIsoDate(input.value)) return toast("Data inválida.");
    const src = startOfWeek(new Date(selected() + "T12:00:00"));
    const dst = startOfWeek(new Date(input.value + "T12:00:00"));
    const offset = Math.round((Date.UTC(dst.getFullYear(),dst.getMonth(),dst.getDate()) - Date.UTC(src.getFullYear(),src.getMonth(),src.getDate())) / 604800000);
    if (!offset) return toast("Escolhe uma semana diferente.");
    const source = Array.from({length:7}, (_,i) => {
      const date = isoDate(addDays(src,i));
      return { cross: snapshot(date), hyrox: snapshot(date,"hyrox") };
    });
    const dates = Array.from({length:7}, (_,i) => isoDate(addDays(dst,i)));
    const before = [...capture(dates,"cross"), ...capture(dates,"hyrox")];
    dialog.close();
    addWeek(offset);
    if (selected() !== isoDate(dst)) return;
    dates.forEach((date,i) => {
      if (source[i].cross) restore(date,"cross",source[i].cross);
      if (source[i].hyrox) restore(date,"hyrox",source[i].hyrox);
    });
    if (!saveState()) return;
    remember("Duplicar semana", before); render(); note("Semana duplicada.");
  }
  function showMovementLibrary(query = "") {
    const prefs = readPrefs(), favorites = new Set(prefs.favorites || []);
    const items = (app.state.movements || []).filter(m => m.active !== false && m.name.toLowerCase().includes(query.toLowerCase()))
      .sort((a,b) => Number(favorites.has(b.id)) - Number(favorites.has(a.id)) || a.name.localeCompare(b.name,"pt"));
    openDialog("Movimentos e favoritos", `<label class="hp-tool-field">Pesquisar movimento<input id="hp-movement-search" value="${esc(query)}"></label>
      <div class="hp-tool-list">${items.map(m => `<div class="hp-tool-list-row"><span>${esc(m.name)}</span>
        ${button("favorite", favorites.has(m.id) ? "★ Favorito" : "☆ Favorito", `data-id="${esc(m.id)}"`)}</div>`).join("") || "<p>Sem movimentos.</p>"}</div>`);
  }
  function showMovementHistory(name = app.ui.weeklyStrengthMainMovement || "") {
    const movements = (app.state.movements || []).filter(m => m.active !== false)
      .sort((a,b) => a.name.localeCompare(b.name,"pt"));
    const matching = name ? (app.state.workouts || []).filter(w =>
      normalizeMovementNameForStats(w.movement) === normalizeMovementNameForStats(name)
      || (w.strengthParts || []).some(p => (p.rows || []).some(r =>
        normalizeMovementNameForStats(splitComplexWork(r.work).movement) === normalizeMovementNameForStats(name))))
      .sort((a,b) => b.date.localeCompare(a.date)).slice(0,30) : [];
    openDialog("Histórico do movimento", `<label class="hp-tool-field">Movimento<select id="hp-history-movement">
      <option value="">Escolher movimento</option>
      ${movements.map(m => `<option value="${esc(m.name)}" ${m.name === name ? "selected" : ""}>${esc(m.name)}</option>`).join("")}
      </select></label><div class="hp-tool-list">${matching.map(w => `<div class="hp-tool-list-row">
      <span>${esc(formatDateLong(w.date))} · ${esc(w.title)}</span>
      ${button("open-day","Abrir",`data-date="${esc(w.date)}"`)}</div>`).join("") || "<p>Sem treinos encontrados para este movimento.</p>"}</div>`);
  }
  function toggleFavorite(id) {
    const prefs = readPrefs(), list = new Set(prefs.favorites || []);
    if (list.has(id)) list.delete(id); else list.add(id);
    prefs.favorites = [...list];
    if (writePrefs(prefs)) {
      showMovementLibrary(document.getElementById("hp-movement-search")?.value || "");
      sortFavoritePickers();
    }
  }
  function sortFavoritePickers() {
    const favorites = new Set(readPrefs().favorites || []);
    const names = new Set((app.state.movements || []).filter(m => favorites.has(m.id)).map(m => m.name));
    document.querySelectorAll(".weekly-strength-modal select[data-movement-field]").forEach(select => {
      const current = select.value;
      [...select.options].filter(o => names.has(o.value)).reverse().forEach(o => select.add(o,1));
      select.value = current;
    });
  }
  function showSearch(query = "") {
    const q = query.trim().toLocaleLowerCase();
    const items = (app.state.workouts || []).filter(w => [w.title,w.movement,...Object.values(w.blocks || {})]
      .some(v => String(v || "").toLocaleLowerCase().includes(q))).sort((a,b) => b.date.localeCompare(a.date)).slice(0,40);
    openDialog("Pesquisar treinos", `<label class="hp-tool-field">Título, movimento ou bloco<input id="hp-workout-search" value="${esc(query)}"></label>
      <div class="hp-tool-list">${items.map(w => `<div class="hp-tool-list-row"><span>${esc(formatDateLong(w.date))} · ${esc(w.title)}</span>
      ${button("open-day","Abrir",`data-date="${esc(w.date)}"`)}</div>`).join("") || "<p>Sem resultados.</p>"}</div>`);
  }
  function moveStrength(kind, part, index, direction) {
    if (!canAdmin() || !getWeeklyPlannerModal()) return;
    const shift = (list, i, d) => {
      if (d === 0) { list.splice(i + 1, 0, clone(list[i])); return; }
      const j = i + d;
      if (j >= 0 && j < list.length) list.splice(j,0,list.splice(i,1)[0]);
    };
    if (app.ui.weeklyStrengthMultiMode) {
      const parts = readWeeklyStrengthParts();
      if (kind === "part") shift(parts,part,direction);
      else if (parts[part]?.rows?.[index]) shift(parts[part].rows,index,direction);
      app.ui.weeklyStrengthParts = parts;
    } else {
      const rows = readWeeklyStrengthRows({keepEmpty:true});
      if (rows[index]) shift(rows,index,direction);
      app.ui.weeklyStrengthRows = rows;
      app.ui.weeklyStrengthIntro = fieldValueOrExisting("weeklyStrengthIntro",app.ui.weeklyStrengthIntro);
      app.ui.weeklyStrengthMode = valueOf("weeklyStrengthScoreType") || app.ui.weeklyStrengthMode;
    }
    render();
  }
  function enhanceStrength() {
    const modal = document.querySelector(".weekly-strength-modal");
    if (!modal || modal.querySelector(".hp-strength-tools")) return;
    sortFavoritePickers();
    const tools = document.createElement("div");
    tools.className = "hp-strength-tools";
    tools.innerHTML = `<label class="hp-tool-field">Pesquisar nos movimentos<input id="hp-strength-filter" placeholder="Filtrar movimentos"></label>
      ${button("movements","★ Favoritos")}${button("movement-history","Histórico do movimento")}`;
    modal.querySelector(".weekly-strength-toolbar")?.after(tools);
    modal.querySelectorAll(".weekly-strength-row").forEach((row, i) => {
      const part = row.closest(".weekly-strength-part");
      const parts = [...modal.querySelectorAll(".weekly-strength-part")];
      const partIndex = part ? parts.indexOf(part) : -1;
      const index = part ? [...part.querySelectorAll(".weekly-strength-row")].indexOf(row) : i;
      const controls = document.createElement("div");
      controls.className = "hp-row-tools";
      controls.innerHTML = `<span class="hp-drag-handle" draggable="true" data-hp-drag="row" data-part="${partIndex}" data-index="${index}" title="Arrastar set">⠿</span>` + [-1,0,1].map((d,j) => button("move-strength",["↑","Duplicar","↓"][j],
        `data-part="${partIndex}" data-index="${index}" data-direction="${d}" aria-label="${["Subir set","Duplicar set","Descer set"][j]}"`)).join("");
      row.dataset.hpDropRow = String(index);
      row.dataset.hpDropPart = String(partIndex);
      row.after(controls);
    });
    modal.querySelectorAll(".weekly-strength-part").forEach((part,i) => {
      const controls = document.createElement("div");
      controls.className = "hp-row-tools";
      controls.innerHTML = `<span class="hp-drag-handle" draggable="true" data-hp-drag="part" data-index="${i}" title="Arrastar parte">⠿</span>` + [-1,1].map((d,j) => button("move-part", j ? "Descer parte" : "Subir parte",
        `data-index="${i}" data-direction="${d}"`)).join("");
      part.dataset.hpDropPartIndex = String(i);
      part.querySelector(".section-heading")?.after(controls);
    });
  }
  function chart(group) {
    if (prTypes[group.prType]?.unit !== "kg") return "";
    const values = [...group.history].reverse().map(p => ({
      value: getPrComparableValue(p, group.prType), date: p.date
    })).filter(p => Number.isFinite(p.value) && p.value > 0);
    if (values.length < 2) return "";
    const low = Math.min(...values.map(p => p.value)), high = Math.max(...values.map(p => p.value));
    const points = values.map((p,i) => [12 + i * 276 / (values.length-1),
      68 - (p.value-low) * 52 / (high-low || 1)]);
    return `<div class="hp-progress-chart"><svg viewBox="0 0 300 82" role="img" aria-label="Evolução de carga, de ${esc(values[0].value)} a ${esc(values.at(-1).value)} kg">
      <path d="M12 70H288" stroke="currentColor" opacity=".25" fill="none"/>
      <polyline points="${points.map(p => p.join(",")).join(" ")}" fill="none" stroke="#ef6520" stroke-width="3"/>
      ${points.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#ef6520"/>`).join("")}</svg>
      <small>${esc(formatDateShort(values[0].date))} · ${esc(values[0].value)} kg → ${esc(formatDateShort(values.at(-1).date))} · ${esc(values.at(-1).value)} kg</small></div>`;
  }
  function enhanceCharts() {
    const cards = document.querySelectorAll(".pr-card");
    if (!cards.length) return;
    const user = getSessionUser();
    const prs = user?.role === "athlete" ? app.state.prs.filter(p => p.userId === user.id) : app.state.prs;
    const groups = new Map(groupPrHistory(prs).map(g => [g.key,g]));
    cards.forEach(card => {
      const group = groups.get(card.querySelector("[data-key]")?.dataset.key);
      if (group && !card.querySelector(".hp-progress-chart")) card.insertAdjacentHTML("beforeend",chart(group));
    });
  }
  function personalHistory(movement = "") {
    const user = getSessionUser();
    if (user?.role !== "athlete") return "";
    const records = [];
    for (const result of (app.state.results || []).filter(r => r.userId === user.id)) {
      const workout = findWorkoutForResultInList(result,app.state.workouts || []);
      if (!workout) continue;
      const sets = normalizeComplexSets(result.strengthSets || []);
      const rows = sets.length ? sets : [{
        movement: result.strengthMovement || workout.movement,
        load: result.strengthLoad || result.prRawValue || result.load
      }];
      const best = new Map();
      for (const row of rows) {
        const name = row.movement || splitComplexWork(row.work).movement;
        const load = numericLoad(row.load);
        if (name && Number.isFinite(load) && load > 0) best.set(name,Math.max(best.get(name) || 0,load));
      }
      for (const [name,load] of best) records.push({name,load,date:result.workoutDate || workout.date});
    }
    records.sort((a,b) => b.date.localeCompare(a.date));
    const names = [...new Set(records.map(r => r.name))].sort((a,b) => a.localeCompare(b,"pt"));
    const selectedName = names.includes(movement) ? movement : names[0] || "";
    const rows = records.filter(r => r.name === selectedName);
    return `<section class="hp-personal-history"><h3>Histórico pessoal</h3>
      <label class="hp-tool-field">Movimento<select id="hp-personal-movement">
      ${names.map(n => `<option value="${esc(n)}" ${n===selectedName?"selected":""}>${esc(n)}</option>`).join("")}</select></label>
      ${chart({prType:"load",history:rows.map(r => ({date:r.date,rawValue:String(r.load),value:r.load,prType:"load"}))})}
      <div class="hp-tool-list">${rows.map(r => `<div class="hp-tool-list-row"><span>${esc(formatDateLong(r.date))}</span><strong>${esc(formatLoadNumber(r.load))} kg</strong></div>`).join("") || "<p>Sem cargas registadas.</p>"}</div></section>`;
  }
  function enhancePersonalHistory() {
    if (app.state.activeView !== "prs" || getSessionUser()?.role !== "athlete") return;
    const body = document.querySelector(".workspace .panel-body");
    if (body && !body.querySelector(".hp-personal-history")) body.insertAdjacentHTML("afterbegin",personalHistory());
  }
  function latestLoad(userId, movement) {
    if (!userId || !movement) return null;
    const name = normalizeMovementNameForStats(movement);
    const results = (app.state.results || []).filter(r => r.userId === userId)
      .sort((a,b) => String(b.workoutDate || "").localeCompare(String(a.workoutDate || "")));
    for (const result of results) {
      const workout = findWorkoutForResultInList(result,app.state.workouts || []);
      if (!workout) continue;
      const rows = normalizeComplexSets(result.strengthSets || []);
      const match = rows.find(row => {
        const m = row.movement || splitComplexWork(row.work).movement;
        return normalizeMovementNameForStats(m) === name && isPositiveLoad(row.load);
      });
      if (match) return {load:match.load,date:result.workoutDate || workout.date};
      const m = result.strengthMovement || workout.movement;
      const load = result.strengthLoad || result.prRawValue || result.load;
      if (normalizeMovementNameForStats(m) === name && isPositiveLoad(load))
        return {load,date:result.workoutDate || workout.date};
    }
    const pr = (app.state.prs || []).filter(p => p.userId === userId && prTypes[p.prType || "load"]?.unit === "kg"
      && normalizeMovementNameForStats(p.movement) === normalizeMovementNameForStats(movement)
      && isPositiveLoad(getPrSourceLoad(p)))
      .sort((a,b) => String(b.date).localeCompare(String(a.date)))[0] || null;
    return pr ? {load:getPrSourceLoad(pr),date:pr.date} : null;
  }
  function enhanceLoads() {
    const user = getSessionUser();
    document.querySelectorAll("#prValueInput, [id^='complexLoad-'], [id^='adminPrValue-'], [id^='adminStrengthLoad-']").forEach(input => {
      if (input.parentElement.querySelector(".hp-load-suggestion") || input.type === "hidden") return;
      const row = input.closest(".complex-score-row, .admin-result-editor-card, .inline-result-panel");
      const picker = document.getElementById("adminResultAthleteSelect");
      const uid = input.id.startsWith("admin") || picker ? picker?.value : user?.id;
      const n = input.id.match(/-(\d+)$/)?.[1];
      const movement = (n && row?.querySelector(`#complexMovement-${n}`)?.value)
        || document.getElementById("strengthMovementInput")?.value
        || row?.querySelector("[id^='adminStrengthMovement-']")?.value || getWorkout(app.state.selectedDate)?.movement;
      const last = latestLoad(uid,movement);
      const add = (label,load) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "hp-load-suggestion";
        b.dataset.hpTool = "fill-load"; b.dataset.field = input.id; b.dataset.value = String(load);
        b.textContent = label;
        input.parentElement.append(b);
      };
      if (last) add("Última carga · " + last.load + " kg",last.load);
      const percent = n ? numericLoad(row?.querySelector(`#complexPercent-${n}`)?.value) : NaN;
      const oneRm = getStrengthPrStatsForWorkout({movement},uid)?.oneRm;
      if (oneRm && percent > 0 && percent <= 100) {
        const load = roundLoadToNearest(oneRm * percent / 100,2.5);
        add(`Sugerida · ${percent}% ≈ ${formatLoadNumber(load)} kg`,load);
      }
    });
  }
  function pendingList() {
    const workout = getWorkout(app.state.selectedDate);
    if (!workout) return "";
    return getAthletes().filter(a => !getUserStrengthResult(workout,a) && !getUserMetconResult(workout,a))
      .map(a => button("select-athlete", a.name, `data-id="${esc(a.id)}"`)).join("") || "<span>Todos têm registo.</span>";
  }
  function enhanceCoach() {
    if (!canManage() || app.state.activeView !== "today") return;
    const details = document.querySelector(".coach-management-tools");
    if (!details || details.querySelector(".hp-pending-results")) return;
    const pending = document.createElement("details");
    pending.className = "hp-pending-results";
    pending.innerHTML = `<summary>Atletas sem resultados</summary><div class="hp-tool-bar">${pendingList()}</div>`;
    (details.querySelector(".staff-today-results-panel") || details).before(pending);
  }
  function enhanceCalendar() {
    if (!["today","admin"].includes(app.state.activeView)) return;
    const tools = document.querySelector(".workspace .week-tools");
    if (!tools || tools.querySelector(".hp-calendar")) return;
    const label = document.createElement("label");
    label.className = "hp-calendar";
    label.innerHTML = `Calendário <input type="date" id="hp-calendar-date" value="${esc(app.state.selectedDate)}" aria-label="Escolher data do treino">`;
    tools.append(label);
  }
  function enhanceAdmin() {
    if (!canAdmin() || app.state.activeView !== "admin") return;
    if (app.state.activeAdminTab === "programming") {
      const section = document.querySelector(".admin-editor");
      if (section && !section.querySelector(".hp-daily-tools")) {
        const bar = document.createElement("div");
        bar.className = "hp-daily-tools hp-tool-bar";
        bar.innerHTML = button("search","Pesquisar") + button("library","Biblioteca") + button("undo","Desfazer");
        section.before(bar); refreshUndo();
      }
      return;
    }

  }
  function enhance() {
    if (!app.state || !getSessionUser()) {

      document.body.classList.remove("hp-dark","hp-sidebar-small");
      if (dialog?.open) dialog.close();
      return;
    }
    const prefs = readPrefs();
    document.body.classList.toggle("hp-dark", prefs.theme === "dark");
    document.body.classList.toggle("hp-sidebar-small", prefs.sidebar === "small");
    document.querySelectorAll(".bottom-nav .nav-button").forEach(b => {
      b.title = b.textContent.trim();
      b.setAttribute("aria-label", b.title);
    });
    const tools = document.querySelector(".session-tools");
    if (tools && !tools.querySelector(".hp-display-tools")) {
      const wrap = document.createElement("div");
      wrap.className = "hp-display-tools";
      wrap.innerHTML = button("theme",prefs.theme === "dark" ? "Tema claro" : "Tema escuro")
        + (canAdmin() ? button("sidebar",prefs.sidebar === "small" ? "Expandir menu" : "Recolher menu") : "");
      tools.append(wrap);
    }
    enhanceAdmin(); enhanceStrength(); enhanceCoach(); enhanceCalendar(); enhanceCharts(); enhancePersonalHistory(); enhanceLoads();

  }
  const originalRender = render;
  render = function(...args) {
    const result = originalRender.apply(this,args);
    enhance();
    return result;
  };
  document.addEventListener("DOMContentLoaded", () => enhance());
  document.addEventListener("click", event => {
    const b = event.target.closest("[data-hp-tool]");
    if (!b) return;
    event.preventDefault();
    const action = b.dataset.hpTool, id = b.dataset.id;
    if (["undo","copy","paste","library","week","search","movements","template-save","template-load",
      "template-delete","template-confirm","week-confirm","copy-confirm","paste-confirm","favorite",
      "open-day","move-strength","move-part"].includes(action) && !canAdmin()) return;
    if (action === "close") return dialog?.close();
    if (action === "theme" || action === "sidebar") {
      const prefs = readPrefs();
      if (action === "theme") prefs.theme = prefs.theme === "dark" ? "light" : "dark";
      else prefs.sidebar = prefs.sidebar === "small" ? "full" : "small";
      if (!writePrefs(prefs)) return;
      document.querySelector(".hp-display-tools")?.remove(); enhance(); return;
    }
    if (action === "undo") return undo();
    if (action === "copy") return openDialog("Copiar bloco", dateField("hp-source","Data de origem",selected())
      + blockSelect() + button("copy-confirm","Copiar"));
    if (action === "copy-confirm") return copyBlock(document.getElementById("hp-source").value,document.getElementById("hp-block").value);
    if (action === "paste") {
      if (!clipboard) return;
      const name = blocks.find(([k])=>k===clipboard.block)?.[1];
      return openDialog("Colar bloco", `<p>${esc(name)} · ${esc(clipboard.date)}</p>
        ${dateField("hp-target","Data de destino",selected())}
        <p>O bloco existente no destino será substituído.</p>${button("paste-confirm","Confirmar")}`);
    }
    if (action === "paste-confirm") return applyCopied(document.getElementById("hp-target").value);
    if (action === "library") return showLibrary();
    if (action === "template-save") return saveTemplate();
    if (action === "template-load") return showTemplateApply(id);
    if (action === "template-confirm") return applyTemplate(id);
    if (action === "template-delete") {
      const prefs = readPrefs();
      if (!window.confirm("Remover este modelo da biblioteca local?")) return;
      prefs.templates = (prefs.templates || []).filter(t => t.id !== id);
      if (writePrefs(prefs)) showLibrary(); return;
    }
    if (action === "week") return showWeekCopy();
    if (action === "week-confirm") return duplicateWeek();
    if (action === "movements") return showMovementLibrary();
    if (action === "movement-history" && canAdmin()) return showMovementHistory();
    if (action === "favorite") return toggleFavorite(id);
    if (action === "search") return showSearch();
    if (action === "open-day") {
      if (!getWorkout(b.dataset.date) || !persistAdminProgrammingDraft()) return;
      dialog.close(); app.state.selectedDate = b.dataset.date; app.state.activeAdminTab = "programming";
      saveState(); render(); return;
    }
    if (action === "move-strength") return moveStrength("row",Number(b.dataset.part),Number(b.dataset.index),Number(b.dataset.direction));
    if (action === "move-part") return moveStrength("part",Number(b.dataset.index),0,Number(b.dataset.direction));
    if (action === "select-athlete" && canManage()) {
      selectAdminResultAthlete(id);
      const details = document.querySelector(".coach-management-tools");
      if (details) details.open = true;
      document.querySelector(".staff-today-results-panel")?.scrollIntoView({behavior:"smooth"}); return;
    }
    if (action === "fill-load") {
      const field = document.getElementById(b.dataset.field);
      if (field && !field.value) { field.value = b.dataset.value; field.dispatchEvent(new Event("input",{bubbles:true})); note("Carga preenchida."); }
      else if (field) toast("O campo já tem uma carga. Limpa-o para usar a sugestão.");
      return;
    }

  }, true);
  function updateSearch(id, value, fn) {
    fn(value);
    const input = document.getElementById(id);
    if (input) { input.focus(); input.setSelectionRange(value.length,value.length); }
  }
  document.addEventListener("input", event => {
    const {id,value} = event.target;
    if (id === "hp-template-search") updateSearch(id,value,showLibrary);
    if (id === "hp-movement-search") updateSearch(id,value,showMovementLibrary);
    if (id === "hp-workout-search") updateSearch(id,value,showSearch);
    if (id === "hp-strength-filter") {
      const query = value.toLocaleLowerCase();
      document.querySelectorAll(".weekly-strength-modal select[data-movement-field] option").forEach(option => {
        option.hidden = Boolean(option.value && !option.selected && !option.textContent.toLocaleLowerCase().includes(query));
      });
    }
  });
  document.addEventListener("change", event => {
    if (event.target.id === "hp-history-movement") showMovementHistory(event.target.value);
    if (event.target.id === "hp-personal-movement") {
      const section = event.target.closest(".hp-personal-history");
      if (section) section.outerHTML = personalHistory(event.target.value);
    }
    if (event.target.id === "hp-calendar-date" && getWorkout(event.target.value)) selectDate(event.target.value);
    else if (event.target.id === "hp-calendar-date") { toast("Não existe treino nesta data."); event.target.value = selected(); }

  });
  document.addEventListener("keydown", event => {
    if (event.target.closest("input,textarea,select,[contenteditable=true],dialog")
      && !(event.altKey && event.key.startsWith("Arrow") && event.target.closest(".weekly-collapsible-cell"))) return;
    if (event.ctrlKey && event.key.toLowerCase() === "z" && canAdmin() && app.state.activeView === "admin" && history.length) {
      event.preventDefault(); undo(); return;
    }
    if (!event.altKey || !["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key)) return;
    const current = document.activeElement?.closest(".weekly-collapsible-cell");
    if (!current) return;
    const cells = [...document.querySelectorAll(".weekly-collapsible-cell")];
    const [mode,date,row] = (current.dataset.weeklyCell || "").split(":");
    const nextDate = isoDate(addDays(new Date(date+"T12:00:00"),event.key==="ArrowLeft"?-1:event.key==="ArrowRight"?1:0));
    let next;
    if (nextDate !== date) next = cells.find(c => c.dataset.weeklyCell === [mode,nextDate,row].join(":"));
    else {
      const column = [...current.parentElement.querySelectorAll(".weekly-collapsible-cell")];
      next = column[column.indexOf(current)+(event.key==="ArrowUp"?-1:1)];
    }
    if (next) { event.preventDefault(); next.open = true; next.querySelector("textarea,button,summary")?.focus(); }
  });
  let dragged = null;
  document.addEventListener("dragstart", event => {
    const handle = event.target.closest("[data-hp-drag]");
    if (!handle || !canAdmin()) return;
    dragged = {kind:handle.dataset.hpDrag, index:Number(handle.dataset.index), part:Number(handle.dataset.part)};
    event.dataTransfer.setData("text/plain","HPBOX");
    event.dataTransfer.effectAllowed = "move";
    event.stopPropagation();
  },true);
  document.addEventListener("dragover", event => {
    if (dragged && event.target.closest("[data-hp-drop-row],[data-hp-drop-part-index]")) {
      event.preventDefault(); event.stopPropagation();
    }
  },true);
  document.addEventListener("drop", event => {
    if (!dragged) return;
    event.preventDefault(); event.stopPropagation();
    const source = dragged; dragged = null;
    const target = event.target.closest(source.kind === "part" ? "[data-hp-drop-part-index]" : "[data-hp-drop-row]");
    if (!target) return;
    if (source.kind === "part") {
      const delta = Number(target.dataset.hpDropPartIndex) - source.index;
      if (delta) moveStrength("part",source.index,0,delta);
    } else if (Number(target.dataset.hpDropPart) === source.part) {
      const delta = Number(target.dataset.hpDropRow) - source.index;
      if (delta) moveStrength("row",source.part,source.index,delta);
    }
  },true);
  document.addEventListener("dragend", () => { dragged = null; });
})();
