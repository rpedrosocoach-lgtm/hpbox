"use strict";

const APP_CONFIG = (typeof window !== "undefined" && window.HPBOX_CONFIG) || {};
const APP_NAME = APP_CONFIG.appName || "HPBOX";
const APP_BUILD = "20261216-movement-picker";
const STORAGE_KEY = APP_CONFIG.storageKey || "hpbox-pilot-v1";
const LEGACY_STORAGE_KEYS = ["box-board-prototype-v1"];
const ONLINE_STATE_TABLE = APP_CONFIG.onlineStateTable || "hpbox_pilot_state";
const ONLINE_STATE_ID = APP_CONFIG.onlineStateId || "hpbox-pilot";
const ONLINE_STATE_SECTIONS_TABLE = APP_CONFIG.onlineStateSectionsTable || "hpbox_pilot_state_sections";
const ONLINE_PUBLIC_STATE_TABLE = APP_CONFIG.onlinePublicStateTable || APP_CONFIG.publicStateTable || "hpbox_tv_public_state";
const ONLINE_PUBLIC_STATE_ID = APP_CONFIG.onlinePublicStateId || APP_CONFIG.publicStateId || "hpbox-tv-public";
const REMOTE_STATE_MODE = String(APP_CONFIG.remoteStateMode || "hybrid").toLowerCase();
const ONLINE_SAVE_DEBOUNCE_MS = 700;
const ONLINE_REQUEST_TIMEOUT_MS = 12000;
const ONLINE_REFRESH_INTERVAL_MS = 15000;
const CURRENT_VERSION = 24;
const BOOKING_WINDOW_HOURS = 72;
const SHOW_CLASS_FEATURES = false;
const SHOW_STAFF_CLASS_TOOLS = true;
const CLASS_CODE_EARLY_MINUTES = 15;
const CLASS_CODE_GRACE_MINUTES = 10;
const MANUAL_PROGRAMMING_CLEAR_START = "2026-06-22";
const MANUAL_PROGRAMMING_CLEAR_END = "2026-06-27";
const LEADERBOARD_SCOPES = ["workout", "week", "general"];
const ADMIN_ONLY_ADMIN_TABS = new Set(["programming", "classes"]);
const RANKING_POINTS_BY_PLACE = [10, 8, 6, 5, 4, 3, 2, 1];
const GENERAL_RANKING_WEEKS = 8;
const DEFAULT_VISUAL_ASSETS = Object.freeze({
  background: "assets/training-bg-clean.png",
  warmupHeader: "assets/training-warm-up-header-clean.png",
  strengthHeader: "assets/training-strength-header-clean.png",
  wodHeader: "assets/training-wod-header-clean.png",
});
const DEFAULT_WARMUP_FILTER = "none";

const DEFAULT_STRENGTH_MOVEMENTS = Object.freeze([
  { id: "back-squat", name: "Back Squat", category: "Squat", unit: "kg", allowsPr: true },
  { id: "front-squat", name: "Front Squat", category: "Squat", unit: "kg", allowsPr: true },
  { id: "overhead-squat", name: "Overhead Squat", category: "Squat", unit: "kg", allowsPr: true },
  { id: "deadlift", name: "Deadlift", category: "Hinge", unit: "kg", allowsPr: true },
  { id: "sumo-deadlift", name: "Sumo Deadlift", category: "Hinge", unit: "kg", allowsPr: true },
  { id: "romanian-deadlift", name: "Romanian Deadlift", category: "Hinge", unit: "kg", allowsPr: true },
  { id: "hip-thrust", name: "Hip Thrust", category: "Hinge", unit: "kg", allowsPr: true },
  { id: "bench-press", name: "Bench Press", category: "Press", unit: "kg", allowsPr: true },
  { id: "strict-press", name: "Strict Press", category: "Press", unit: "kg", allowsPr: true },
  { id: "push-press", name: "Push Press", category: "Press", unit: "kg", allowsPr: true },
  { id: "push-jerk", name: "Push Jerk", category: "Weightlifting", unit: "kg", allowsPr: true },
  { id: "split-jerk", name: "Split Jerk", category: "Weightlifting", unit: "kg", allowsPr: true },
  { id: "clean", name: "Clean", category: "Weightlifting", unit: "kg", allowsPr: true },
  { id: "power-clean", name: "Power Clean", category: "Weightlifting", unit: "kg", allowsPr: true },
  { id: "squat-clean", name: "Squat Clean", category: "Weightlifting", unit: "kg", allowsPr: true },
  { id: "snatch", name: "Snatch", category: "Weightlifting", unit: "kg", allowsPr: true },
  { id: "power-snatch", name: "Power Snatch", category: "Weightlifting", unit: "kg", allowsPr: true },
  { id: "squat-snatch", name: "Squat Snatch", category: "Weightlifting", unit: "kg", allowsPr: true },
  { id: "clean-and-jerk", name: "Clean & Jerk", category: "Weightlifting", unit: "kg", allowsPr: true },
  { id: "barbell-row", name: "Barbell Row", category: "Pull", unit: "kg", allowsPr: true },
  { id: "pull-up", name: "Pull-up", category: "Gymnastics", unit: "reps", allowsPr: true },
  { id: "strict-pull-up", name: "Strict Pull-up", category: "Gymnastics", unit: "reps", allowsPr: true },
  { id: "weighted-pull-up", name: "Weighted Pull-up", category: "Gymnastics", unit: "kg", allowsPr: true },
  { id: "toes-to-bar", name: "Toes to Bar", category: "Gymnastics", unit: "reps", allowsPr: true },
  { id: "handstand-push-up", name: "Handstand Push-up", category: "Gymnastics", unit: "reps", allowsPr: true },
]);

const DEFAULT_WOD_BENCHMARKS = Object.freeze([
  {
    id: "fran",
    name: "Fran",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "For Time\n21-15-9\nThrusters 43/29 kg\nPull-ups",
  },
  {
    id: "grace",
    name: "Grace",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "For Time\n30 Clean & Jerks 61/43 kg",
  },
  {
    id: "cindy",
    name: "Cindy",
    category: "Girls",
    scoreType: "rounds",
    teamMode: "individual",
    description: "AMRAP 20\n5 Pull-ups\n10 Push-ups\n15 Air Squats",
  },
  {
    id: "diane",
    name: "Diane",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "For Time\n21-15-9\nDeadlifts 102/70 kg\nHandstand Push-ups",
  },
  {
    id: "helen",
    name: "Helen",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "3 Rounds For Time\n400 m Run\n21 KB Swings 24/16 kg\n12 Pull-ups",
  },
  {
    id: "annie",
    name: "Annie",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "For Time\n50-40-30-20-10\nDouble-unders\nSit-ups",
  },
  {
    id: "karen",
    name: "Karen",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "For Time\n150 Wall Balls 9/6 kg",
  },
  {
    id: "isabel",
    name: "Isabel",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "For Time\n30 Snatches 61/43 kg",
  },
  {
    id: "elizabeth",
    name: "Elizabeth",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "For Time\n21-15-9\nCleans 61/43 kg\nRing Dips",
  },
  {
    id: "jackie",
    name: "Jackie",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "For Time\n1000 m Row\n50 Thrusters 20/15 kg\n30 Pull-ups",
  },
  {
    id: "nancy",
    name: "Nancy",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "5 Rounds For Time\n400 m Run\n15 Overhead Squats 43/29 kg",
  },
  {
    id: "kelly",
    name: "Kelly",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "5 Rounds For Time\n400 m Run\n30 Box Jumps 60/50 cm\n30 Wall Balls 9/6 kg",
  },
  {
    id: "barbara",
    name: "Barbara",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "5 Rounds For Time\n20 Pull-ups\n30 Push-ups\n40 Sit-ups\n50 Air Squats\nRest 3:00 between rounds",
  },
  {
    id: "angie",
    name: "Angie",
    category: "Girls",
    scoreType: "time",
    teamMode: "individual",
    description: "For Time\n100 Pull-ups\n100 Push-ups\n100 Sit-ups\n100 Air Squats",
  },
  {
    id: "fight-gone-bad",
    name: "Fight Gone Bad",
    category: "Benchmark",
    scoreType: "reps",
    teamMode: "individual",
    description: "3 Rounds\n1:00 Wall Balls\n1:00 Sumo Deadlift High Pull\n1:00 Box Jumps\n1:00 Push Press\n1:00 Row Calories\n1:00 Rest",
  },
  {
    id: "murph",
    name: "Murph",
    category: "Hero",
    scoreType: "time",
    teamMode: "individual",
    description: "For Time\n1600 m Run\n100 Pull-ups\n200 Push-ups\n300 Air Squats\n1600 m Run\nColete opcional",
  },
]);

const scoreTypes = {
  time: "Tempo",
  reps: "Reps",
  load: "Carga",
  score: "Score",
  complex: "Carga por sets",
  quality: "Qualidade",
  rounds: "Rounds + reps",
  complete: "Concluído",
};

const strengthScoreTypes = {
  load: "Carga",
  reps: "Max reps",
  time: "Tempo",
  score: "Score",
  quality: "Qualidade",
};

const prTypes = {
  load: { label: "Carga", unit: "kg", direction: "higher", placeholder: "Ex: 90" },
  one_rm: { label: "1RM", unit: "kg", direction: "higher", placeholder: "Ex: 100" },
  three_rm: { label: "3RM", unit: "kg", direction: "higher", placeholder: "Ex: 90" },
  five_rm: { label: "5RM", unit: "kg", direction: "higher", placeholder: "Ex: 82.5" },
  max_reps: { label: "Máximo de reps", unit: "reps", direction: "higher", placeholder: "Ex: 18" },
  benchmark_time: { label: "Benchmark por tempo", unit: "tempo", direction: "lower", placeholder: "Ex: 7:42" },
  benchmark_score: { label: "Benchmark por score", unit: "score", direction: "higher", placeholder: "Ex: 152" },
};

const genderOptions = [
  { value: "F", label: "Feminino" },
  { value: "M", label: "Masculino" },
];

const weekNames = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sab", "Dom"];
const dayNames = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
];
const defaultClassSchedule = [
  { time: "07:00", duration: 60, classType: "cross" },
  { time: "13:00", duration: 60, classType: "cross" },
  { time: "18:30", duration: 60, classType: "cross" },
];
const classTypes = {
  cross: "Cross",
  hyrox: "HYROX",
};
const hyroxBlockTypes = {
  warmup: "Warmup",
  part: "Part",
  finisher: "Finisher",
  cooldown: "Cooldown",
};
const privateHyroxBlockTypes = {
  coach_notes: "Coach Notes",
};
const LEGACY_DEADLIFT_STRENGTH = "Deadlift\n4 x 5 @ 75%";
const PREVIOUS_DEADLIFT_STRENGTH = "Deadlift\n5 @75%\n3 @80%\n2 @85%";
const DEFAULT_DEADLIFT_STRENGTH = "Deadlift\n5 @75%\n3 @80%\n2 @85%\n1 @95%";
const ADMIN_PROGRAMMING_FIELD_IDS = new Set([
  "workoutTitle",
  "workoutStrengthScoreType",
  "workoutMovement",
  "workoutWodKind",
  "workoutBenchmarkSelect",
  "workoutBenchmarkName",
  "workoutScoreType",
  "workoutTeamMode",
  "workoutUnlock",
  "workoutWarmup",
  "workoutWarmupNotes",
  "workoutStrength",
  "workoutStrengthPublicNotes",
  "workoutStrengthNotes",
  "workoutMetcon",
  "workoutNotes",
]);

const app = {
  state: null,
  els: {},
  ui: {
    adminDraftDirty: false,
    adminDraftDate: "",
    focusWorkoutZone: "",
    collapsedProgrammingBlocks: new Set(["cross-warmup", "cross-strength", "cross-wod"]),
    weeklyConfirmMode: "cross",
    weeklyPlannerModal: null,
    weeklyDragDate: "",
    weeklyDragMode: "",
    weeklyBlockDragGroup: "",
    weeklyBlockDragDate: "",
    weeklyStrengthMode: "",
    weeklyStrengthMainMovement: "",
    weeklyStrengthIntro: "",
    weeklyStrengthRows: [],
  },
  online: {
    client: null,
    enabled: false,
    ready: false,
    loading: false,
    saving: false,
    pendingSave: false,
    pendingImmediateSave: false,
    saveWaiters: [],
    localWritesDuringLoad: 0,
    saveTimer: null,
    refreshTimer: null,
    status: "local",
    lastError: "",
    lastErrorDetail: "",
    lastSavedAt: "",
    remoteMode: "legacy",
    publicTvSynced: false,
    base: null,
  },
};


const FORM_AUTOCOMPLETE_PROFILES = Object.freeze({
  loginName: { autocomplete: "username", name: "hpbox_login_username" },
  loginPassword: { autocomplete: "current-password", name: "hpbox_login_password" },
  registerName: { autocomplete: "name", name: "hpbox_register_name" },
  registerLoginName: { autocomplete: "username", name: "hpbox_register_username" },
  registerPassword: { autocomplete: "new-password", name: "hpbox_register_password" },
  registerPasswordConfirm: { autocomplete: "new-password", name: "hpbox_register_password_confirm" },
  newUserName: { autocomplete: "name", name: "hpbox_new_user_name" },
  newUserLoginName: { autocomplete: "username", name: "hpbox_new_user_username" },
  newUserPassword: { autocomplete: "new-password", name: "hpbox_new_user_password" },
  newUserEmail: { autocomplete: "email", name: "hpbox_new_user_email" },
  newUserPhone: { autocomplete: "tel", name: "hpbox_new_user_phone" },
  workoutAccessCodeInput: { autocomplete: "one-time-code", name: "hpbox_workout_access_code" },
});

function initFormAutocompleteGuard() {
  applyFormAutocompletePolicy(document);
  if (typeof MutationObserver === "undefined" || !document.body) return;
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node?.nodeType === 1) applyFormAutocompletePolicy(node);
      });
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

function applyFormAutocompletePolicy(root = document) {
  if (!root) return;
  const fields = [];
  if (root.matches?.("input, textarea, select")) fields.push(root);
  if (root.querySelectorAll) fields.push(...root.querySelectorAll("input, textarea, select"));
  fields.forEach(configureFormAutocompleteField);
}

function configureFormAutocompleteField(field) {
  if (!field || field.dataset?.hpboxAutocompleteReady === "1") return;
  const id = String(field.id || "");
  const profile = getFormAutocompleteProfile(id);
  const isCredentialField = Boolean(profile && ["username", "current-password", "new-password"].includes(profile.autocomplete));

  field.setAttribute("autocomplete", profile?.autocomplete || "off");
  field.setAttribute("name", profile?.name || buildSafeFormFieldName(field));

  if (isCredentialField) {
    field.removeAttribute("data-lpignore");
    field.removeAttribute("data-1p-ignore");
    field.removeAttribute("data-bwignore");
    field.removeAttribute("data-form-type");
  } else {
    field.setAttribute("data-lpignore", "true");
    field.setAttribute("data-1p-ignore", "true");
    field.setAttribute("data-bwignore", "true");
    field.setAttribute("data-form-type", "other");
  }

  if (isMovementSearchField(id, field)) {
    if (String(field.type || "text").toLowerCase() === "text") field.type = "search";
    field.setAttribute("role", "combobox");
    field.setAttribute("aria-autocomplete", "list");
    field.setAttribute("autocapitalize", "words");
    field.setAttribute("spellcheck", "false");
  }

  field.dataset.hpboxAutocompleteReady = "1";
}

function getFormAutocompleteProfile(id) {
  if (FORM_AUTOCOMPLETE_PROFILES[id]) return FORM_AUTOCOMPLETE_PROFILES[id];
  if (/^personName-/.test(id)) return { autocomplete: "name", name: `hpbox_${safeFormNamePart(id)}` };
  if (/^personLogin-/.test(id)) return { autocomplete: "username", name: `hpbox_${safeFormNamePart(id)}` };
  if (/^personPassword-/.test(id)) return { autocomplete: "new-password", name: `hpbox_${safeFormNamePart(id)}` };
  if (/^personEmail-/.test(id)) return { autocomplete: "email", name: `hpbox_${safeFormNamePart(id)}` };
  if (/^personPhone-/.test(id)) return { autocomplete: "tel", name: `hpbox_${safeFormNamePart(id)}` };
  return null;
}

function isMovementSearchField(id, field) {
  if (!id || String(field?.type || "").toLowerCase() === "hidden") return false;
  return id === "strengthMovementInput" || /^adminStrengthMovement-/.test(id);
}

function buildSafeFormFieldName(field) {
  const id = String(field?.id || "field");
  return `hpbox_data_${safeFormNamePart(id)}`;
}

function safeFormNamePart(value) {
  return String(value || "field")
    .replace(/[^A-Za-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase() || "field";
}

function getVisualAssetPath(key) {
  const configuredAssets = APP_CONFIG.visualAssets || {};
  const fallback = DEFAULT_VISUAL_ASSETS[key];
  const candidate = String(configuredAssets[key] || fallback || "").trim();
  return /^assets\/[A-Za-z0-9._/-]+\.png(?:\?v=[A-Za-z0-9._-]+)?$/i.test(candidate)
    ? candidate
    : fallback;
}

function getWarmupFilter() {
  const configuredAssets = APP_CONFIG.visualAssets || {};
  const filter = String(configuredAssets.warmupFilter || DEFAULT_WARMUP_FILTER).trim();
  return filter === "none" || filter === "hue-rotate(88deg) saturate(1.12)"
    ? filter
    : DEFAULT_WARMUP_FILTER;
}

function applyVisualAssetConfig() {
  if (typeof document === "undefined" || !document.documentElement || !document.documentElement.style) return;
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty("--hpbox-training-background-image", `url("${getVisualAssetPath("background")}")`);
  rootStyle.setProperty("--hpbox-warmup-header-image", `url("${getVisualAssetPath("warmupHeader")}")`);
  rootStyle.setProperty("--hpbox-strength-header-image", `url("${getVisualAssetPath("strengthHeader")}")`);
  rootStyle.setProperty("--hpbox-wod-header-image", `url("${getVisualAssetPath("wodHeader")}")`);
  rootStyle.setProperty("--hpbox-warmup-filter", getWarmupFilter());
}

function injectAdminDesktopLayoutStyles() {
  // Estilos movidos para admin-desktop.css para reduzir o peso do app.js.
  return;
}


document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.dataset.appBuild = APP_BUILD;
  applyVisualAssetConfig();
  initFormAutocompleteGuard();
  document.title = APP_NAME;
  app.els = {
    workspace: document.getElementById("workspace"),
    sidePanel: document.getElementById("sidePanel"),
    statusStrip: document.getElementById("statusStrip"),
    dateLine: document.getElementById("dateLine"),
    roleSelect: document.getElementById("roleSelect"),
    rolePickerWrap: document.getElementById("rolePickerWrap"),
    athleteSelect: document.getElementById("athleteSelect"),
    athletePickerWrap: document.getElementById("athletePickerWrap"),
    staffSelect: document.getElementById("staffSelect"),
    staffPickerWrap: document.getElementById("staffPickerWrap"),
    sessionUserBox: document.getElementById("sessionUserBox"),
    sessionRoleLine: document.getElementById("sessionRoleLine"),
    sessionUserName: document.getElementById("sessionUserName"),
    layout: document.querySelector(".layout"),
    bottomNav: document.querySelector(".bottom-nav"),
    navButtons: [...document.querySelectorAll(".nav-button")],
  };

  app.state = loadState();
  const entryNavigationReset = resetEntryNavigationToToday();
  const restoredInteractionNotice = markInteractionNotificationsAsRead(getSessionUser());
  if (restoredInteractionNotice || entryNavigationReset) persistLocalState();
  bindEvents();
  initOnlineSync();
  render();
  if (restoredInteractionNotice) toast(restoredInteractionNotice, 6200);
});

function bindEvents() {
  document.addEventListener("toggle", (event) => {
    const cell = event.target;
    if (!cell.matches?.("details[data-weekly-cell]") || !cell.isConnected) return;
    app.ui.collapsedWeeklyCells ||= new Set();
    if (cell.open) {
      app.ui.collapsedWeeklyCells.delete(cell.dataset.weeklyCell);
      resizeWeeklyTextareas(cell);
    }
    else app.ui.collapsedWeeklyCells.add(cell.dataset.weeklyCell);
  }, true);
  app.els.roleSelect.addEventListener("change", (event) => {
    if (!persistAdminProgrammingDraft()) return;
    app.state.currentRole = event.target.value;
    saveState();
    render();
  });

  app.els.athleteSelect.addEventListener("change", (event) => {
    if (!persistAdminProgrammingDraft()) return;
    app.state.currentUserId = event.target.value;
    saveState();
    render();
  });

  app.els.staffSelect.addEventListener("change", (event) => {
    if (!persistAdminProgrammingDraft()) return;
    app.state.currentStaffId = event.target.value;
    saveState();
    render();
  });

  app.els.navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (!persistAdminProgrammingDraft()) return;
      if (button.dataset.view !== "admin") clearAdminProgrammingDraftDirty();
      app.state.activeView = button.dataset.view;
      saveState();
      render();
    });
  });

  window.addEventListener?.("focus", () => {
    refreshRemoteStateNow();
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshRemoteStateNow();
  });

  document.addEventListener("dragstart", (event) => {
    const blockTarget = event.target.closest?.("[data-weekly-block-group]");
    if (blockTarget) {
      startWeeklyCrossBlockDrag(event, blockTarget);
      return;
    }
    const target = event.target.closest?.("[data-weekly-day-date]");
    if (target) startWeeklyDayDrag(event, target);
  });

  document.addEventListener("dragover", (event) => {
    const blockTarget = event.target.closest?.("[data-weekly-block-group]");
    if (blockTarget) {
      handleWeeklyCrossBlockDragOver(event, blockTarget);
      return;
    }
    const target = event.target.closest?.("[data-weekly-day-date]");
    if (target) handleWeeklyDayDragOver(event, target);
  });

  document.addEventListener("dragleave", (event) => {
    const blockTarget = event.target.closest?.("[data-weekly-block-group]");
    if (blockTarget) blockTarget.classList.remove("is-drop-target");
    const target = event.target.closest?.("[data-weekly-day-date]");
    if (target) target.classList.remove("is-drop-target");
  });

  document.addEventListener("drop", (event) => {
    const blockTarget = event.target.closest?.("[data-weekly-block-group]");
    if (blockTarget) {
      dropWeeklyCrossBlockGroup(event, blockTarget);
      return;
    }
    const target = event.target.closest?.("[data-weekly-day-date]");
    if (target) dropWeeklyDay(event, target);
  });

  document.addEventListener("dragend", () => {
    clearWeeklyDayDragState();
  });

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) return;

    const action = target.dataset.action;
    if (!persistAdminProgrammingDraft()) return;
    if (action === "select-date") selectDate(target.dataset.date);
    if (action === "select-week") selectWeek(target.dataset.weekStart);
    if (action === "set-weekly-confirm-mode") setWeeklyConfirmMode(target.dataset.mode);
    if (action === "select-leaderboard-scope") selectLeaderboardScope(target.dataset.scope);
    if (action === "add-week") addWeek(Number(target.dataset.offset || 1));
    if (action === "delete-week") deleteWeek(target.dataset.weekStart);
    if (action === "shift-two-weeks-earlier") shiftTwoWeeksEarlier(target.dataset.weekStart);
    if (action === "toggle-result-form") toggleResultForm(target.dataset.workoutId, target.dataset.mode);
    if (action === "set-today-training-view") setTodayTrainingView(target.dataset.trainingView);
    if (action === "save-result") saveResult();
    if (action === "save-workout") saveWorkout();
    if (action === "save-hyrox-workout") saveHyroxWorkout();
    if (action === "toggle-programming-section") toggleProgrammingSection(target.dataset.section);
    if (action === "toggle-programming-block") toggleProgrammingBlock(target.dataset.blockKey);
    if (action === "set-programming-blocks") setProgrammingBlocksCollapsed(target.dataset.blockGroup, target.dataset.collapsed === "true");
    if (action === "add-hyrox-block") addHyroxBlock();
    if (action === "remove-hyrox-block") removeHyroxBlock(target.dataset.blockId);
    if (action === "open-complex-builder") openComplexBuilder();
    if (action === "close-complex-builder") closeComplexBuilder();
    if (action === "add-complex-builder-row") addComplexBuilderRow();
    if (action === "remove-complex-builder-row") removeComplexBuilderRow(Number(target.dataset.index || 0));
    if (action === "apply-complex-builder") applyComplexBuilder();
    if (action === "open-weekly-strength-editor") openWeeklyStrengthEditor(target.dataset.date);
    if (action === "open-weekly-wod-editor") openWeeklyWodEditor(target.dataset.date);
    if (action === "close-weekly-planner-modal") closeWeeklyPlannerModal();
    if (action === "add-weekly-strength-row") addWeeklyStrengthRow();
    if (action === "add-weekly-strength-movement") addWeeklyStrengthRow(true);
    if (action === "add-weekly-strength-part") addWeeklyStrengthPart();
    if (action === "add-weekly-strength-part-set") addWeeklyStrengthPartSet(Number(target.dataset.index));
    if (action === "add-weekly-part-movement") addWeeklyStrengthPartSet(Number(target.dataset.index), true);
    if (action === "remove-weekly-strength-part-set") removeWeeklyStrengthPartSet(Number(target.dataset.index), Number(target.dataset.setIndex));
    if (action === "toggle-weekly-strength-multi") toggleWeeklyStrengthMulti();
    if (action === "remove-weekly-strength-part") removeWeeklyStrengthPart(Number(target.dataset.index));
    if (action === "remove-weekly-strength-row") removeWeeklyStrengthRow(Number(target.dataset.index || 0));
    if (action === "apply-weekly-strength-editor") applyWeeklyStrengthEditor(target.dataset.date);
    if (action === "apply-weekly-wod-editor") applyWeeklyWodEditor(target.dataset.date);
    if (action === "add-weekly-wod-benchmark") addWeeklyWodBenchmark(target.dataset.date);
    if (action === "add-strength-movement") addStrengthMovement();
    if (action === "add-weekly-strength-catalog-movement") addWeeklyStrengthCatalogMovement();
    if (action === "add-wod-benchmark") addWodBenchmark();
    if (action === "end-class") toggleClass(target.dataset.classId, true);
    if (action === "undo-class") toggleClass(target.dataset.classId, false);
    if (action === "toggle-class-type") toggleClassType(target.dataset.classId);
    if (action === "toggle-class-time-editor") toggleClassTimeEditor(target.dataset.classId);
    if (action === "save-class-time") saveClassTime(target.dataset.classId);
    if (action === "unlock-now") setWorkoutUnlock(true, target.dataset.workoutId);
    if (action === "lock-again") setWorkoutUnlock(false, target.dataset.workoutId);
    if (action === "unlock-with-code") unlockWorkoutWithCode(target.dataset.date);
    if (action === "generate-master-pin") generateMasterPin(target.dataset.workoutId);
    if (action === "retry-online-sync") retryOnlineSync();
    if (action === "login") login();
    if (action === "register-athlete") registerAthlete();
    if (action === "logout") logout();
    if (action === "change-password") changeOwnPassword();
    if (action === "book-class") bookClass(target.dataset.classId);
    if (action === "cancel-class") cancelClass(target.dataset.classId);
    if (action === "reset-demo") resetDemo();
    if (action === "toggle-feed-boost") toggleFeedBoost(target.dataset.feedId);
    if (action === "view-feed-workout") viewFeedWorkout(target.dataset.feedId);
    if (action === "toggle-result-boost") toggleResultBoost(target.dataset.resultId, target.dataset.mode);
    if (action === "toggle-result-comments") toggleResultComments(target.dataset.resultId, target.dataset.mode);
    if (action === "add-result-comment") addResultComment(target.dataset.resultId, target.dataset.inputId, target.dataset.mode);
    if (action === "admin-save-strength-result") adminSaveStrengthResult(target.dataset.userId);
    if (action === "admin-save-metcon-result") adminSaveMetconResult(target.dataset.userId);
    if (action === "edit-admin-registered-result") editAdminRegisteredResult(target.dataset.userId);
    if (action === "set-attendance") setAttendance(target.dataset.classId, target.dataset.userId, target.dataset.status);
    if (action === "toggle-attendance") toggleAttendance(target.dataset.classId, target.dataset.userId);
    if (action === "add-athlete") addUser();
    if (action === "add-user") addUser();
    if (action === "toggle-person-editor") togglePersonEditor(target.dataset.userId);
    if (action === "save-person") savePerson(target.dataset.userId);
    if (action === "delete-person") deletePerson(target.dataset.userId);
    if (action === "select-admin-tab") selectAdminTab(target.dataset.tab);
    if (action === "set-weekly-overview") {
      if (!canAdmin() || !persistAdminProgrammingDraft()) return;
      app.ui.weeklyOverview = target.dataset.overview === "true";
      render();
    }
    if (action === "open-weekly-day") {
      if (!canAdmin() || !getWorkout(target.dataset.date) || !persistAdminProgrammingDraft()) return;
      app.state.selectedDate = target.dataset.date;
      app.state.activeAdminTab = "programming";
      saveState();
      render();
    }
    if (action === "add-class") addClass();
    if (action === "delete-class") deleteClass(target.dataset.classId);
    if (action === "add-athlete-to-class") addAthleteToClass(target.dataset.classId, target.dataset.selectId);
    if (action === "toggle-class-roster") toggleClassRoster(target.dataset.classId);
    if (action === "toggle-pr-history") togglePrHistory(target.dataset.key);
  });

  document.addEventListener("change", (event) => {
    if (event.target.matches?.("select[data-movement-field]")) {
      applyStrengthMovementChoice(event.target);
      return;
    }
    if (event.target.matches?.("[data-weekly-quick-field='1']")) {
      saveWeeklyQuickField(event.target);
    }
    if (event.target.matches?.("[data-weekly-hyrox-field='1']")) {
      saveWeeklyHyroxQuickField(event.target);
    }
    if (event.target.id === "adminResultAthleteSelect") {
      selectAdminResultAthlete(event.target.value);
    }
    if (event.target.id === "weeklyWodKind") {
      toggleWeeklyBenchmarkFields(event.target.value);
    }
    if (event.target.id === "weeklyBenchmarkSelect") {
      applyWeeklyBenchmarkTemplateToForm(event.target.value);
    }
    if (event.target.id === "weeklyStrengthScoreType") {
      toggleWeeklyStrengthRepsMode(event.target.value);
    }
    if (event.target.id === "weeklyStrengthMovement") {
      syncWeeklyStrengthRowsFromMainMovement(event.target.value);
    }
    if (event.target.id === "workoutWodKind") {
      toggleBenchmarkProgrammingFields(event.target.value);
    }
    if (event.target.id === "workoutBenchmarkSelect") {
      applyBenchmarkTemplateToForm(event.target.value);
    }
    if (event.target.closest(".metcon-dnf-field")) {
      event.target.closest(".time-score-field")?.classList.toggle("is-dnf", event.target.checked);
    }
    markAdminProgrammingDraftDirty(event);
  });

  document.addEventListener("input", (event) => {
    if (event.target.matches?.(".weekly-collapsible-cell textarea")) resizeWeeklyTextareas(event.target.parentElement);
    if (event.target.id === "weeklyStrengthMovement") {
      syncWeeklyStrengthRowsFromMainMovement(event.target.value);
    }
    markAdminProgrammingDraftDirty(event);
  });
}

function markAdminProgrammingDraftDirty(event) {
  if (!isAdminProgrammingField(event?.target)) return;
  if (!app.state || app.state.activeView !== "admin") return;
  if ((app.state.activeAdminTab || "programming") !== "programming") return;
  app.ui.adminDraftDirty = true;
  app.ui.adminDraftDate = app.state.selectedDate || "";
}

function clearAdminProgrammingDraftDirty() {
  app.ui.adminDraftDirty = false;
  app.ui.adminDraftDate = "";
}

function persistAdminProgrammingDraft() {
  if (!hasUnsavedAdminProgrammingDraft()) return true;
  const workout = getWorkout(app.ui.adminDraftDate || app.state.selectedDate);
  if (!workout) {
    clearAdminProgrammingDraftDirty();
    return true;
  }
  syncWorkoutDraftFromAdminFields(workout);
  syncHyroxDraftFromAdminFields();
  if (!saveState()) return false;
  clearAdminProgrammingDraftDirty();
  return true;
}

function isAdminProgrammingField(target) {
  const id = String(target?.id || "");
  return Boolean(
    id &&
      (ADMIN_PROGRAMMING_FIELD_IDS.has(id) ||
        id === "complexBuilderIntro" ||
        /^maxRepBuilder(Intro|Movement|Attempts|Rest|Standard)$/.test(id) ||
        id === "hyroxTitle" ||
        /^hyroxBlock(Type|Title|Duration|Content|CoachNotes)-/.test(id) ||
        /^builder(Reps|Movement|Percent|Work)-\d+$/.test(id))
  );
}

function isEditableFieldFocused() {
  if (typeof document === "undefined") return false;
  const active = document.activeElement;
  if (!active || active.disabled || active.readOnly) return false;
  return ["INPUT", "TEXTAREA", "SELECT"].includes(String(active.tagName || "").toUpperCase());
}

function hasUnsavedAdminProgrammingDraft() {
  if (!app.ui.adminDraftDirty || !app.state) return false;
  if (!canManage()) return false;
  if (app.state.activeView !== "admin") return false;
  if ((app.state.activeAdminTab || "programming") !== "programming") return false;
  return !app.ui.adminDraftDate || app.ui.adminDraftDate === app.state.selectedDate;
}

function shouldDeferRemoteRefreshForEditing() {
  return hasUnsavedAdminProgrammingDraft() || isEditableFieldFocused();
}

function loadState() {
  let saved = null;
  let savedKey = STORAGE_KEY;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        saved = localStorage.getItem(legacyKey);
        if (saved) {
          savedKey = legacyKey;
          break;
        }
      }
    }
  } catch {
    return createStartupState();
  }
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      const migrated = migrateState(parsed, { resetAthleteToToday: true });
      if (migrated) {
        if (Array.isArray(parsed.localSyncChanges) && window.HPBOX_STATE_SYNC) {
          try {
            const undo = parsed.localSyncChanges.map((edit) => ({ ...edit, before: edit.after, after: edit.before }));
            app.online.base = window.HPBOX_STATE_SYNC.applyChanges(sharedSnapshot(parsed), undo, true).payload;
          } catch {
            // Recover the cached application data even if its change journal is damaged.
            app.online.base = null;
          }
          delete migrated.localSyncChanges;
        }
        return migrated;
      }
    } catch {
      try {
        localStorage.removeItem(savedKey);
      } catch {
        // Storage may be blocked by the browser.
      }
    }
  }
  return createStartupState();
}

function createStartupState() {
  if (!shouldUseOnlineSync()) return createSeedState();
  // A new online device must not contribute demo results to an existing box.
  return { version: CURRENT_VERSION, users: [], workouts: [], waitingForRemoteState: true };
}

function shouldUseOnlineSync() {
  return APP_CONFIG.dataMode === "supabase" && Boolean(APP_CONFIG.supabaseUrl && APP_CONFIG.supabaseAnonKey);
}

function initOnlineSync() {
  if (!shouldUseOnlineSync()) return;
  app.online.enabled = true;
  app.online.status = "connecting";
  app.online.lastErrorDetail = "";

  if (typeof window === "undefined" || !window.supabase?.createClient) {
    app.online.status = "local-fallback";
    app.online.lastError = "supabase-client-missing";
    refreshOnlineUi();
    return;
  }

  try {
    app.online.client = window.supabase.createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseAnonKey);
    loadRemoteState();
  } catch {
    app.online.status = "local-fallback";
    app.online.lastError = "supabase-client-failed";
    app.online.lastErrorDetail = "Supabase client could not be created.";
    refreshOnlineUi();
  }
}

function retryOnlineSync() {
  if (!shouldUseOnlineSync() || app.online.loading || app.online.saving) return;
  app.online.enabled = true;
  app.online.ready = false;
  app.online.lastError = "";
  app.online.lastErrorDetail = "";
  app.online.status = "connecting";

  if (typeof window === "undefined" || !window.supabase?.createClient) {
    app.online.client = null;
    app.online.status = "local-fallback";
    app.online.lastError = "supabase-client-missing";
    refreshOnlineUi();
    return;
  }

  try {
    app.online.client = app.online.client || window.supabase.createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseAnonKey);
    refreshOnlineUi();
    loadRemoteState();
  } catch {
    app.online.client = null;
    app.online.status = "local-fallback";
    app.online.lastError = "supabase-client-failed";
    app.online.lastErrorDetail = "Supabase client could not be created.";
    refreshOnlineUi();
  }
}

async function loadRemoteState(options = {}) {
  if (!app.online.client || app.online.loading || app.online.saving) return;
  const background = Boolean(options.background);
  if (background && shouldDeferRemoteRefreshForEditing()) {
    scheduleOnlineRefresh();
    return;
  }
  app.online.loading = true;
  app.online.localWritesDuringLoad = 0;
  let shouldSaveMergedState = false;
  let interactionNotice = "";
  if (!background) {
    app.online.status = "loading";
    renderOnlineStatus();
  }

  try {
    const loadedRemote = await fetchRemotePayload();

    if (background && shouldDeferRemoteRefreshForEditing()) {
      scheduleOnlineRefresh();
      return;
    }

    if (loadedRemote.payload) {
      app.online.remoteMode = loadedRemote.mode || app.online.remoteMode || "legacy";
      const onlineBase = structuredRemoteCopy(loadedRemote.payload);
      const merged = app.online.base
        ? stateWithSharedPayload(rebaseLocalChanges(onlineBase, window.HPBOX_STATE_SYNC.changesSince(app.online.base, sharedSnapshot(app.state))))
        : mergeRemoteState(loadedRemote.payload);
      if (!merged) throw new Error("remote-state-invalid");
      app.state = merged;
      app.online.base = onlineBase;
      interactionNotice = markInteractionNotificationsAsRead(getSessionUser());
      persistLocalState();
      shouldSaveMergedState = window.HPBOX_STATE_SYNC.changesSince(onlineBase, sharedSnapshot(app.state)).length > 0;
      const revisionChanged = loadedRemote.updatedAt !== app.online.lastSavedAt;
      app.online.lastSavedAt = loadedRemote.updatedAt || "";
      if (loadedRemote.needsSave) await loadedRemote.repair();
      if (revisionChanged || loadedRemote.needsSave || !app.online.publicTvSynced) {
        app.online.publicTvSynced = await uploadPublicTvState(
          loadedRemote.payload,
          loadedRemote.updatedAt || new Date().toISOString()
        );
      }
    } else {
      const initialState = app.state.waitingForRemoteState ? createSeedState() : app.state;
      if (!(await uploadRemoteState(loadedRemote.mode, initialState))) return;
      app.state = initialState;
      persistLocalState();
    }

    app.online.ready = true;
    app.online.status = "online";
    app.online.lastError = "";
    app.online.lastErrorDetail = "";
    scheduleOnlineRefresh();
    if (!background || !shouldDeferRemoteRefreshForEditing()) render();
    if (interactionNotice) toast(interactionNotice, 6200);
  } catch (error) {
    app.online.ready = false;
    app.online.status = "local-fallback";
    app.online.lastError = error?.message === "remote-load-timeout" ? "remote-load-timeout" : "remote-load-failed";
    app.online.lastErrorDetail = describeOnlineError(error);
    refreshOnlineUi();
    scheduleOnlineRefresh();
  } finally {
    app.online.loading = false;
    if (!app.online.ready) app.online.saveWaiters.splice(0).forEach((resolve) => resolve(false));
    if (app.online.ready && (shouldSaveMergedState || app.online.pendingSave)) {
      const shouldFlushImmediately = app.online.pendingImmediateSave;
      app.online.pendingSave = false;
      app.online.pendingImmediateSave = false;
      if (shouldFlushImmediately) flushRemoteStateSave();
      else queueRemoteStateSave();
    }
  }
}

function createRemotePayload(state) {
  return {
    version: state.version,
    users: (state.users || []).map(sanitizeUserForRemotePayload),
    movements: normalizeMovementCatalog(state.movements || [], state.workouts || [], state.prs || [], state.results || []),
    benchmarks: normalizeBenchmarkCatalog(state.benchmarks || [], state.workouts || []),
    workouts: (state.workouts || []).map(sanitizeWorkoutForRemotePayload),
    hyroxWorkouts: state.hyroxWorkouts || [],
    classes: state.classes || [],
    deletedUsers: normalizeDeletedUsers(state.deletedUsers || []),
    deletedClasses: normalizeDeletedClasses(state.deletedClasses || []),
    deletedWeeks: normalizeDeletedWeeks(state.deletedWeeks || []),
    deletedFeed: normalizeDeletedFeed(state.deletedFeed || []),
    results: (state.results || []).map((result) => {
      const { reactions, ...rest } = result;
      return {
        ...rest,
        reactionsByMode: normalizeResultReactionModes(result),
      };
    }),
    resultEvents: normalizeResultEvents(state.resultEvents || []),
    prs: state.prs || [],
    feed: dedupeFeedRecords(state.feed || []).map((item) => ({
      ...item,
      reactions: normalizeReactions(item.reactions),
    })),
    notifications: normalizeNotifications(state.notifications || []),
    workoutUnlocks: state.workoutUnlocks || [],
    masterPins: state.masterPins || [],
  };
}


function getRemoteStateAdapterOptions(updatedAt = new Date().toISOString()) {
  return {
    onlineStateTable: ONLINE_STATE_TABLE,
    onlineStateId: ONLINE_STATE_ID,
    onlineStateSectionsTable: ONLINE_STATE_SECTIONS_TABLE,
    remoteStateMode: REMOTE_STATE_MODE,
    timeoutMs: ONLINE_REQUEST_TIMEOUT_MS,
    currentVersion: CURRENT_VERSION,
    updatedAt,
  };
}

async function fetchRemotePayload() {
  if (!window.HPBOX_STATE_SYNC?.fetchRemotePayload) throw new Error("remote-state-adapter-missing");
  return window.HPBOX_STATE_SYNC.fetchRemotePayload(app.online.client, getRemoteStateAdapterOptions());
}

async function saveRemotePayload(payload, updatedAt, initializeMode, expected, mode) {
  if (!window.HPBOX_STATE_SYNC?.saveRemotePayload) throw new Error("remote-state-adapter-missing");
  return window.HPBOX_STATE_SYNC.saveRemotePayload(app.online.client, payload, { ...getRemoteStateAdapterOptions(updatedAt), initializeMode, expected, mode });
}

function structuredRemoteCopy(value) {
  return JSON.parse(JSON.stringify(value));
}

function sharedSnapshot(state) {
  return structuredRemoteCopy(createRemotePayload(state));
}

function stateWithSharedPayload(payload) {
  return migrateState({ ...app.state, ...structuredRemoteCopy(payload), waitingForRemoteState: false });
}

function rebaseLocalChanges(remote, edits) {
  const sync = window.HPBOX_STATE_SYNC;
  const merged = sync.applyChanges(remote, edits, false);
  if (!merged.conflicts.length) return merged.payload;
  const fields = merged.conflicts.slice(0, 4).join("\n");
  const useLocal = window.confirm(`Dois dispositivos alteraram os mesmos dados:\n${fields}\n\nOK aplica a tua alteração nesses campos. Cancelar mantém a versão online. As restantes alterações são combinadas.`);
  return useLocal ? sync.applyChanges(remote, edits, true).payload : merged.payload;
}


function sanitizeWorkoutForRemotePayload(workout = {}) {
  const blocks = normalizeWorkoutBlocks(workout || {});
  return {
    ...workout,
    id: String(workout?.id || workout?.date || ""),
    date: String(workout?.date || ""),
    title: String(workout?.title || ""),
    movement: String(workout?.movement || ""),
    movementId: String(workout?.movementId || ""),
    scoreType: String(workout?.scoreType || "time"),
    strengthScoreType: String(workout?.strengthScoreType || "load"),
    prType: String(workout?.prType || "load"),
    teamMode: String(workout?.teamMode || "solo"),
    wodKind: normalizeWodKind(workout?.wodKind || (workout?.benchmarkId ? "benchmark" : "normal")),
    benchmarkId: String(workout?.benchmarkId || ""),
    benchmarkName: String(workout?.benchmarkName || ""),
    unlockTime: String(workout?.unlockTime || ""),
    createdAt: String(workout?.createdAt || ""),
    updatedAt: String(workout?.updatedAt || ""),
    blocks: {
      warmup: String(blocks.warmup || ""),
      warmupNotes: String(blocks.warmupNotes || ""),
      strength: String(blocks.strength || ""),
      strengthPublicNotes: String(blocks.strengthPublicNotes || ""),
      strengthNotes: String(blocks.strengthNotes || ""),
      metcon: String(blocks.metcon || ""),
      notes: String(blocks.notes || ""),
    },
  };
}

function sanitizeWorkoutForTv(workout = {}) {
  const blocks = normalizeWorkoutBlocks(workout || {});
  return {
    id: String(workout?.id || workout?.date || ""),
    date: String(workout?.date || ""),
    title: String(workout?.title || ""),
    movement: String(workout?.movement || ""),
    movementId: String(workout?.movementId || ""),
    scoreType: String(workout?.scoreType || "time"),
    strengthScoreType: String(workout?.strengthScoreType || "load"),
    prType: String(workout?.prType || "load"),
    teamMode: String(workout?.teamMode || "solo"),
    unlockTime: String(workout?.unlockTime || ""),
    createdAt: String(workout?.createdAt || ""),
    updatedAt: String(workout?.updatedAt || ""),
    blocks: {
      warmup: String(blocks.warmup || ""),
      strength: String(blocks.strength || ""),
      strengthPublicNotes: String(blocks.strengthPublicNotes || ""),
      metcon: String(blocks.metcon || ""),
    },
  };
}

function sanitizeResultForTv(result = {}) {
  const teamUserIds = Array.isArray(result?.teamUserIds)
    ? result.teamUserIds.map(String)
    : Array.isArray(result?.team)
      ? result.team.map(String)
      : [];
  return {
    id: String(result?.id || ""),
    workoutId: String(result?.workoutId || ""),
    workoutDate: String(result?.workoutDate || getWorkoutDateFromId(result?.workoutId) || result?.date || ""),
    userId: String(result?.userId || result?.athleteId || ""),
    athleteId: String(result?.athleteId || result?.userId || ""),
    mode: String(result?.mode || "metcon"),
    date: String(result?.date || ""),
    value: result?.value ?? "",
    score: result?.score ?? "",
    rawValue: result?.rawValue ?? "",
    metconScore: result?.metconScore ?? result?.wodScore ?? "",
    metconLevel: String(result?.metconLevel || result?.level || (result?.rx ? "RX" : "")),
    teamMode: String(result?.teamMode || "individual"),
    teamUserIds,
    rx: Boolean(result?.rx),
    team: teamUserIds,
    teamNames: Array.isArray(result?.teamNames) ? result.teamNames.map(String) : [],
    benchmarkId: String(result?.benchmarkId || ""),
    benchmarkName: String(result?.benchmarkName || ""),
    updatedAt: String(result?.updatedAt || result?.createdAt || ""),
    createdAt: String(result?.createdAt || ""),
  };
}

function sanitizeFeedItemForTv(item = {}) {
  return {
    id: String(item?.id || ""),
    userId: String(item?.userId || item?.athleteId || ""),
    athleteId: String(item?.athleteId || item?.userId || ""),
    workoutId: String(item?.workoutId || ""),
    type: String(item?.type || ""),
    text: String(item?.text || item?.message || ""),
    message: String(item?.message || item?.text || ""),
    createdAt: String(item?.createdAt || ""),
  };
}

function sanitizePrForTv(pr = {}) {
  return {
    id: String(pr?.id || ""),
    userId: String(pr?.userId || pr?.athleteId || ""),
    athleteId: String(pr?.athleteId || pr?.userId || ""),
    movement: String(pr?.movement || ""),
    type: String(pr?.type || pr?.prType || ""),
    value: pr?.value ?? "",
    unit: String(pr?.unit || ""),
    date: String(pr?.date || pr?.createdAt || ""),
    createdAt: String(pr?.createdAt || ""),
  };
}

function createTvPublicPayload(sourceState) {
  const state = sourceState && Array.isArray(sourceState.workouts) ? sourceState : createRemotePayload(sourceState || app.state || createSeedState());
  const publicUsers = (state.users || []).map((user) => ({
    id: String(user?.id || ""),
    name: String(user?.name || "Atleta").trim() || "Atleta",
    role: String(user?.role || "athlete"),
    gender: String(user?.gender || ""),
    active: user?.active !== false,
  }));
  const publicHyroxWorkouts = (state.hyroxWorkouts || [])
    .map((workout) => ({
      id: String(workout?.id || workout?.date || ""),
      date: String(workout?.date || ""),
      title: String(workout?.title || "HYROX Session"),
      blocks: normalizeHyroxBlocks(workout?.blocks || [])
        .filter((block) => !isPrivateHyroxBlockType(block.type) && String(block.content || "").trim())
        .map((block) => ({
          id: String(block.id || ""),
          type: normalizeHyroxBlockType(block.type),
          title: String(block.title || getHyroxBlockTypeLabel(block.type)),
          duration: String(block.duration || ""),
          content: String(block.content || ""),
        })),
    }))
    .filter((workout) => workout.date && workout.blocks.length);
  return {
    version: state.version || CURRENT_VERSION,
    users: publicUsers,
    workouts: (state.workouts || []).map(sanitizeWorkoutForTv),
    hyroxWorkouts: publicHyroxWorkouts,
    classes: (state.classes || []).map((classEntry) => ({
      id: String(classEntry?.id || ""),
      date: String(classEntry?.date || ""),
      time: String(classEntry?.time || ""),
      endTime: String(classEntry?.endTime || ""),
      duration: Number(classEntry?.duration || 60),
      classType: normalizeClassType(classEntry?.classType || classEntry?.type || classEntry?.kind),
      accessCode: String(classEntry?.accessCode || ""),
      ended: Boolean(classEntry?.ended),
    })),
    results: (state.results || []).map(sanitizeResultForTv),
    feed: (state.feed || []).map(sanitizeFeedItemForTv),
    prs: (state.prs || []).map(sanitizePrForTv),
  };
}

async function uploadPublicTvState(sourceState, updatedAt = new Date().toISOString()) {
  if (!app.online.client || !sourceState) return false;
  try {
    const table = () => app.online.client.from(ONLINE_PUBLIC_STATE_TABLE);
    const head = await withOnlineRequestTimeout(table().select("updated_at").eq("id", ONLINE_PUBLIC_STATE_ID).maybeSingle(), "tv-public-load-timeout");
    if (head.error) return false;
    if (Date.parse(head.data?.updated_at) > Date.parse(updatedAt)) return true;
    const row = { id: ONLINE_PUBLIC_STATE_ID, payload: createTvPublicPayload(sourceState), updated_at: updatedAt };
    let write;
    if (head.data) {
      write = table().update(row).eq("id", row.id);
      write = head.data.updated_at == null ? write.is("updated_at", null) : write.eq("updated_at", head.data.updated_at);
    } else {
      write = table().upsert(row, { onConflict: "id", ignoreDuplicates: true });
    }
    const result = await withOnlineRequestTimeout(write.select("id"), "tv-public-save-timeout");
    return !result.error && result.data?.length === 1;
  } catch {
    return false;
  }
}

function shouldUseSupabaseAuth() {
  return APP_CONFIG.authMode === "supabase";
}

function shouldStripPasswordsFromRemotePayload() {
  return shouldUseSupabaseAuth() || APP_CONFIG.stripPasswordsFromRemotePayload === true;
}

function sanitizeUserForRemotePayload(user = {}) {
  if (!shouldStripPasswordsFromRemotePayload()) return user;
  const { password, ...safeUser } = user;
  return safeUser;
}

function getRecordSyncTimestamp(record = {}) {
  return Math.max(...[record.updatedAt, record.modifiedAt, record.usedAt, record.endedAt, record.createdAt]
    .map((value) => Date.parse(value) || 0));
}

function pickNewestRecord(first = {}, second = {}) {
  const firstTime = getRecordSyncTimestamp(first);
  const secondTime = getRecordSyncTimestamp(second);
  if (firstTime && secondTime && secondTime > firstTime) return second;
  if (!firstTime && secondTime) return second;
  return first;
}

function mergeRecordsById(remoteRecords = [], localRecords = []) {
  const merged = new Map();
  [...(remoteRecords || []), ...(localRecords || [])].forEach((record) => {
    if (!record || typeof record !== "object") return;
    const key = String(record.id || "");
    if (!key) return;
    const existing = merged.get(key);
    merged.set(key, existing ? pickNewestRecord(existing, record) : record);
  });
  return [...merged.values()];
}

function mergeWorkoutRecordsById(remoteRecords = [], localRecords = []) {
  const merged = new Map();
  [...(remoteRecords || []), ...(localRecords || [])].forEach((record) => {
    if (!record || typeof record !== "object") return;
    const key = String(record.id || record.date || "");
    if (!key) return;
    const existing = merged.get(key);
    merged.set(key, existing ? mergeWorkoutRecordVersions(existing, record) : record);
  });
  return [...merged.values()];
}

function mergeWorkoutRecordVersions(first = {}, second = {}) {
  const newest = pickNewestRecord(first, second);
  const older = newest === first ? second : first;
  const newestBlocks = newest?.blocks && typeof newest.blocks === "object" ? newest.blocks : {};
  const olderBlocks = older?.blocks && typeof older.blocks === "object" ? older.blocks : {};
  return {
    ...older,
    ...newest,
    blocks: {
      ...olderBlocks,
      ...newestBlocks,
    },
  };
}

function mergeDeletedClassMarkers(remoteRecords = [], localRecords = []) {
  return mergeRecordsByKey(
    normalizeDeletedClasses(remoteRecords),
    normalizeDeletedClasses(localRecords),
    deletedClassSyncKey
  );
}

function mergeDeletedUserMarkers(remoteRecords = [], localRecords = []) {
  return mergeRecordsByKey(
    normalizeDeletedUsers(remoteRecords),
    normalizeDeletedUsers(localRecords),
    deletedUserSyncKey
  );
}

function mergeDeletedWeekMarkers(remoteRecords = [], localRecords = []) {
  const merged = new Map();
  [...normalizeDeletedWeeks(remoteRecords), ...normalizeDeletedWeeks(localRecords)].forEach((record) => {
    const key = deletedWeekSyncKey(record);
    if (!key) return;
    const existing = merged.get(key);
    merged.set(key, existing ? pickNewestRecord(existing, record) : record);
  });
  return [...merged.values()];
}

function mergeRecordsByKey(remoteRecords = [], localRecords = [], keyFn) {
  const merged = [];
  const seen = new Set();
  [...(remoteRecords || []), ...(localRecords || [])].forEach((record) => {
    const key = String(keyFn(record) || "");
    if (!key || seen.has(key)) return;
    seen.add(key);
    merged.push(record);
  });
  return merged;
}

function mergeUsersByLogin(remoteUsers = [], localUsers = []) {
  const mergedById = mergeRecordsById(remoteUsers, localUsers);
  const seenLogins = new Set();
  return mergedById.filter((user) => {
    const login = normalizeLoginName(user.loginName || user.id || user.name);
    if (!login || seenLogins.has(login)) return false;
    seenLogins.add(login);
    return true;
  });
}

function mergeNotifications(remoteRecords = [], localRecords = []) {
  const merged = new Map();
  [...normalizeNotifications(remoteRecords), ...normalizeNotifications(localRecords)].forEach((record) => {
    const existing = merged.get(record.id);
    if (!existing) {
      merged.set(record.id, record);
      return;
    }
    const readAt = latestNotificationReadAt(existing.readAt, record.readAt);
    merged.set(record.id, { ...existing, ...record, readAt });
  });
  return [...merged.values()];
}

function latestNotificationReadAt(...values) {
  return values
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .sort()
    .at(-1) || "";
}

function mergeRemoteState(remotePayload) {
  if (!remotePayload || !Array.isArray(remotePayload.users) || !Array.isArray(remotePayload.workouts)) return null;
  const localState = app.state || createSeedState();
  const localPayload = createRemotePayload(localState);
  const deletedUsers = mergeDeletedUserMarkers(remotePayload.deletedUsers, localPayload.deletedUsers);
  const deletedWeeks = mergeDeletedWeekMarkers(remotePayload.deletedWeeks, localPayload.deletedWeeks);
  const deletedFeed = mergeDeletedFeedMarkers(remotePayload.deletedFeed, localPayload.deletedFeed);
  return migrateState({
    ...localState,
    ...remotePayload,
    waitingForRemoteState: false,
    users: filterDeletedUsers(mergeUsersByLogin(remotePayload.users, localPayload.users), deletedUsers),
    movements: mergeRecordsById(remotePayload.movements, localPayload.movements),
    benchmarks: mergeRecordsById(remotePayload.benchmarks, localPayload.benchmarks),
    workouts: filterDeletedWeekRecords(mergeWorkoutRecordsById(remotePayload.workouts, localPayload.workouts), deletedWeeks),
    hyroxWorkouts: filterDeletedWeekRecords(mergeRecordsById(remotePayload.hyroxWorkouts, localPayload.hyroxWorkouts), deletedWeeks),
    classes: filterDeletedWeekRecords(mergeRecordsById(remotePayload.classes, localPayload.classes), deletedWeeks),
    deletedClasses: mergeDeletedClassMarkers(remotePayload.deletedClasses, localPayload.deletedClasses),
    deletedWeeks,
    deletedUsers,
    deletedFeed,
    results: mergeRecordsById(remotePayload.results, localPayload.results),
    resultEvents: mergeRecordsById(remotePayload.resultEvents, localPayload.resultEvents),
    prs: mergeRecordsById(remotePayload.prs, localPayload.prs),
    feed: dedupeFeedRecords(filterDeletedFeedRecords(mergeRecordsById(remotePayload.feed, localPayload.feed), deletedFeed)),
    notifications: mergeNotifications(remotePayload.notifications, localPayload.notifications),
    workoutUnlocks: mergeRecordsByKey(remotePayload.workoutUnlocks, localPayload.workoutUnlocks, workoutUnlockSyncKey),
    masterPins: mergeRecordsById(remotePayload.masterPins, localPayload.masterPins),
    activeView: localState.activeView || "today",
    todayTrainingView: normalizeTodayTrainingView(localState.todayTrainingView),
    selectedDate: localState.selectedDate || isoDate(new Date()),
    sessionUserId: localState.sessionUserId || "",
    currentRole: localState.currentRole || "athlete",
    currentUserId: localState.currentUserId || "",
    currentStaffId: localState.currentStaffId || "",
    expandedResultWorkoutId: localState.expandedResultWorkoutId || "",
    expandedResultMode: localState.expandedResultMode || "",
    expandedResultCommentsKey: localState.expandedResultCommentsKey || "",
    collapsedProgrammingSections: normalizeCollapsedProgrammingSections(localState.collapsedProgrammingSections),
    complexBuilderOpen: Boolean(localState.complexBuilderOpen),
    complexBuilderRows: normalizeBuilderRows(localState.complexBuilderRows),
  });
}

function deletedClassSyncKey(record = {}) {
  return syncKey([record.date, record.time]);
}

function deletedUserSyncKey(record = {}) {
  return String(record.userId || record.id || "").trim();
}

function deletedWeekSyncKey(record = {}) {
  return String(record.weekStart || record.date || "").trim();
}

function deletedFeedSyncKey(record = {}) {
  return String(record.key || record.id || record.feedId || feedSyncKey(record)).trim();
}

function feedSyncKey(record = {}) {
  return syncKey([record.type, record.userId, record.workoutId, record.text]);
}

function workoutUnlockSyncKey(record = {}) {
  const userId = getWorkoutUnlockUserId(record);
  const workoutDate = getWorkoutUnlockDate(record);
  return syncKey([userId, workoutDate || record.workoutId]);
}

function syncKey(parts) {
  return parts.map((part) => normalizeSyncPart(part)).join("|");
}

function normalizeSyncPart(value) {
  if (value === undefined || value === null) return "";
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function persistLocalState() {
  const cache = { ...app.state };
  if (app.online.base) cache.localSyncChanges = window.HPBOX_STATE_SYNC.changesSince(app.online.base, sharedSnapshot(cache));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  for (const legacyKey of LEGACY_STORAGE_KEYS) {
    try {
      localStorage.removeItem(legacyKey);
    } catch {
      // Storage cleanup is best-effort only.
    }
  }
}

function queueRemoteStateSave() {
  if (!app.online.enabled || !app.online.client) return;
  app.online.localWritesDuringLoad += app.online.loading ? 1 : 0;
  if (app.online.saveTimer) window.clearTimeout(app.online.saveTimer);
  app.online.saveTimer = window.setTimeout(() => {
    uploadRemoteState();
  }, ONLINE_SAVE_DEBOUNCE_MS);
}

function scheduleOnlineRefresh() {
  if (!app.online.enabled || !app.online.client || typeof window === "undefined") return;
  if (app.online.refreshTimer) window.clearTimeout(app.online.refreshTimer);
  app.online.refreshTimer = window.setTimeout(() => {
    app.online.refreshTimer = null;
    refreshRemoteStateNow();
  }, ONLINE_REFRESH_INTERVAL_MS);
}

function refreshRemoteStateNow() {
  if (!app.online.enabled || !app.online.client || app.online.loading || app.online.saving) return;
  if (shouldDeferRemoteRefreshForEditing()) {
    scheduleOnlineRefresh();
    return;
  }
  loadRemoteState({ background: true });
}

function flushRemoteStateSave() {
  if (!app.online.enabled || !app.online.client) return false;
  if (app.online.loading || app.online.saving) {
    app.online.pendingSave = true;
    app.online.pendingImmediateSave = true;
    return new Promise((resolve) => app.online.saveWaiters.push(resolve));
  }
  if (app.online.saveTimer) {
    window.clearTimeout(app.online.saveTimer);
    app.online.saveTimer = null;
  }
  const waiters = app.online.saveWaiters.splice(0);
  return uploadRemoteState().then((saved) => {
    waiters.forEach((resolve) => resolve(saved));
    return saved;
  });
}

async function uploadRemoteState(initializeMode = "", state = app.state) {
  if (!app.online.client || !app.state) return false;
  if (!initializeMode && (app.online.loading || !app.online.ready)) {
    app.online.pendingSave = true;
    return false;
  }
  if (app.online.saving) {
    app.online.pendingSave = true;
    return false;
  }

  app.online.saving = true;
  app.online.status = initializeMode ? "initial-upload" : "saving";
  renderOnlineStatus();

  try {
    const sent = sharedSnapshot(state);
    const confirmed = await commitSharedSnapshot(sent, initializeMode);
    if (!initializeMode) {
      // Capture edits made while the network request was in flight before replacing the UI state.
      const later = window.HPBOX_STATE_SYNC.changesSince(sent, sharedSnapshot(app.state));
      app.state = stateWithSharedPayload(rebaseLocalChanges(confirmed.payload, later));
      if (later.length) app.online.pendingSave = true;
    }
    app.online.base = confirmed.payload;
    app.online.remoteMode = confirmed.mode;
    if (!initializeMode) {
      try { persistLocalState(); } catch { toast("Dados guardados online. O armazenamento local está indisponível."); }
    }
    if (confirmed.written || !app.online.publicTvSynced) {
      app.online.publicTvSynced = await uploadPublicTvState(confirmed.payload, confirmed.updatedAt);
    }
    app.online.ready = true;
    app.online.status = "online";
    app.online.lastError = "";
    app.online.lastErrorDetail = "";
    app.online.lastSavedAt = confirmed.updatedAt;
    scheduleOnlineRefresh();
    refreshOnlineUi();
    return true;
  } catch (error) {
    app.online.ready = false;
    app.online.status = "local-fallback";
    app.online.lastError = error?.message === "remote-save-timeout" ? "remote-save-timeout" : "remote-save-failed";
    app.online.lastErrorDetail = describeOnlineError(error);
    if (error?.message === "remote-migration-required") toast("A gravação aguarda a instalação de atomic_state_save.sql no Supabase.");
    refreshOnlineUi();
    scheduleOnlineRefresh();
    return false;
  } finally {
    app.online.saving = false;
    if (!app.online.ready) app.online.saveWaiters.splice(0).forEach((resolve) => resolve(false));
    if (app.online.ready && app.online.pendingSave) {
      const shouldFlushImmediately = app.online.pendingImmediateSave;
      app.online.pendingSave = false;
      app.online.pendingImmediateSave = false;
      if (shouldFlushImmediately) flushRemoteStateSave();
      else queueRemoteStateSave();
    }
  }
}

async function commitSharedSnapshot(local, initializeMode) {
  if (initializeMode) {
    const updatedAt = new Date().toISOString();
    await saveRemotePayload(local, updatedAt, initializeMode);
    return { payload: local, updatedAt, mode: initializeMode, written: true };
  }
  const sync = window.HPBOX_STATE_SYNC;
  let base = app.online.base;
  let mode = app.online.remoteMode;
  let updatedAt = app.online.lastSavedAt;
  if (!base) throw new Error("remote-base-missing");
  let changes = sync.changesSince(base, local);
  for (let attempt = 0; attempt < 4; attempt++) {
    if (!changes.length) return { payload: base, mode, updatedAt, written: false };
    const next = rebaseLocalChanges(base, changes);
    // Keep conflict decisions across retries, even when both devices keep editing.
    changes = sync.changesSince(base, next);
    if (!changes.length) return { payload: base, mode, updatedAt, written: false };
    const saved = await saveRemotePayload(next, updatedAt, "", base, mode);
    if (!saved.conflict) return { payload: next, mode, updatedAt: saved.updatedAt, written: true };
    const fresh = await fetchRemotePayload();
    if (!fresh.payload) throw new Error("remote-state-missing");
    if (fresh.needsSave) await fresh.repair();
    base = fresh.payload;
    mode = fresh.mode;
    updatedAt = fresh.updatedAt;
  }
  throw new Error("remote-busy");
}

function withOnlineRequestTimeout(request, timeoutMessage) {
  let timerId = null;
  const timeout = new Promise((_, reject) => {
    timerId = window.setTimeout(() => reject(new Error(timeoutMessage)), ONLINE_REQUEST_TIMEOUT_MS);
  });
  return Promise.race([request, timeout]).finally(() => {
    if (timerId) window.clearTimeout?.(timerId);
  });
}

function describeOnlineError(error) {
  if (!error) return "";
  const parts = [
    error.message,
    error.details,
    error.hint,
    error.code ? `code ${error.code}` : "",
    error.status ? `status ${error.status}` : "",
    error.statusCode ? `status ${error.statusCode}` : "",
  ]
    .filter(Boolean)
    .map((part) => String(part).trim())
    .filter(Boolean);
  return [...new Set(parts)].join(" | ").slice(0, 240);
}

function getOnlineStatusLabel() {
  if (!app.online.enabled) return "Local";
  if (app.online.status === "online") return "Online";
  if (app.online.status === "saving" || app.online.status === "initial-upload") return "A sincronizar";
  if (app.online.status === "loading" || app.online.status === "connecting") return "A ligar";
  return "Local";
}

function isOnlineSyncPending() {
  return app.online.enabled && !app.online.ready && ["connecting", "loading", "initial-upload"].includes(app.online.status);
}

function hasOnlineSyncFailed() {
  return app.online.enabled && !app.online.ready && app.online.status === "local-fallback";
}

function renderOnlineStatus() {
  if (!app.els.statusStrip || app.state?.currentRole === "athlete") return;
  if (app.state?.sessionUserId) renderStatusStrip();
}

function refreshOnlineUi() {
  if (!app.els.workspace) return;
  if (!getSessionUser()) {
    render();
    return;
  }
  renderOnlineStatus();
}

function migrateState(state, options = {}) {
  if (!state || !Array.isArray(state.users) || !Array.isArray(state.workouts)) return null;
  const wasBeforeBookingFlow = Number(state.version || 1) < 12;
  const shouldClearManualProgrammingWeek = Number(state.version || 1) < 13;
  const deletedUsers = normalizeDeletedUsers(state.deletedUsers || []);
  const deletedWeeks = normalizeDeletedWeeks(state.deletedWeeks || []);
  const deletedUserIds = new Set(deletedUsers.map((entry) => entry.userId));
  const users = state.users.filter((user) => !deletedUserIds.has(String(user?.id || ""))).map((user) => ({
    ...user,
    loginName: normalizeLoginName(user.loginName || user.id || user.name),
    password: user.password || defaultPasswordForUser(user),
    email: user.email || "",
    phone: user.phone || "",
    active: user.active !== false,
    gender: user.role === "athlete" ? normalizeGender(user.gender) : "-",
    classTime: "-",
  }));
  if (!users.some((user) => user.id === "admin")) {
    users.push({ id: "admin", name: "Admin", loginName: "admin", role: "admin", gender: "-", classTime: "-", password: "admin", email: "", phone: "", active: true });
  }
  const validUserIds = new Set(users.map((user) => String(user.id)));
  const isKnownUser = (userId) => validUserIds.has(String(userId || ""));
  const keepKnownUserIds = (userIds) => [...new Set(userIds || [])].filter(isKnownUser);
  const keepKnownBoosts = (reactions) => {
    const normalized = normalizeReactions(reactions);
    return { ...normalized, boostBy: normalized.boostBy.filter(isKnownUser) };
  };

  const classes = filterDeletedWeekRecords(state.classes || [], deletedWeeks).map((classEntry) => ({
    ...classEntry,
    duration: getClassDuration(classEntry),
    classType: normalizeClassType(classEntry.classType || classEntry.type || classEntry.kind),
    accessCode: classEntry.accessCode || createClassAccessCode(classEntry),
    recurring: classEntry.recurring ?? !classEntry.custom,
    attendees: wasBeforeBookingFlow ? [] : keepKnownUserIds(classEntry.attendees),
    present: keepKnownUserIds(classEntry.present),
    absent: keepKnownUserIds(classEntry.absent),
  }));
  const workouts = ensureWeeksAroundDate(
    filterDeletedWeekRecords(state.workouts || [], deletedWeeks),
    isoDate(new Date()),
    [-2, -1, 0, 1],
    deletedWeeks
  ).map((workout) => {
    const dayClasses = classes.filter((classEntry) => classEntry.date === workout.date);
    const blocks = normalizeWorkoutBlocks(workout);
    const normalizedWorkout = {
      ...workout,
      ...(workout.movement === "Movimento principal" ? { movement: "", movementId: "" } : {}),
      blocks,
      teamMode: normalizeWorkoutTeamMode(workout.teamMode),
      wodKind: normalizeWodKind(workout.wodKind || (workout.isBenchmark || workout.benchmarkId ? "benchmark" : "normal")),
      benchmarkId: String(workout.benchmarkId || ""),
      benchmarkName: String(workout.benchmarkName || ""),
      accessCode: workout.accessCode || createWorkoutAccessCode(workout.date),
      classesUnlocked:
        Boolean(workout.classesUnlocked) || (dayClasses.length > 0 && dayClasses.every((classEntry) => classEntry.ended)),
    };
    if (shouldClearManualProgrammingWeek && isManualProgrammingClearDate(normalizedWorkout.date)) {
      return clearWorkoutForManualProgramming(normalizedWorkout);
    }
    return {
      ...normalizedWorkout,
      strengthScoreType: getEffectiveStrengthScoreType(normalizedWorkout),
    };
  });
  const hyroxWorkouts = normalizeHyroxWorkouts(
    filterDeletedWeekRecords(state.hyroxWorkouts || state.hyroxSessions || [], deletedWeeks),
    workouts
  );

  const resultDedupe = dedupeResultRecordsWithIdMap((state.results || []).filter((result) => isKnownUser(result?.userId)).map((result) => {
    const { reactions, ...rest } = result;
    const reactionsByMode = normalizeResultReactionModes(result);
    return normalizeLegacyComplexStrengthResult({
      ...rest,
      workoutDate: getResultWorkoutDate(result, workouts),
      teamMode: normalizeResultTeamMode(result.teamMode, normalizeResultTeamUserIds(result, isKnownUser)),
      teamUserIds: normalizeResultTeamUserIds(result, isKnownUser),
      createdBy: result.createdBy || result.userId,
      reactionsByMode: {
        strength: keepKnownBoosts(reactionsByMode.strength),
        metcon: keepKnownBoosts(reactionsByMode.metcon),
      },
      comments: normalizeResultComments(result.comments).filter((comment) => isKnownUser(comment.userId)),
    }, workouts);
  }));
  const results = resultDedupe.records;
  const benchmarks = normalizeBenchmarkCatalog(state.benchmarks || [], workouts);
  attachBenchmarkIds(workouts, benchmarks);
  attachBenchmarkResultIds(results, workouts);
  const notifications = normalizeNotifications(state.notifications || []).filter(
    (notification) =>
      isKnownUser(notification.userId) &&
      (!notification.actorId || isKnownUser(notification.actorId))
  );
  const rawPrs = (state.prs || []).filter((pr) => isKnownUser(pr.userId)).map((pr) => ({ ...pr }));
  migrateLegacyRepPrefixedMovements(workouts, rawPrs, results);
  const prs = normalizePrRecords(rawPrs);
  const movements = normalizeMovementCatalog(state.movements || [], workouts, prs, results);
  attachMovementIds(workouts, prs, results, movements);
  syncPrSourceResultIds(prs, resultDedupe.idMap);
  const recalculatedPrs = recalculatePrRecordsFromResults(prs, results, workouts, movements);
  const workoutUnlocks = normalizeWorkoutUnlocks(
    filterDeletedWeekRecords(
      state.workoutUnlocks || [],
      deletedWeeks,
      (unlock) => unlock.workoutDate || unlock.date || getWorkoutDateFromId(unlock.workoutId)
    ),
    workouts,
    isKnownUser
  );
  const masterPins = Array.isArray(state.masterPins)
    ? filterDeletedWeekRecords(
        state.masterPins,
        deletedWeeks,
        (pin) => pin.date || getWorkoutDateFromId(pin.workoutId)
      ).map((pin) => ({
        ...pin,
        userId: pin.userId || pin.athleteId || "",
      })).filter((pin) => isKnownUser(pin.userId))
    : [];
  const deletedClasses = normalizeDeletedClasses(state.deletedClasses || []);
  const deletedFeed = normalizeDeletedFeed(state.deletedFeed || []);
  const feed = dedupeFeedRecords(filterDeletedFeedRecords(
    (state.feed || []).filter((item) => isKnownUser(item?.userId)).map((item) => ({
      ...item,
      reactions: keepKnownBoosts(item.reactions),
    })),
    deletedFeed
  ));
  const resultEvents = normalizeResultEvents(state.resultEvents || []).filter(
    (event) => isKnownUser(event.userId) && (!event.actorId || isKnownUser(event.actorId))
  );

  const sessionUser = users.find((user) => user.id === state.sessionUserId);
  const resetAthleteToToday = Boolean(options.resetAthleteToToday && sessionUser?.role === "athlete");
  const todayIso = isoDate(new Date());
  return {
    ...state,
    version: CURRENT_VERSION,
    sessionUserId: sessionUser ? sessionUser.id : "",
    currentRole: sessionUser?.role || state.currentRole || "athlete",
    activeView: resetAthleteToToday ? "today" : state.activeView || "today",
    todayTrainingView: normalizeTodayTrainingView(state.todayTrainingView),
    selectedDate: resetAthleteToToday ? todayIso : state.selectedDate || todayIso,
    currentUserId: sessionUser?.role === "athlete" ? sessionUser.id : state.currentUserId || getFirstUserId(users, "athlete"),
    currentStaffId:
      sessionUser && sessionUser.role !== "athlete" ? sessionUser.id : state.currentStaffId || getFirstStaffId(users),
    expandedResultWorkoutId: state.expandedResultWorkoutId || "",
    expandedResultMode: state.expandedResultMode || "",
    expandedResultCommentsKey: state.expandedResultCommentsKey || "",
    collapsedProgrammingSections: normalizeCollapsedProgrammingSections(state.collapsedProgrammingSections),
    leaderboardScope: LEADERBOARD_SCOPES.includes(state.leaderboardScope) ? state.leaderboardScope : "workout",
    complexBuilderOpen: Boolean(state.complexBuilderOpen),
    complexBuilderRows: normalizeBuilderRows(state.complexBuilderRows),
    users,
    movements,
    benchmarks,
    workouts,
    hyroxWorkouts,
    results,
    resultEvents,
    feed,
    notifications,
    prs: recalculatedPrs,
    workoutUnlocks,
    masterPins,
    deletedUsers,
    deletedClasses,
    deletedWeeks,
    deletedFeed,
    classes,
  };
}

function saveState() {
  try {
    recalculateStoredPrsFromResults();
    persistLocalState();
    if (app.state) app.state.lastSaveError = "";
    queueRemoteStateSave();
    return true;
  } catch {
    if (app.state) app.state.lastSaveError = "storage-unavailable";
    toast("Nao foi possivel guardar os dados neste browser.");
    return false;
  }
}

function commitState(successMessage = "") {
  if (!saveState()) return false;
  if (successMessage) toast(successMessage);
  return true;
}

function flushSharedStateNow() {
  if (!app.online.enabled || !app.online.client) return;
  if (app.online.loading || app.online.saving) {
    app.online.pendingSave = true;
    app.online.pendingImmediateSave = true;
    return;
  }
  flushRemoteStateSave();
}

async function commitAccountState(successMessage = "", failureMessage = "Nao consegui guardar a conta na base online.") {
  if (!saveState()) return false;
  if (app.online.enabled) {
    const savedOnline = await flushRemoteStateSave();
    if (!savedOnline) {
      toast(failureMessage);
      return false;
    }
  }
  if (successMessage) toast(successMessage);
  return true;
}

function requireOnlineAccountWriteReady() {
  if (!app.online.enabled) return true;
  if (isOnlineSyncPending()) {
    toast("Ainda estou a carregar as contas online. Espera uns segundos e tenta outra vez.");
    return false;
  }
  if (!app.online.client || hasOnlineSyncFailed()) {
    toast("Nao consegui ligar a base online. Nao vou criar uma conta local que depois desaparece.");
    return false;
  }
  return true;
}

function cloneStateForRollback() {
  return JSON.parse(JSON.stringify(app.state));
}

function restoreStateAfterFailedAccountSave(previousState) {
  if (!previousState) return;
  app.state = previousState;
  try {
    persistLocalState();
  } catch {
    // The visible error was already shown by the failed save path.
  }
}

function requireManage(message = "Apenas Coach ou Admin pode fazer esta acao.") {
  if (canManage()) return true;
  toast(message);
  return false;
}

function requireAdmin(message = "Apenas Admin pode fazer esta ação.") {
  if (canAdmin()) return true;
  toast(message);
  return false;
}

function requireSignedIn() {
  if (getSessionUser()) return true;
  toast("Inicia sessao para continuar.");
  return false;
}


function movementNameKey(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .toLowerCase();
}

function movementSlug(value) {
  return movementNameKey(value).replace(/\s+/g, "-") || `movement-${Date.now()}`;
}

const LEGACY_MOVEMENT_REP_PREFIX_EXCEPTIONS = new Set([
  "position", "positions", "count", "counts", "point", "points", "way", "ways",
  "minute", "minutes", "min", "second", "seconds", "sec", "tempo", "round", "rounds",
  "set", "sets", "rep", "reps", "cluster", "emom", "amrap", "rest",
]);

function splitLegacyRepPrefixedMovement(value) {
  const originalName = String(value || "").trim();
  const match = originalName.match(/^(\d{1,3})\s+(.+)$/);
  if (!match) return null;
  const reps = Number(match[1]);
  const name = String(match[2] || "").trim();
  if (!name || !Number.isInteger(reps) || reps < 1 || reps > 100) return null;
  const firstWord = movementNameKey(name).split(" ")[0] || "";
  if (LEGACY_MOVEMENT_REP_PREFIX_EXCEPTIONS.has(firstWord)) return null;
  return { originalName, name, reps };
}

function normalizeMovementAliasList(...values) {
  return [...new Set(values.flatMap((value) => Array.isArray(value) ? value : [value])
    .map((value) => String(value || "").trim())
    .filter(Boolean))];
}

function getLegacyRepPrType(reps) {
  if (Number(reps) === 1) return "one_rm";
  if (Number(reps) === 3) return "three_rm";
  if (Number(reps) === 5) return "five_rm";
  return "";
}

function migrateLegacyRepPrefixedMovements(workouts = [], prs = [], results = []) {
  (workouts || []).forEach((workout) => {
    const migration = splitLegacyRepPrefixedMovement(workout?.movement);
    if (!migration) return;
    workout.legacyMovementMigration = {
      originalName: migration.originalName,
      reps: migration.reps,
      migratedAt: String(workout?.legacyMovementMigration?.migratedAt || new Date().toISOString()),
    };
    workout.movement = migration.name;
    workout.movementId = "";
    workout.strengthRepTarget = Number(workout.strengthRepTarget || migration.reps);
  });

  (prs || []).forEach((pr) => {
    const migration = splitLegacyRepPrefixedMovement(pr?.movement);
    if (!migration) return;
    pr.legacyMovementMigration = {
      originalName: migration.originalName,
      reps: migration.reps,
      migratedAt: String(pr?.legacyMovementMigration?.migratedAt || new Date().toISOString()),
    };
    pr.movement = migration.name;
    pr.movementId = "";
    pr.sourceReps = Number(pr.sourceReps || migration.reps);
    const inferredPrType = getLegacyRepPrType(migration.reps);
    if (inferredPrType && (!pr.prType || pr.prType === "load")) pr.prType = inferredPrType;
  });

  (results || []).forEach((result) => {
    const migration = splitLegacyRepPrefixedMovement(result?.strengthMovement);
    if (migration) {
      result.legacyMovementMigration = {
        originalName: migration.originalName,
        reps: migration.reps,
        migratedAt: String(result?.legacyMovementMigration?.migratedAt || new Date().toISOString()),
      };
      result.strengthMovement = migration.name;
      result.strengthMovementId = "";
      result.strengthRepTarget = Number(result.strengthRepTarget || migration.reps);
      result.sourceReps = Number(result.sourceReps || migration.reps);
    }
    if (Array.isArray(result?.strengthSets)) {
      result.strengthSets = result.strengthSets.map((row) => {
        const rowMigration = splitLegacyRepPrefixedMovement(row?.movement || splitComplexWork(row?.work || "").movement);
        if (!rowMigration) return row;
        const reps = String(row?.reps || rowMigration.reps || "");
        return { ...row, reps, movement: rowMigration.name, work: buildComplexWork(reps, rowMigration.name) };
      });
    }
  });
}

function normalizeMovementCatalog(rawMovements = [], workouts = [], prs = [], results = []) {
  const byKey = new Map();
  const usedIds = new Set();

  const addMovement = (candidate = {}, inferred = false) => {
    const rawName = String(candidate.name || candidate.movement || "").trim();
    const legacyMigration = splitLegacyRepPrefixedMovement(rawName);
    const name = legacyMigration?.name || rawName;
    const key = movementNameKey(name);
    if (!key) return;
    const existing = byKey.get(key);
    const requestedId = legacyMigration ? "" : String(candidate.id || "").trim();
    let id = requestedId || existing?.id || movementSlug(name);
    if (!existing && usedIds.has(id)) {
      let suffix = 2;
      while (usedIds.has(`${id}-${suffix}`)) suffix += 1;
      id = `${id}-${suffix}`;
    }
    const normalized = {
      id,
      name,
      category: String(candidate.category || existing?.category || "Outro").trim() || "Outro",
      unit: String(candidate.unit || existing?.unit || "kg").trim() || "kg",
      allowsPr: candidate.allowsPr !== undefined ? Boolean(candidate.allowsPr) : existing?.allowsPr !== false,
      active: candidate.active !== undefined ? candidate.active !== false : existing?.active !== false,
      custom: candidate.custom !== undefined ? Boolean(candidate.custom) : existing ? Boolean(existing.custom) : inferred,
      createdAt: String(candidate.createdAt || existing?.createdAt || ""),
      updatedAt: String(candidate.updatedAt || existing?.updatedAt || ""),
      aliases: normalizeMovementAliasList(existing?.aliases, candidate.aliases, legacyMigration?.originalName),
    };
    byKey.set(key, existing ? { ...existing, ...normalized, id: existing.id || normalized.id } : normalized);
    usedIds.add(existing?.id || normalized.id);
  };

  DEFAULT_STRENGTH_MOVEMENTS.forEach((movement) => addMovement(movement, false));
  (rawMovements || []).forEach((movement) => addMovement(movement, Boolean(movement?.custom)));
  (workouts || []).forEach((workout) => {
    const name = String(workout?.movement || "").trim();
    if (!name || /^(team wod|mobility|recovery)$/i.test(name)) return;
    addMovement({ id: workout?.movementId, name, aliases: workout?.legacyMovementMigration?.originalName }, true);
  });
  (prs || []).forEach((pr) => addMovement({ id: pr?.movementId, name: pr?.movement, aliases: pr?.legacyMovementMigration?.originalName }, true));
  (results || []).forEach((result) => addMovement({ id: result?.strengthMovementId, name: result?.strengthMovement, aliases: result?.legacyMovementMigration?.originalName }, true));

  return [...byKey.values()].sort((a, b) => {
    const categoryCompare = String(a.category).localeCompare(String(b.category), "pt");
    return categoryCompare || String(a.name).localeCompare(String(b.name), "pt");
  });
}

function findMovementInCatalog(value, movements = app.state?.movements || []) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const key = movementNameKey(raw);
  return (movements || []).find((movement) =>
    movement.id === raw ||
    movementNameKey(movement.name) === key ||
    (movement.aliases || []).some((alias) => movementNameKey(alias) === key)
  ) || null;
}

function ensureMovementCatalogEntry(name, options = {}) {
  const rawName = String(name || "").trim();
  if (!rawName || !app.state) return null;
  const migration = splitLegacyRepPrefixedMovement(rawName);
  const cleanName = migration?.name || rawName;
  app.state.movements = normalizeMovementCatalog(app.state.movements || [], app.state.workouts || [], app.state.prs || [], app.state.results || []);
  const existing = findMovementInCatalog(rawName, app.state.movements) || findMovementInCatalog(cleanName, app.state.movements);
  if (existing) {
    if (migration?.originalName && !(existing.aliases || []).includes(migration.originalName)) {
      existing.aliases = normalizeMovementAliasList(existing.aliases, migration.originalName);
      existing.updatedAt = new Date().toISOString();
    }
    return existing;
  }
  const now = new Date().toISOString();
  const next = {
    id: movementSlug(cleanName),
    name: cleanName,
    category: String(options.category || "Outro"),
    unit: String(options.unit || "kg"),
    allowsPr: options.allowsPr !== false,
    active: true,
    custom: true,
    aliases: normalizeMovementAliasList(migration?.originalName),
    createdAt: now,
    updatedAt: now,
  };
  app.state.movements = normalizeMovementCatalog([...app.state.movements, next]);
  return findMovementInCatalog(next.id, app.state.movements);
}

function attachMovementIds(workouts = [], prs = [], results = [], movements = []) {
  const resolve = (id, name) => findMovementInCatalog(id, movements) || findMovementInCatalog(name, movements);
  (workouts || []).forEach((workout) => {
    const movement = resolve(workout?.movementId, workout?.movement);
    if (!movement) return;
    workout.movement = movement.name;
    workout.movementId = movement.id;
  });
  (prs || []).forEach((pr) => {
    const movement = resolve(pr?.movementId, pr?.movement);
    if (!movement) return;
    pr.movement = movement.name;
    pr.movementId = movement.id;
  });
  (results || []).forEach((result) => {
    const movement = resolve(result?.strengthMovementId, result?.strengthMovement);
    if (!movement) return;
    result.strengthMovement = movement.name;
    result.strengthMovementId = movement.id;
  });
}

function normalizeWorkoutBlocks(workout) {
  const sourceBlocks = workout?.blocks && typeof workout.blocks === "object" ? workout.blocks : {};
  const hasOwn = (source, key) => Object.prototype.hasOwnProperty.call(source || {}, key);
  const readBlockValue = (key, aliases = []) => {
    if (hasOwn(sourceBlocks, key)) return sourceBlocks[key] ?? "";
    for (const alias of aliases) {
      if (hasOwn(sourceBlocks, alias)) return sourceBlocks[alias] ?? "";
    }
    if (hasOwn(workout, key)) return workout[key] ?? "";
    for (const alias of aliases) {
      if (hasOwn(workout, alias)) return workout[alias] ?? "";
    }
    return "";
  };
  const blocks = {
    ...sourceBlocks,
    warmup: String(readBlockValue("warmup", ["warmUp", "aquecimento"])),
    warmupNotes: String(
      readBlockValue("warmupNotes", ["warmUpNotes", "warmupCoachNotes", "warmUpCoachNotes", "coachNotesWarmup"])
    ),
    strength: String(readBlockValue("strength", ["forca", "skill"])),
    strengthPublicNotes: String(readBlockValue("strengthPublicNotes", ["strengthDescription"])),
    strengthNotes: String(readBlockValue("strengthNotes", ["strengthCoachNotes", "coachNotesStrength"])),
    metcon: String(readBlockValue("metcon", ["wod", "workout"])),
    notes: String(readBlockValue("notes", ["wodNotes", "metconNotes", "coachNotesWod"])),
  };
  // Early versions stored the prompts themselves in each newly created week.
  if (blocks.warmup === "Adicionar warm-up") blocks.warmup = "";
  if (blocks.strength === "Adicionar força / skill") blocks.strength = "";
  if (blocks.metcon === "Adicionar metcon") blocks.metcon = "";
  if (blocks.notes === "Adicionar notas e opções scaled.") blocks.notes = "";
  if (
    (workout.title === "Benchmark Friday" || workout.movement === "Deadlift") &&
    [LEGACY_DEADLIFT_STRENGTH, PREVIOUS_DEADLIFT_STRENGTH].includes(String(blocks.strength || "").replace(/\r\n/g, "\n").trim())
  ) {
    blocks.strength = DEFAULT_DEADLIFT_STRENGTH;
  }
  return blocks;
}

function getEffectiveStrengthScoreType(workout) {
  const selectedType = String(workout?.strengthScoreType || "").trim();
  if (strengthScoreTypes[selectedType]) return selectedType;
  if (selectedType === "complete") return "quality";
  return "load";
}

function getStrengthScoreTypeOptions(workout) {
  return Object.entries(strengthScoreTypes);
}

function inferStrengthPrType(strengthScoreType = "load") {
  if (strengthScoreType === "reps") return "max_reps";
  if (strengthScoreType === "time") return "benchmark_time";
  if (["score", "rounds", "complete"].includes(strengthScoreType)) return "benchmark_score";
  return "load";
}

function getStrengthResultInputConfig(strengthType = "load") {
  const prType = inferStrengthPrType(strengthType);
  const prConfig = prTypes[prType] || prTypes.load;
  const labels = {
    load: "Carga",
    reps: "Max reps",
    time: "Tempo",
    score: "Score",
    quality: "Qualidade",
  };
  const placeholders = {
    load: "Ex: 90",
    reps: "Ex: 18",
    time: "Ex: 7:42",
    score: "Ex: 152",
  };
  return {
    prType,
    label: labels[strengthType] || prConfig.label || "Score",
    placeholder: placeholders[strengthType] || prConfig.placeholder || "Ex: 100",
  };
}

function getStrengthScoreTypeLabel(strengthType = "load") {
  return strengthScoreTypes[strengthType] || scoreTypes[strengthType] || "Score";
}

function usesStrengthSetLoadEntry(workout) {
  const strengthType = getEffectiveStrengthScoreType(workout);
  return strengthType === "load" && (normalizeStrengthParts(workout?.strengthParts).length > 0 || getPlannedStrengthRows(workout).length > 0 || getTimedStrengthRows(workout).length > 0);
}

function hasStructuredStrengthRows(workout) {
  return parseComplexRowsFromText(workout?.blocks?.strength || "", workout?.movement || "").length >= 2;
}

function normalizePrRecords(prs) {
  if (!Array.isArray(prs)) return [];
  return prs.map((pr) => {
    const prType = pr.prType || "load";
    const config = prTypes[prType] || prTypes.load;
    if (config.unit !== "kg") return pr;
    if (prType === "one_rm") {
      const sourceLoad = pr.sourceLoad || pr.rawValue || pr.value;
      const sourceReps = Number(pr.sourceReps) > 0 ? Number(pr.sourceReps) : 1;
      const normalizedValue = estimateOneRepMax(numericLoad(sourceLoad), sourceReps);
      if (!Number.isFinite(normalizedValue)) return pr;
      const rawValue = formatPrNumber(normalizedValue);
      return {
        ...pr,
        value: parsePrValue(rawValue, "one_rm"),
        rawValue,
        unit: "kg",
        estimated: sourceReps > 1,
        sourceLoad,
        sourceReps,
      };
    }
    const sourceLoad = pr.rawValue || pr.value;
    const reps = repsFromPrType(prType);
    const estimated = estimateOneRepMax(numericLoad(sourceLoad), reps);
    if (!Number.isFinite(estimated)) return pr;
    const rawValue = formatPrNumber(estimated);
    return {
      ...pr,
      prType: "one_rm",
      value: parsePrValue(rawValue, "one_rm"),
      rawValue,
      unit: "kg",
      estimated: reps > 1 || Boolean(pr.estimated),
      sourceLoad,
      sourceReps: pr.sourceReps || reps,
    };
  });
}

function ensureWeeksAroundDate(workouts, date, offsets, deletedWeeks = []) {
  const existing = [...workouts];
  const anchor = startOfWeek(new Date(`${date}T12:00:00`));
  offsets.forEach((offset) => {
    const weekStart = addDays(anchor, offset * 7);
    const weekStartIso = isoDate(weekStart);
    const weekEndIso = isoDate(addDays(weekStart, 6));
    const hasAnyDay = existing.some((workout) => workout.date >= weekStartIso && workout.date <= weekEndIso);
    if (!hasAnyDay && !isWeekDeleted(weekStartIso, deletedWeeks)) {
      existing.push(...createBlankWeekWorkouts(weekStart));
    }
  });
  return existing.sort((a, b) => a.date.localeCompare(b.date));
}

function isManualProgrammingClearDate(date) {
  return date >= MANUAL_PROGRAMMING_CLEAR_START && date <= MANUAL_PROGRAMMING_CLEAR_END;
}

function clearWorkoutForManualProgramming(workout) {
  return {
    ...workout,
    title: "",
    strengthScoreType: "load",
    prType: "load",
    scoreType: "time",
    teamMode: "individual",
    movement: "",
    movementId: "",
    strengthRepTarget: 0,
    blocks: {
      warmup: "",
      warmupNotes: "",
      strength: "",
      strengthPublicNotes: "",
      strengthNotes: "",
      metcon: "",
      notes: "",
    },
  };
}

function defaultPasswordForUser(user) {
  if (user.role === "coach") return "coach";
  if (user.role === "admin") return "admin";
  return "1234";
}

function getFirstUserId(users, role) {
  return users.find((user) => user.role === role)?.id || "";
}

function getFirstStaffId(users) {
  return users.find((user) => user.role === "coach" || user.role === "admin")?.id || "";
}

function createSeedState() {
  const today = new Date();
  const monday = startOfWeek(today);
  const workoutTemplates = [
    {
      title: "Lower body engine",
      strengthScoreType: "complex",
      prType: "three_rm",
      scoreType: "time",
      movement: "Back Squat",
      blocks: {
        warmup: "3 rounds easy pace\n10 air squats\n8 inchworms\n12 banded good mornings",
        strength: "Back Squat\n5 x 3 @ carga moderada\nDescanso 2:00",
        metcon: "For time\n21-15-9\nWall balls\nBox jumps\nBurpees",
        notes: "RX: 9/6 kg wall ball. Scaled: reduzir reps ou step-ups.",
      },
    },
    {
      title: "Pull and press",
      strengthScoreType: "load",
      prType: "five_rm",
      scoreType: "rounds",
      movement: "Strict Press",
      blocks: {
        warmup: "8:00 flow\nRing rows\nScap push-ups\nHollow hold",
        strength: "Strict Press\n6 x 4\nSubir carga mantendo técnica",
        metcon: "AMRAP 12\n8 pull-ups\n10 push-ups\n12 DB snatch",
        notes: "Scaled: jumping pull-up ou ring row.",
      },
    },
    {
      title: "Weightlifting focus",
      strengthScoreType: "load",
      prType: "three_rm",
      scoreType: "load",
      movement: "Clean",
      blocks: {
        warmup: "PVC complex\nFront rack mobility\nTall clean drill",
        strength: "Clean\nEncontrar 3RM técnico\nSem falhar reps",
        metcon: "EMOM 10\nMin 1: 8 cal row\nMin 2: 6 power clean",
        notes: "Pontuação principal: carga do 3RM.",
      },
    },
    {
      title: "Gymnastics density",
      strengthScoreType: "reps",
      prType: "max_reps",
      scoreType: "reps",
      movement: "Pull-up",
      blocks: {
        warmup: "Shoulder prep\nBeat swings\nCore activation",
        strength: "Skill\nToes to bar progressions\nHandstand hold",
        metcon: "Tabata total reps\nPull-ups\nSit-ups\nDB lunges\nCal bike",
        notes: "Pontuação: total de reps.",
      },
    },
    {
      title: "Benchmark Friday",
      strengthScoreType: "load",
      prType: "five_rm",
      scoreType: "time",
      movement: "Deadlift",
      blocks: {
        warmup: "10:00 progressive warm-up\nDeadlift prep\nRun drills",
        strength: DEFAULT_DEADLIFT_STRENGTH,
        metcon: "For time\n400 m run\n30 deadlifts\n400 m run\n30 hand release push-ups",
        notes: "Scaled: reduzir carga e distância.",
      },
    },
    {
      title: "Team Saturday",
      strengthScoreType: "complete",
      prType: "benchmark_score",
      scoreType: "rounds",
      movement: "Team WOD",
      blocks: {
        warmup: "Partner mobility\nLight sled push\nBike easy",
        strength: "Sem força isolada",
        metcon: "Partner AMRAP 24\n20 cal bike\n20 kettlebell swings\n20 sit-ups",
        notes: "Um trabalha, outro descansa.",
      },
    },
    {
      title: "Recovery",
      strengthScoreType: "complete",
      prType: "benchmark_time",
      scoreType: "complete",
      movement: "Mobility",
      blocks: {
        warmup: "Respiração e mobilidade",
        strength: "Sem força",
        metcon: "Zone 2 + alongamentos",
        notes: "Dia leve para recuperar.",
      },
    },
  ];

  const workouts = [-2, -1, 0, 1].flatMap((weekOffset) =>
    workoutTemplates.map((template, index) => {
      const date = isoDate(addDays(monday, weekOffset * 7 + index));
      const workout = {
        id: `w-${date}`,
        date,
        published: true,
        forceUnlocked: false,
        classesUnlocked: false,
        unlockTime: "20:00",
        accessCode: createWorkoutAccessCode(date),
        ...template,
      };
      return isManualProgrammingClearDate(date) ? clearWorkoutForManualProgramming(workout) : workout;
    })
  );

  const users = [
    { id: "ana", name: "Ana Silva", loginName: "ana", role: "athlete", gender: "F", classTime: "-", password: "1234", email: "", phone: "", active: true },
    { id: "tiago", name: "Tiago Rocha", loginName: "tiago", role: "athlete", gender: "M", classTime: "-", password: "1234", email: "", phone: "", active: true },
    { id: "marta", name: "Marta Reis", loginName: "marta", role: "athlete", gender: "F", classTime: "-", password: "1234", email: "", phone: "", active: true },
    { id: "joao", name: "João Costa", loginName: "joao", role: "athlete", gender: "M", classTime: "-", password: "1234", email: "", phone: "", active: true },
    { id: "coach", name: "Coach", loginName: "coach", role: "coach", gender: "-", classTime: "-", password: "coach", email: "", phone: "", active: true },
    { id: "admin", name: "Admin", loginName: "admin", role: "admin", gender: "-", classTime: "-", password: "admin", email: "", phone: "", active: true },
  ];

  const classes = workouts.flatMap((workout) =>
    defaultClassSchedule.map((slot) =>
      createClassEntry(workout.date, slot.time, slot.duration, { recurring: true, classType: slot.classType })
    )
  );
  const hyroxWorkouts = workouts.map((workout) => createDefaultHyroxWorkout(workout.date));

  const todayIso = isoDate(today);
  const todayWorkout = workouts.find((workout) => workout.date === todayIso) || workouts[0];
  const yesterdayWorkout = workouts[Math.max(0, workouts.findIndex((w) => w.id === todayWorkout.id) - 1)];

  const results = [
    {
      id: uniqueId("r"),
      workoutId: todayWorkout.id,
      workoutDate: todayWorkout.date,
      userId: "tiago",
      strengthScore: "3 reps @ 120 kg",
      strengthLoad: "120",
      prType: todayWorkout.prType,
      prRawValue: "120",
      strengthMovement: todayWorkout.movement,
      strengthMovementId: todayWorkout.movementId || "",
      strengthNotes: "Todas as séries sólidas.",
      metconScore: "12:44",
      metconLevel: "RX",
      metconNotes: "Ritmo constante.",
      reactionsByMode: { strength: { legacyBoost: 0, boostBy: [] }, metcon: { legacyBoost: 6, boostBy: [] } },
      comments: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: uniqueId("r"),
      workoutId: todayWorkout.id,
      workoutDate: todayWorkout.date,
      userId: "marta",
      strengthScore: "3 reps @ 82.5 kg",
      strengthLoad: "82.5",
      prType: todayWorkout.prType,
      prRawValue: "82.5",
      strengthMovement: todayWorkout.movement,
      strengthMovementId: todayWorkout.movementId || "",
      strengthNotes: "Subiu 2.5 kg.",
      metconScore: "14:10",
      metconLevel: "Scaled",
      metconNotes: "Step-ups nos box jumps.",
      reactionsByMode: { strength: { legacyBoost: 0, boostBy: [] }, metcon: { legacyBoost: 3, boostBy: [] } },
      comments: [],
      createdAt: new Date().toISOString(),
    },
  ];

  const prs = normalizePrRecords([
    { id: uniqueId("pr"), userId: "ana", movement: "Back Squat", prType: "three_rm", value: 92.5, rawValue: "92.5", unit: "kg", date: isoDate(addDays(monday, -4)) },
    { id: uniqueId("pr"), userId: "tiago", movement: "Deadlift", prType: "five_rm", value: 165, rawValue: "165", unit: "kg", date: isoDate(addDays(monday, -2)) },
    { id: uniqueId("pr"), userId: "marta", movement: "Clean", prType: "three_rm", value: 72.5, rawValue: "72.5", unit: "kg", date: isoDate(addDays(monday, -5)) },
  ]);

  const feed = [
    {
      id: uniqueId("f"),
      type: "pr",
      userId: "tiago",
      workoutId: yesterdayWorkout.id,
      text: "novo PR no Deadlift: 165 kg",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
      reactions: { legacyBoost: 5, boostBy: [] },
    },
    {
      id: uniqueId("f"),
      type: "result",
      userId: "marta",
      workoutId: yesterdayWorkout.id,
      text: "fechou o treino scaled com boa consistência",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
      reactions: { legacyBoost: 2, boostBy: [] },
    },
  ];

  const movements = normalizeMovementCatalog([], workouts, prs, results);
  attachMovementIds(workouts, prs, results, movements);
  const benchmarks = normalizeBenchmarkCatalog([], workouts);
  attachBenchmarkIds(workouts, benchmarks);
  attachBenchmarkResultIds(results, workouts);

  return {
    version: CURRENT_VERSION,
    activeView: "today",
    todayTrainingView: "cross",
    selectedDate: todayIso,
    sessionUserId: "",
    currentRole: "athlete",
    currentUserId: "ana",
    currentStaffId: "coach",
    expandedResultWorkoutId: "",
    expandedResultMode: "",
    expandedResultCommentsKey: "",
    collapsedProgrammingSections: { cross: false, hyrox: false },
    leaderboardScope: "workout",
    complexBuilderOpen: false,
    complexBuilderRows: [],
    users,
    movements,
    benchmarks,
    workouts,
    hyroxWorkouts,
    classes,
    results,
    resultEvents: [],
    prs,
    feed,
    notifications: [],
    workoutUnlocks: [],
    masterPins: [],
    deletedUsers: [],
    deletedClasses: [],
    deletedWeeks: [],
    deletedFeed: [],
  };
}

function render() {
  const today = new Date();
  const sessionUser = getSessionUser();
  app.els.dateLine.textContent = formatDateLong(isoDate(today));
  renderSessionTools(sessionUser);

  if (!sessionUser) {
    document.body?.classList?.remove("athlete-board-view", "admin-desktop-view", "admin-navigation-sidebar");
    renderLoggedOut();
    return;
  }

  app.state.currentRole = sessionUser.role;
  if (sessionUser.role === "athlete") {
    app.state.currentUserId = sessionUser.id;
  } else {
    app.state.currentStaffId = sessionUser.id;
  }
  if (!canManage() && app.state.activeView === "admin") {
    app.state.activeView = "today";
  }
  const previewingTrainingAsStaff = canManage() && app.state.activeView === "today";
  const athleteBoardMode = sessionUser.role === "athlete" || previewingTrainingAsStaff;
  const adminDesktopMode = canManage() && app.state.activeView === "admin";
  document.body.dataset.profile = sessionUser.role;
  document.body?.classList?.toggle("admin-navigation-sidebar", sessionUser.role === "admin");
  document.body?.classList?.toggle("athlete-board-view", athleteBoardMode);
  document.body?.classList?.toggle("admin-desktop-view", adminDesktopMode);

  app.els.statusStrip.classList.toggle("hidden", athleteBoardMode);
  app.els.sidePanel.classList.toggle("hidden", athleteBoardMode);
  app.els.layout?.classList.toggle("athlete-main-layout", athleteBoardMode);
  app.els.bottomNav.classList.remove("hidden");
  renderUserPickers();
  renderNavigation();
  renderStatusStrip();
  renderSidePanel();

  if (app.state.activeView === "today") renderToday();
  if (app.state.activeView === "leaderboard") renderLeaderboard();
  if (app.state.activeView === "prs") renderPrs();
  if (app.state.activeView === "community") renderCommunity();
  if (app.state.activeView === "admin") {
    renderAdmin();
    resizeWeeklyTextareas(app.els.workspace);
  }
}

function resizeWeeklyTextareas(root) {
  if (!root || globalThis.CSS?.supports?.("field-sizing", "content")) return;
  root.querySelectorAll(".weekly-collapsible-cell textarea, .weekly-cell textarea").forEach(field => {
    if (!field.closest("details")?.open && field.closest("details")) return;
    field.style.height = "0px";
    field.style.height = `${field.scrollHeight + 2}px`;
  });
}

function renderSessionTools(sessionUser) {
  app.els.rolePickerWrap?.classList.add("hidden");
  app.els.athletePickerWrap.classList.add("hidden");
  app.els.staffPickerWrap.classList.add("hidden");
  app.els.sessionUserBox.classList.toggle("hidden", !sessionUser);
  document.querySelector(".session-logout")?.classList.toggle("hidden", !sessionUser);
  document.querySelector(".session-change-password")?.classList.toggle("hidden", !sessionUser);
  if (!sessionUser) return;
  app.els.sessionUserName.textContent = sessionUser.name;
  app.els.sessionRoleLine.textContent = roleLabel(sessionUser.role);
}

function renderLoggedOut() {
  document.body?.classList?.remove("athlete-board-view");
  app.els.statusStrip.classList.add("hidden");
  app.els.sidePanel.classList.add("hidden");
  app.els.layout?.classList.remove("athlete-main-layout");
  app.els.bottomNav.classList.add("hidden");
  app.els.navButtons.forEach((button) => button.classList.add("hidden"));
  app.els.workspace.innerHTML = `
    <section class="panel login-panel">
      <div class="panel-header">
        <div>
          <span class="panel-kicker">Entrar</span>
          <h2 class="panel-title">Acesso da box</h2>
        </div>
      </div>
      <div class="panel-body">
        <div class="login-grid">
          <div class="result-section">
            <h3>Entrar</h3>
            ${renderLoginOnlineNotice()}
            <div class="form-grid">
              <label class="field">
                <span>Nome de login</span>
                <input id="loginName" placeholder="Ex: ana" autocomplete="username" />
              </label>
              <label class="field">
                <span>Password</span>
                <input id="loginPassword" type="password" placeholder="Password" autocomplete="current-password" />
              </label>
            </div>
            <div class="action-row">
              <button class="btn" data-action="login" type="button">Entrar</button>
            </div>
          </div>
          <div class="result-section">
            <h3>Novo atleta</h3>
            <div class="form-grid">
              <label class="field">
                <span>Nome</span>
                <input id="registerName" placeholder="Nome completo" autocomplete="name" />
              </label>
              <label class="field">
                <span>Nome de login</span>
                <input id="registerLoginName" placeholder="Ex: ana.silva" autocomplete="username" />
              </label>
              <label class="field">
                <span>Password</span>
                <input id="registerPassword" type="password" placeholder="Password" autocomplete="new-password" />
              </label>
              <label class="field">
                <span>Confirmar</span>
                <input id="registerPasswordConfirm" type="password" placeholder="Repetir password" autocomplete="new-password" />
              </label>
              
              <label class="field">
                <span>Género</span>
                <select id="registerGender">
                  ${renderGenderOptions("F")}
                </select>
              </label>
            </div>
            <div class="action-row">
              <button class="btn secondary" data-action="register-athlete" type="button">Criar conta</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderLoginOnlineNotice() {
  if (!app.online.enabled) return "";
  let message = "As contas estao sincronizadas com a box.";
  let tone = "online";
  const detail = hasOnlineSyncFailed() ? app.online.lastErrorDetail : "";
  if (isOnlineSyncPending()) {
    message = "A carregar contas online. Espera uns segundos antes de entrar.";
    tone = "pending";
  } else if (hasOnlineSyncFailed()) {
    message = getOnlineFailureMessage();
    tone = "error";
  } else if (app.online.status !== "online") {
    message = "Este dispositivo esta a usar dados locais.";
    tone = "local";
  }
  return `
    <div class="login-sync-notice ${tone}">
      <div>
        <strong>${escapeHtml(getOnlineStatusLabel())}</strong>
        <span>${escapeHtml(message)}</span>
        ${detail ? `<small class="login-sync-detail">${escapeHtml(detail)}</small>` : ""}
      </div>
      ${tone === "error" ? `<button class="btn secondary retry-sync-button" data-action="retry-online-sync" type="button">Tentar novamente</button>` : ""}
    </div>
  `;
}

function getOnlineFailureMessage() {
  if (app.online.lastError === "remote-load-timeout") {
    return "A base online nao respondeu. Confirma a internet e tenta novamente.";
  }
  if (app.online.lastError === "remote-save-timeout") {
    return "A gravação online demorou demasiado. Tenta novamente antes de sair.";
  }
  if (app.online.lastError === "supabase-client-missing") {
    return "Nao consegui carregar a ligacao online. Atualiza a pagina e confirma a internet.";
  }
  if (app.online.lastError === "supabase-client-failed") {
    return "Nao consegui iniciar a ligacao online neste dispositivo.";
  }
  if (app.online.lastError === "remote-save-failed") {
    return "Nao consegui guardar na base online. Tenta novamente.";
  }
  return "Nao consegui carregar a base de dados online neste dispositivo.";
}

function renderAthleteWorkoutPoster(workout, user, options = {}) {
  const canRegister =
    options.canRegister !== undefined ? Boolean(options.canRegister) : app.state.currentRole === "athlete" && user?.role === "athlete";
  const staffInlineMode = Boolean(options.staffInlineMode);
  const showRegisterControls = canRegister || staffInlineMode;
  return `
    <div class="athlete-template-stack">
      <div class="athlete-workout-poster" data-board-title="TREINO" aria-label="${escapeAttr(workout.title)}">
        <div class="poster-board-content">
          ${renderAthleteWarmupBlock(workout, { staffInlineMode })}
          ${
            shouldShowWorkoutStrength(workout)
              ? renderAthletePosterBlock({
                  tone: "strength",
                  label: "STRENGTH",
                  body: getWorkoutStrengthDisplayText(workout),
                  workout,
                  user,
                  mode: "strength",
                  canRegister: showRegisterControls,
                  staffInlineMode,
                })
              : ""
          }
          ${renderAthletePosterBlock({
            tone: "wod",
            label: "WOD",
            body: workout.blocks.metcon,
            workout,
            user,
            mode: "metcon",
            canRegister: showRegisterControls,
            staffInlineMode,
          })}
        </div>
      </div>
    </div>
  `;
}

function shouldShowWorkoutWarmup(workout) {
  return hasProgrammedWarmupContent(normalizeWorkoutBlocks(workout || {}).warmup);
}

function shouldShowWorkoutStrength(workout) {
  return hasWorkoutSectionContent(getWorkoutStrengthDisplayText(workout));
}

function getWorkoutStrengthDisplayText(workout) {
  const blocks = normalizeWorkoutBlocks(workout || {});
  const description = String(blocks.strengthPublicNotes || "").trim();
  // The manually written Strength Descrição is authoritative. A/B set rows are
  // for load entry; they must never replace a full prescription (On Ramp, notes, etc.).
  if (description) return description;
  return normalizeStrengthParts(workout?.strengthParts).length
    ? strengthPartsPrescription(workout.strengthParts)
    : getEditableStrengthText(workout, blocks.strength);
}

function getEditableStrengthText(workout, text = workout?.blocks?.strength || "") {
  if (workout?.strengthParts?.length || getSimpleStrengthPlan(workout)) return text;
  return compactStrengthPrescriptionText(text, workout?.movement || "");
}

function readDailyStrengthText(workout) {
  const field = document.getElementById("workoutStrength");
  if (!field || field.value.trim() === field.defaultValue.trim()) return workout.blocks?.strength || "";
  delete workout.strengthParts;
  delete workout.strengthPlan;
  return field.value.trim();
}

function compactStrengthPrescriptionText(text, fallbackMovement = "") {
  const raw = String(text || "").trim();
  if (!raw) return "";
  if (/(?:^|\n)\s*[A-H]\)\s*(?:Every\b|\d+\s+sets?\b)/i.test(raw)) return raw;
  const rows = parseComplexRowsFromText(raw, fallbackMovement);
  if (rows.length < 2) return raw;
  const intro = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.includes("@"))
    .join("\n");
  const compact = buildComplexStrengthText(intro, rows);
  return compact && compact.length < raw.length ? compact : raw;
}

function isStrengthPublicDescriptionPrimary(body, workout) {
  const description = String(workout?.blocks?.strengthPublicNotes || "").trim();
  return Boolean(description && String(body || "").trim() === description);
}

function hasWorkoutSectionContent(content) {
  return Boolean(String(content || "").trim());
}

function hasProgrammedWarmupContent(content) {
  const normalized = String(content || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return false;
  return !(
    /^sem\s+warm[-\s]?up\s+programado\.?$/.test(normalized) ||
    /^adicionar\s+warm[-\s]?up\.?$/.test(normalized) ||
    /^adicionar\s+aquecimento\.?$/.test(normalized)
  );
}

function renderAthleteWarmupBlock(workout, options = {}) {
  const staffNotes = options.staffInlineMode ? renderCoachWarmupNotesPanel(workout) : "";
  if (!shouldShowWorkoutWarmup(workout)) return staffNotes;
  const blocks = normalizeWorkoutBlocks(workout || {});
  const warmupBlock = renderAthletePosterBlock({
    tone: "warmup",
    label: "WARM UP",
    body: blocks.warmup,
    workout,
    user: null,
    mode: "warmup",
    canRegister: false,
    staffInlineMode: Boolean(options.staffInlineMode),
  });
  return warmupBlock;
}

function renderAthletePosterBlock({ tone, label, body, workout, user, mode, canRegister = false, staffInlineMode = false }) {
  const showRegisterControls = Boolean(canRegister && workout && mode && (user || staffInlineMode));
  const isExpanded = app.state.expandedResultWorkoutId === workout?.id && app.state.expandedResultMode === mode;
  const isFocused = app.ui.focusWorkoutZone === mode;
  const activePanel = showRegisterControls && isExpanded ? renderResultPanel(workout, user, mode, { staffInlineMode }) : "";
  const strengthInfo = mode === "strength" && user && !staffInlineMode && !normalizeStrengthParts(workout?.strengthParts).length ? getStrengthPrStatsForWorkout(workout, user.id) : null;
  const strengthStats = strengthInfo ? renderStrengthPrInlineStats(workout, strengthInfo) : "";
  const benchmarkHistory = mode === "metcon" && user && !staffInlineMode ? renderBenchmarkHistoryCard(workout, user) : "";
  const staffNotesPanel = !staffInlineMode ? "" : mode === "warmup"
    ? renderCoachWarmupNotesPanel(workout)
    : mode === "strength"
      ? renderCoachStrengthNotesPanel(workout, { inline: true })
      : mode === "metcon"
        ? renderCoachWorkoutNotesPanel(workout)
        : "";
  const strengthPublicNotes = mode === "strength" ? String(workout?.blocks?.strengthPublicNotes || "").trim() : "";
  const copyClass = strengthStats ? " poster-zone-copy-with-pr" : "";
  return `
    <div class="poster-zone-wrap poster-zone-wrap-${escapeAttr(mode)}">
      <article id="workout-zone-${escapeAttr(mode)}" class="poster-template-zone ${tone ? `poster-${tone}` : ""} ${isFocused ? "poster-zone-focused" : ""}" data-zone-title="${escapeAttr(label)}">
        <div class="poster-zone-header" aria-hidden="true"></div>
        <div class="poster-zone-body">
          <div class="poster-zone-copy${copyClass}">
            <div class="poster-zone-main-copy"><pre>${escapeHtml(formatPosterWorkoutText(body, mode, workout))}</pre></div>
            ${strengthPublicNotes && !isStrengthPublicDescriptionPrimary(body, workout) ? renderStrengthPublicNotesBox(strengthPublicNotes, "poster") : ""}
            ${strengthStats}
            ${staffNotesPanel ? `<details class="coach-notes-disclosure"><summary>Coach Notes · ${escapeHtml(label)}</summary>${staffNotesPanel}</details>` : ""}
          </div>
          ${benchmarkHistory}
          ${
            showRegisterControls
              ? `<div class="poster-zone-actions">
                  ${renderWorkoutBlockResultButton(workout, user, mode, { staffInlineMode })}
                  ${staffInlineMode ? "" : renderWorkoutResultSummary(workout, user, mode)}
                </div>`
              : ""
          }
        </div>
      </article>
      ${activePanel ? `<div class="poster-result-drawer poster-result-drawer-${escapeAttr(mode)}">${activePanel}</div>` : ""}
    </div>
  `;
}

function renderStrengthPublicNotesBox(notes, variant = "poster") {
  const cleanNotes = String(notes || "").trim();
  if (!cleanNotes) return "";
  const className = variant === "workout" ? "workout-strength-public-extra" : "poster-strength-public-extra";
  return `
    <div class="${className}">
      <pre>${escapeHtml(cleanNotes)}</pre>
    </div>
  `;
}

function renderStrengthPrInlineStats(workout, info) {
  if (!workout || !info || !info.items?.length) return "";
  const loadRows = info.oneRm ? getStrengthPercentageLoads(workout, info.oneRm).slice(0, 4) : [];
  const historyRows = info.items.slice(0, 1).map((item) => renderStrengthHistoryBadge(item)).filter(Boolean);
  if (!loadRows.length && !historyRows.length) return "";

  return `
    <aside class="strength-pr-side-panel">
      ${
        loadRows.length
          ? `<div class="strength-pr-loads-panel">
              <span>Cargas sugeridas</span>
              <div>${loadRows.map((row) => `<strong>${escapeHtml(row)}</strong>`).join("")}</div>
            </div>`
          : ""
      }
      ${
        historyRows.length
          ? `<div class="strength-pr-history-panel">
              <span>PR atual</span>
              <div>${historyRows.join("")}</div>
            </div>`
          : ""
      }
    </aside>
  `;
}

function renderStrengthHistoryBadge(item) {
  if (!item) return "";
  const source = String(item.detail || "").split(" · ").filter(Boolean);
  const date = source.length ? source[source.length - 1] : "";
  const value = String(item.value || item.label || "PR").trim();
  return `
    <strong class="strength-pr-current-badge">
      <span class="strength-pr-current-value">${escapeHtml(value)}</span>
      ${date ? `<span class="strength-pr-current-date">${escapeHtml(date)}</span>` : ""}
    </strong>
  `;
}

function renderStrengthPrStatsCard(workout, user, options = {}) {
  if (!workout || !user) return "";
  const info = getStrengthPrStatsForWorkout(workout, user.id);
  if (!info || !info.items.length) return "";
  const compact = Boolean(options.compact);
  const oneRm = info.oneRm;
  const loadRows = oneRm ? getStrengthPercentageLoads(workout, oneRm).slice(0, compact ? 4 : 6) : [];

  return `
    <aside class="strength-pr-stats-card ${compact ? "compact" : ""}">
      <div class="strength-pr-stats-head">
        <span>Histórico do atleta</span>
        <strong>${escapeHtml(info.movement)}</strong>
      </div>
      <div class="strength-pr-stats-grid">
        ${info.items
          .slice(0, compact ? 2 : 3)
          .map((item) => `
            <div class="strength-pr-stat">
              <span>${escapeHtml(item.label)}</span>
              <strong>${escapeHtml(item.value)}</strong>
              ${item.detail ? `<em>${escapeHtml(item.detail)}</em>` : ""}
            </div>
          `)
          .join("")}
      </div>
      ${
        loadRows.length
          ? `<div class="strength-pr-loads">
              <span>Cargas sugeridas</span>
              <div>${loadRows.map((row) => `<strong>${escapeHtml(row)}</strong>`).join("")}</div>
            </div>`
          : ""
      }
    </aside>
  `;
}

function getStrengthPrStatsForWorkout(workout, userId) {
  const movement = getStrengthStatsMovement(workout);
  if (!movement || !userId) return null;
  const movementKey = normalizeMovementNameForStats(movement);
  const matching = (app.state.prs || []).filter((pr) =>
    pr.userId === userId && normalizeMovementNameForStats(pr.movement) === movementKey
  );
  if (!matching.length) return null;

  const byType = new Map();
  matching.forEach((pr) => {
    const prType = pr.prType || "load";
    if (!byType.has(prType)) byType.set(prType, []);
    byType.get(prType).push(pr);
  });

  const order = ["one_rm", "three_rm", "five_rm", "load", "max_reps", "benchmark_time", "benchmark_score"];
  const bests = [...byType.entries()]
    .map(([prType, items]) => ({ prType, best: getBestPrFromList(items, prType) }))
    .filter((item) => item.best)
    .sort((a, b) => {
      const aIndex = order.includes(a.prType) ? order.indexOf(a.prType) : 99;
      const bIndex = order.includes(b.prType) ? order.indexOf(b.prType) : 99;
      if (aIndex !== bIndex) return aIndex - bIndex;
      return String(b.best.date || "").localeCompare(String(a.best.date || ""));
    });

  const items = bests.map(({ prType, best }) => {
    const label = best.estimated && prType === "one_rm" ? "1RM estimado" : prTypes[prType]?.label || "PR";
    const source = formatPrSourceValue(best);
    const value = formatPrValue(best);
    const date = best.date ? formatDateShort(best.date) : "";
    const detail = [source && source !== value ? source : "", date].filter(Boolean).join(" · ");
    return { prType, best, label, value, detail };
  });

  const oneRmItem = bests.find((item) => item.prType === "one_rm");
  const oneRm = oneRmItem ? numericLoad(oneRmItem.best.rawValue || oneRmItem.best.value) : NaN;
  return {
    movement,
    items,
    oneRm: Number.isFinite(oneRm) && oneRm > 0 ? oneRm : 0,
  };
}

function getStrengthStatsMovement(workout) {
  const configuredMovement = cleanMovementNameForStats(workout?.movement || "");
  if (configuredMovement && !/^treino$/i.test(configuredMovement)) return configuredMovement;

  const rows = parseComplexRowsFromText(workout?.blocks?.strength || "", "");
  const counts = new Map();
  rows.forEach((row) => {
    const movement = cleanMovementNameForStats(row.movement || row.work || "");
    if (!movement) return;
    const key = normalizeMovementNameForStats(movement);
    const current = counts.get(key) || { movement, count: 0 };
    current.count += 1;
    counts.set(key, current);
  });
  const best = [...counts.values()].sort((a, b) => b.count - a.count)[0];
  return best?.movement || "";
}

function cleanMovementNameForStats(value) {
  return String(value || "")
    .replace(/^reps\s+/i, "")
    .replace(/^rep\s+/i, "")
    .replace(/^x\s+/i, "")
    .replace(/\s*@.*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeMovementNameForStats(value) {
  return cleanMovementNameForStats(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getStrengthPercentageLoads(workout, oneRm) {
  if (!Number.isFinite(oneRm) || oneRm <= 0) return [];
  const seen = new Set();
  const matches = String(workout?.blocks?.strength || "").matchAll(/@(\d+(?:[.,]\d+)?)(?:\s*[-–—]\s*(\d+(?:[.,]\d+)?))?\s*%/g);
  return [...matches].flatMap((match) => {
    const percents = [match[1], match[2]].filter(Boolean).map((value) => Number(String(value).replace(",", ".")));
    return percents
      .filter((percent) => Number.isFinite(percent) && percent > 0 && percent < 100)
      .map((percent) => {
        const key = String(percent);
        if (seen.has(key)) return "";
        seen.add(key);
        const load = roundLoadToNearest(oneRm * percent / 100, 2.5);
        return `${formatPrNumber(percent)}% ≈ ${formatLoadNumber(load)} kg`;
      })
      .filter(Boolean);
  });
}

function roundLoadToNearest(value, step = 2.5) {
  if (!Number.isFinite(value)) return value;
  return Math.round(value / step) * step;
}

function renderStrengthComplexTable(workout, existing) {
  if (!usesStrengthSetLoadEntry(workout)) return "";
  const rows = getStrengthComplexRows(workout, existing);
  return `
    <div class="complex-table-wrap">
      <div class="section-heading compact">
        <h3>Registo por set</h3>
        <span class="chip blue">carga por linha</span>
      </div>
      <div class="complex-set-list complex-score-table">
        <div class="complex-score-header" aria-hidden="true">
          <span>Reps</span>
          <span>Movimento</span>
          <span>Percentagem</span>
          <span>Carga</span>
        </div>
        ${renderStrengthComplexScoreRowsGrouped(rows)}
      </div>
    </div>
  `;
}

function renderStrengthComplexRow(row, index) {
  const setNumber = index + 1;
  const status = row.status || "done";
  const split = splitComplexWork(row.work);
  const reps = row.reps || split.reps;
  const movement = row.movement || split.movement;
  return `
    <div class="complex-set-row">
      <span class="complex-set-number">${setNumber}</span>
      <label class="field">
        <span>Trabalho</span>
        <input id="complexWork-${setNumber}" value="${escapeAttr(row.work)}" />
      </label>
      <label class="field narrow">
        <span>%</span>
        <input id="complexPercent-${setNumber}" value="${escapeAttr(row.percent)}" placeholder="65-68%" />
      </label>
      <label class="field narrow">
        <span>Carga</span>
        <input id="complexLoad-${setNumber}" value="${escapeAttr(row.load)}" inputmode="decimal" placeholder="kg" />
      </label>
      <label class="field">
        <span>Estado</span>
        <select id="complexStatus-${setNumber}">
          <option value="done" ${status === "done" ? "selected" : ""}>Feito</option>
          <option value="failed" ${status === "failed" ? "selected" : ""}>Falhou</option>
          <option value="skipped" ${status === "skipped" ? "selected" : ""}>Não fez</option>
        </select>
      </label>
    </div>
  `;
}

// Mantém os índices reais das séries para que o registo das cargas não seja alterado.
// Nos treinos A/B/C, separa visualmente as partes sem repetir o título em cada set.
function renderStrengthComplexScoreRowsGrouped(rows = []) {
  let lastPart = "";
  return rows.map((row, index) => {
    const part = String(row.part || "").trim();
    let heading = "";
    if (part && part !== lastPart) {
      const movement = String(row.movement || splitComplexWork(row.work).movement || "").trim();
      heading = `
        <div class="complex-strength-part-heading" role="heading" aria-level="4"
          style="margin:${index ? "14px" : "6px"} 0 5px;padding:12px 14px;border-radius:9px;background:#e6edf5;border-left:5px solid #34658a;color:#142d43;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <strong style="font-size:1rem;letter-spacing:.03em">PARTE ${escapeHtml(part)}</strong>
          ${movement ? `<span style="font-size:.85rem;overflow-wrap:anywhere">${escapeHtml(movement)}</span>` : ""}
        </div>`;
    }
    lastPart = part;
    return heading + renderStrengthComplexScoreRow(row, index);
  }).join("");
}

function renderStrengthComplexScoreRow(row, index) {
  const setNumber = index + 1;
  const status = row.status || "done";
  const split = splitComplexWork(row.work);
  const reps = row.reps || split.reps;
  const movement = row.movement || split.movement;
  return `
    <div class="complex-set-row complex-score-row">
      <input id="complexPart-${setNumber}" type="hidden" value="${escapeAttr(row.part || "")}" />
      <label class="field complex-reps-field">
        <span>Reps</span>
        <span class="complex-readonly-value">${escapeHtml(reps)}</span>
        <input id="complexReps-${setNumber}" type="hidden" value="${escapeAttr(reps)}" />
      </label>
      <label class="field complex-movement-field">
        <span>Movimento</span>
        <span class="complex-readonly-value complex-movement-value">${escapeHtml(movement)}</span>
        <input id="complexMovement-${setNumber}" type="hidden" value="${escapeAttr(movement)}" />
      </label>
      <label class="field complex-percent-field">
        <span>Percentagem</span>
        <span class="complex-readonly-value">${escapeHtml(formatPercentForInput(row.percent))}</span>
        <input id="complexPercent-${setNumber}" type="hidden" value="${escapeAttr(formatPercentForInput(row.percent))}" />
      </label>
      <label class="field complex-result-field">
        <span>Carga</span>
        <input id="complexLoad-${setNumber}" value="${escapeAttr(row.load)}" inputmode="decimal" placeholder="Inserir carga" />
      </label>
      <input id="complexWork-${setNumber}" type="hidden" value="${escapeAttr(row.work || buildComplexWork(reps, movement))}" />
      <input id="complexStatus-${setNumber}" type="hidden" value="${escapeAttr(status === "done" ? "" : status)}" />
    </div>
  `;
}

function getStrengthComplexRows(workout, existing) {
  const savedRows = normalizeComplexSets(existing?.strengthSets);
  const parts = normalizeStrengthParts(workout?.strengthParts);
  if (parts.length) {
    let offset = 0;
    return parts.flatMap((part) => {
      const partRows = part.rows.map((row, setIndex) => {
        const split = splitComplexWork(row.work);
        const saved = savedRows[offset + setIndex] || {};
        return {
          part: part.id, reps: split.reps || "", movement: split.movement || row.work,
          work: row.work, percent: row.percent,
          load: (saved.part && saved.part !== part.id) || (saved.part && saved.work && saved.work !== row.work) ? "" : (saved.load || ""),
          status: saved.part && saved.part !== part.id ? "skipped" : (saved.status || (saved.load ? "done" : "")),
        };
      });
      offset += part.rows.length;
      return partRows;
    });
  }
  const timedRows = getTimedStrengthRows(workout);
  if (timedRows.length) {
    return timedRows.map((row, index) => {
      const saved = savedRows[index] || {};
      return { ...row, load: saved.load || "", status: saved.status || (saved.load ? "done" : "") };
    });
  }
  const parsedRows = getPlannedStrengthRows(workout);
  if (parsedRows.length) {
    const emomCount = getEmomRepeatCount(getComplexBuilderIntro(workout));
    const plannedRows =
      parsedRows.length === 1 && emomCount > 1
        ? Array.from({ length: Math.max(emomCount, savedRows.length) }, () => ({ ...parsedRows[0] }))
        : parsedRows;
    return plannedRows.map((planned, index) => {
      const saved = savedRows[index] || {};
      return {
        reps: planned.reps || "",
        movement: planned.movement || workout.movement || "",
        work: planned.work || buildComplexWork(planned.reps, planned.movement || workout.movement),
        percent: planned.percent || "",
        load: saved.load || "",
        status: saved.status || (saved.load ? "done" : ""),
      };
    });
  }
  if (savedRows.length) return savedRows;
  return [{
    reps: "",
    movement: workout.movement || "",
    work: workout.movement || "",
    percent: "",
    load: "",
    status: "skipped",
  }];
}

function getTimedStrengthRows(workout) {
  if (getSimpleStrengthPlan(workout)) return [];
  const text = workout?.blocks?.strength || workout?.blocks?.strengthPublicNotes || "";
  const rows = [];
  let part = "";
  let count = 0;
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    const heading = line.match(/^([A-H])\)\s*Every\s+\d{1,2}:\d{2}\s*[×x]\s*(\d+)\s*sets?\b/i);
    if (heading) {
      part = heading[1].toUpperCase();
      count = Math.min(30, Number(heading[2]));
      continue;
    }
    if (!count) continue;
    const parsed = parseComplexRowsFromText(line, workout?.movement);
    if (!parsed.length) continue;
    const row = parsed[0];
    for (let index = 0; index < count; index += 1) rows.push({ ...row, part });
    count = 0;
  }
  return rows;
}

function parseComplexRowsFromText(text, fallbackMovement = "") {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.includes("@"))
    .flatMap((line) => {
      const [workRaw, ...percentParts] = line.split("@");
      const percent = normalizePercentValue(percentParts.join("@"));
      if (!isPercentLike(percent)) return [];
      return expandComplexWorkRows(workRaw, fallbackMovement).map(({ reps, movement, work }) => ({
        reps,
        movement,
        work,
        percent,
        load: "",
        status: "done",
      }));
    })
    .filter((row) => row.reps || row.movement || row.work || row.percent);
}

function expandComplexWorkRows(workRaw, fallbackMovement = "") {
  const raw = String(workRaw || "").trim();
  const multiplier = raw.match(/^(\d+)\s*x\s*(.+)$/i);
  if (multiplier) {
    const setCount = Math.max(1, Math.min(20, Number(multiplier[1])));
    const inner = multiplier[2].replace(/^\((.*)\)$/, "$1").trim();
    const split = splitComplexWork(inner, fallbackMovement);
    const reps = split.reps || (inner.match(/^(\d+(?:[.,]\d+)?)/)?.[1] || "");
    const movement = split.movement || String(fallbackMovement || "").trim();
    const work = buildComplexWork(reps, movement) || inner || String(fallbackMovement || "").trim();
    return Array.from({ length: setCount }, () => ({
      reps,
      movement,
      work,
    }));
  }
  const { reps, movement } = splitComplexWork(raw, fallbackMovement);
  return [
    {
      reps,
      movement,
      work: buildComplexWork(reps, movement) || raw,
    },
  ];
}

function isPercentLike(value) {
  const target = String(value || "").trim().replace(/\s+/g, "");
  const numericTarget = "\\d+(?:[.,]\\d+)?(?:-\\d+(?:[.,]\\d+)?)?";
  return new RegExp(`^(?:${numericTarget}%?|rpe${numericTarget}(?:/10)?|${numericTarget}(?:/10)?(?:rpe)?)$`, "i").test(target);
}

function readStrengthComplexSets() {
  const renderedCount = document.querySelectorAll('[id^="complexLoad-"]').length;
  const rowCount = Math.max(16, renderedCount);
  return Array.from({ length: rowCount }, (_, index) => index + 1)
    .map((setNumber) => {
      const reps = valueOf(`complexReps-${setNumber}`);
      const movement = valueOf(`complexMovement-${setNumber}`);
      const work = valueOf(`complexWork-${setNumber}`) || buildComplexWork(reps, movement);
      const load = valueOf(`complexLoad-${setNumber}`);
      const requestedStatus = valueOf(`complexStatus-${setNumber}`);
      return {
        reps,
        movement,
        part: valueOf(`complexPart-${setNumber}`),
        work: buildComplexWork(reps, movement) || work,
        percent: normalizePercentValue(valueOf(`complexPercent-${setNumber}`)),
        load,
        status: requestedStatus === "failed" ? "failed" : load ? "done" : "skipped",
      };
    })
    .filter((row) => row.reps || row.movement || row.work || row.percent || row.load);
}

function normalizeComplexSets(sets) {
  if (!Array.isArray(sets)) return [];
  return sets
    .map((row) => {
      const split = splitComplexWork(row.work || "");
      const reps = String(row.reps || split.reps || "").trim();
      const movement = String(row.movement || split.movement || "").trim();
      const work = buildComplexWork(reps, movement) || String(row.work || "").trim();
      const load = String(row.load || "").trim();
      const requestedStatus = String(row.status || "").trim();
      return {
        reps,
        movement,
        part: String(row.part || "").trim(),
        work,
        percent: normalizePercentValue(row.percent),
        load,
        status: requestedStatus === "failed" ? "failed" : load ? "done" : "skipped",
      };
    })
    .filter((row) => row.reps || row.movement || row.work || row.percent || row.load);
}

function splitComplexWork(work, fallbackMovement = "") {
  const raw = String(work || "").trim();
  if (!raw) return { reps: "", movement: String(fallbackMovement || "").trim() };
  const numericOnly = raw.match(/^(\d+(?:[.,]\d+)?)$/);
  if (numericOnly) return { reps: numericOnly[1], movement: String(fallbackMovement || "").trim() };
  const match = raw.match(/^(\d+(?:[.,]\d+)?)\s+(.+)$/);
  if (!match) return { reps: "", movement: raw || String(fallbackMovement || "").trim() };
  return { reps: match[1], movement: match[2].trim() || String(fallbackMovement || "").trim() };
}

function buildComplexWork(reps, movement) {
  return [String(reps || "").trim(), String(movement || "").trim()].filter(Boolean).join(" ");
}

function normalizePercentValue(value) {
  return String(value || "").trim().replace(/^@+/, "").replace(/[–—]/g, "-").replace(/\s+/g, "");
}

function formatPercentForInput(value) {
  const percent = normalizePercentValue(value);
  return percent ? `@${formatPercentForDisplay(percent)}` : "";
}

function formatPercentForDisplay(value) {
  return String(value || "").replace(/(\d(?:[.,]\d+)?)-(\d)/g, "$1–$2");
}

function getBestCompletedComplexLoad(sets) {
  const loads = normalizeComplexSets(sets)
    .filter((row) => row.status === "done")
    .map((row) => numericLoad(row.load))
    .filter((load) => Number.isFinite(load) && load > 0);
  if (!loads.length) return "";
  return String(Math.max(...loads));
}

function getBestCompletedComplexSet(sets) {
  return normalizeComplexSets(sets)
    .filter((row) => row.status === "done" && isPositiveLoad(row.load))
    .sort((a, b) => numericLoad(b.load) - numericLoad(a.load))[0];
}

function numericLoad(value) {
  const match = String(value || "").replace(",", ".").match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : NaN;
}

function isPositiveLoad(value) {
  const load = numericLoad(value);
  return Number.isFinite(load) && load > 0;
}

function getComplexResultBestLoad(result, sets = result?.strengthSets) {
  const candidates = [result?.prRawValue, result?.strengthLoad, result?.load, getBestCompletedComplexLoad(sets)];
  return candidates.find((candidate) => isPositiveLoad(candidate)) || "";
}

function isComplexCompletionOnlyScore(value) {
  return /^\s*\d+\s*\/\s*\d+\s*sets completos\s*$/i.test(String(value || ""));
}

function normalizeLegacyComplexStrengthResult(result, workouts = []) {
  if (!Array.isArray(result?.strengthSets)) return result;
  const strengthSets = normalizeComplexSets(result.strengthSets);
  const workout = (workouts || []).find((item) => isResultForWorkout(result, item.id, item.date));
  const normalized = { ...result, strengthSets };
  if (usesStrengthSetLoadEntry(workout) && isComplexCompletionOnlyScore(result.strengthScore) && !getComplexResultBestLoad(normalized, strengthSets)) {
    return { ...normalized, strengthScore: "", strengthLoad: "", load: "", prRawValue: "" };
  }
  return normalized;
}

function validateStrengthLoadInputs(rawValue, strengthSets = [], strengthType = "", prType = "load") {
  const loads =
    normalizeComplexSets(strengthSets).length
      ? [
          ...normalizeComplexSets(strengthSets).filter((row) => row.load).map((row) => row.load),
          ...(rawValue ? [rawValue] : []),
        ]
      : rawValue
        ? [rawValue]
        : [];
  const config = prTypes[prType] || prTypes.load;
  const invalid = loads.some((load) => {
    if (config.unit === "tempo") return !normalizeTimeScore(load);
    const value = numericLoad(load);
    return !Number.isFinite(value) || value <= 0;
  });
  if (!invalid) return "";
  if (config.unit === "tempo") return "O tempo da força tem de ser válido. Ex: 7:42.";
  return normalizeComplexSets(strengthSets).length || config.unit === "kg"
    ? "A carga da força tem de ser maior que zero."
    : "O valor do PR tem de ser um número maior que zero.";
}

function formatComplexStrengthScore(sets, bestLoad) {
  const normalized = normalizeComplexSets(sets);
  if (!isPositiveLoad(bestLoad)) return "";
  const parts = [...new Set(normalized.map((row) => row.part).filter(Boolean))];
  if (parts.length) return parts.map((part) => {
    const rows = normalized.filter((row) => row.part === part);
    const done = rows.filter((row) => row.status === "done" && isPositiveLoad(row.load));
    const top = getBestCompletedComplexLoad(done);
    return `${part}: ${done.length}/${rows.length} sets${top ? ` · ${formatScoreWithUnit(top, "kg")}` : ""}`;
  }).join(" | ");
  const completed = normalized.filter((row) => row.status === "done" && isPositiveLoad(row.load)).length;
  const base = `${completed}/${normalized.length || completed} sets completos`;
  return `${base} - top set ${formatScoreWithUnit(bestLoad, "kg")}`;
}

function renderAthleteDataSummary(user) {
  const results = getResultsForUser(user.id);
  const strengthCount = results.filter((result) => {
    const workout = getWorkoutForResult(result);
    return Boolean(workout && getStrengthScore(result, workout));
  }).length;
  const metconCount = results.filter((result) => Boolean(getMetconScore(result))).length;
  const prCount = app.state.prs.filter((pr) => pr.userId === user.id).length;
  const lastResult = [...results].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0];
  const lastWorkout = lastResult ? getWorkoutForResult(lastResult) : null;
  const lastLabel = lastResult
    ? `${formatDateShort(lastResult.workoutDate || lastWorkout?.date || isoDate(new Date(lastResult.createdAt || Date.now())))} · ${
        getMetconScore(lastResult) || (lastWorkout ? getStrengthScore(lastResult, lastWorkout) : "") || "resultado"
      }`
    : "sem resultados";
  return `
    <div class="person-data-summary">
      <span>${strengthCount} força</span>
      <span>${metconCount} WOD</span>
      <span>${prCount} PRs</span>
      <span>último: ${escapeHtml(lastLabel)}</span>
    </div>
  `;
}

function formatPosterWorkoutText(body, mode, workout = null) {
  if (mode === "strength") {
    // Never reinterpret a manual description into sets; this loses On Ramp,
    // independently prescribed movements, intervals and technique cues.
    if (String(workout?.blocks?.strengthPublicNotes || "").trim() || normalizeStrengthParts(workout?.strengthParts).length) {
      return String(body || "").trim();
    }
    const rows = parseComplexRowsFromText(body, workout?.movement || "");
    if (rows.length >= 2) {
      const introLines = String(body || "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && !line.includes("@"));
      return [...introLines, ...rows.map(formatStrengthSetDisplay)].filter(Boolean).join("\n");
    }
  }
  const lines = String(body || "")
    .replace(/\r\n?/g, "\n")
    .split("\n");
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines.at(-1).trim()) lines.pop();
  return lines
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      return mode === "strength"
        ? formatPosterStrengthLine(trimmed, workout?.movement || "")
        : normalizePosterAtSpacing(trimmed);
    })
    .join("\n");
}

function formatPosterStrengthLine(line, fallbackMovement = "") {
  const simpleSet = line.match(/^(\d+(?:[.,]\d+)?)\s*@\s*([0-9]+(?:[.,][0-9]+)?(?:\s*-\s*[0-9]+(?:[.,][0-9]+)?)?%?)$/);
  if (!simpleSet) return normalizePosterAtSpacing(line);
  const reps = simpleSet[1].replace(",", ".");
  const percent = ensurePercentSymbol(simpleSet[2]);
  const movement = String(fallbackMovement || "").trim();
  return [reps, "reps", movement, `@${percent}`].filter(Boolean).join(" ");
}

function formatStrengthSetDisplay(row) {
  const reps = String(row.reps || "").replace(",", ".");
  const movement = String(row.movement || "").trim();
  const percent = ensurePercentSymbol(row.percent);
  return [reps, "reps", movement, `@${percent}`].filter(Boolean).join(" ");
}

function normalizePosterAtSpacing(line) {
  return String(line || "").replace(/\s*@\s*/g, " @ ");
}

function ensurePercentSymbol(value) {
  const trimmed = String(value || "").replace(/\s+/g, "");
  if (!trimmed || /rpe/i.test(trimmed) || /\/10$/i.test(trimmed)) return trimmed;
  return trimmed.endsWith("%") ? trimmed : `${trimmed}%`;
}

function renderWorkoutResultSummary(workout, user, mode) {
  const result = getUserWorkoutResult(workout, user);
  if (!result) return "";
  const isStrength = mode === "strength";
  const score = isStrength ? getStrengthScore(result, workout) : getMetconScore(result);
  if (!score) return "";
  const detail = isStrength ? getStrengthDetail(result, workout) : getMetconDetail(result);
  return `
    <div class="saved-result-summary">
      <span>${isStrength ? "Força registada" : "WOD registado"}</span>
      <strong>${escapeHtml(score)}</strong>
      ${detail ? `<p>${escapeHtml(detail)}</p>` : ""}
    </div>
  `;
}

function renderWorkoutAccessCodePanel(workout) {
  return `
    <div style="height:16px"></div>
    <section class="workout-block access-code-panel">
      <div class="section-heading">
        <h3>Desbloqueio da aula</h3>
        <span class="chip gold">PIN</span>
      </div>
      <div class="access-code-layout">
        <div>
          <p class="item-sub">Mostra este código na aula para desbloquear o treino antes das ${escapeHtml(workout.unlockTime)}.</p>
          <div class="access-code-value">${escapeHtml(getWorkoutAccessCode(workout))}</div>
        </div>
      </div>
    </section>
  `;
}

function renderPseudoQr(seed) {
  const bits = buildQrBits(seed);
  return `
    <div class="qr-code" aria-label="Código visual da aula">
      ${bits.map((active) => `<span class="${active ? "on" : ""}"></span>`).join("")}
    </div>
  `;
}

function formatAttendanceSummary(classEntry) {
  const counts = getAttendanceCounts(classEntry);
  return `${counts.booked} reservas · ${counts.present} presenças · ${counts.absent} faltas · ${counts.pending} por marcar`;
}

function getAttendanceCounts(classEntry) {
  const booked = (classEntry.attendees || []).length;
  const present = (classEntry.present || []).filter((id) => (classEntry.attendees || []).includes(id)).length;
  const absent = (classEntry.absent || []).filter((id) => (classEntry.attendees || []).includes(id)).length;
  return {
    booked,
    present,
    absent,
    pending: Math.max(0, booked - present - absent),
  };
}

function renderClassRoster(classEntry) {
  const athletes = (classEntry.attendees || []).map((id) => getUser(id)).filter(Boolean);
  const expanded = app.state.expandedClassRosterId === classEntry.id;
  const availableAthletes = getAthletes().filter((athlete) => !getBookedClass(classEntry.date, athlete.id));
  const selectId = `addAthleteToClass-${domSafeId(classEntry.id)}`;
  return `
    <div class="class-roster-wrap">
      <div class="quick-add-athlete">
        <label class="field">
          <span>Adicionar atleta à aula</span>
          <select id="${escapeAttr(selectId)}" ${availableAthletes.length ? "" : "disabled"}>
            ${
              availableAthletes.length
                ? availableAthletes
                    .map((athlete) => `<option value="${athlete.id}">${escapeHtml(athlete.name)}</option>`)
                    .join("")
                : `<option value="">Sem atletas livres neste dia</option>`
            }
          </select>
        </label>
        <button class="btn secondary" data-action="add-athlete-to-class" data-class-id="${classEntry.id}" data-select-id="${escapeAttr(selectId)}" type="button" ${availableAthletes.length ? "" : "disabled"}>
          Adicionar
        </button>
      </div>
      <button class="reaction-button" data-action="toggle-class-roster" data-class-id="${classEntry.id}" type="button">
        ${expanded ? "Esconder presenças" : `Ver presenças (${athletes.length})`}
      </button>
      ${
        expanded
          ? `<div class="attendance-list class-roster">
              ${
                athletes.length
                  ? athletes
                      .map((athlete) => {
                        const isPresent = (classEntry.present || []).includes(athlete.id);
                        const isAbsent = (classEntry.absent || []).includes(athlete.id);
                        const status = isPresent ? "Presente" : isAbsent ? "Falta" : "Por marcar";
                        return `
                          <div class="attendance-row">
                            <div>
                              <strong>${escapeHtml(athlete.name)}</strong>
                              <span>${escapeHtml(status)}</span>
                            </div>
                            <div class="attendance-actions">
                              <button class="attendance-chip ${isPresent ? "present" : ""}" data-action="set-attendance" data-class-id="${classEntry.id}" data-user-id="${athlete.id}" data-status="present" type="button">
                                Presente
                              </button>
                              <button class="attendance-chip ${isAbsent ? "absent" : ""}" data-action="set-attendance" data-class-id="${classEntry.id}" data-user-id="${athlete.id}" data-status="absent" type="button">
                                Falta
                              </button>
                            </div>
                          </div>
                        `;
                      })
                      .join("")
                  : `<p class="item-sub">Sem reservas nesta aula.</p>`
              }
            </div>`
          : ""
      }
    </div>
  `;
}

function renderWorkoutCodeUnlockForm(workout) {
  return `
    <div class="code-unlock-box">
      <label class="field">
        <span>Código da aula</span>
        <input id="workoutAccessCodeInput" inputmode="numeric" maxlength="6" placeholder="Código" />
      </label>
      <button class="btn" data-action="unlock-with-code" data-date="${escapeHtml(workout.date)}" type="button">Desbloquear treino</button>
    </div>
  `;
}

function renderWorkoutBlockResultButton(workout, user, mode, options = {}) {
  const staffInlineMode = Boolean(options.staffInlineMode);
  const compareUser = staffInlineMode ? getSelectedAdminResultAthlete(getAthletes()) : user;
  const existing = compareUser ? getUserWorkoutResult(workout, compareUser) : null;
  const expanded = app.state.expandedResultWorkoutId === workout.id && app.state.expandedResultMode === mode;
  const isStrength = mode === "strength";
  const hasResult = isStrength
    ? Boolean(existing?.strengthScore || existing?.prRawValue || existing?.strengthNotes)
    : Boolean(existing?.metconScore || existing?.metconNotes);
  const label = isStrength
    ? expanded
      ? "Fechar força"
      : hasResult
      ? "Editar força"
      : "Registar força"
    : expanded
    ? "Fechar WOD"
    : hasResult
    ? "Editar WOD"
    : "Registar WOD";
  return `
    <button class="btn result-toggle-button ${expanded ? "secondary" : ""}" data-action="toggle-result-form" data-workout-id="${escapeAttr(workout.id)}" data-mode="${escapeAttr(mode)}" type="button">
      ${label}
    </button>
  `;
}

function renderResultPanel(workout, user, mode, options = {}) {
  if (app.state.expandedResultWorkoutId !== workout.id || app.state.expandedResultMode !== mode) return "";
  return options.staffInlineMode ? renderAdminInlineResultPanel(workout, mode) : renderResultForm(workout, user, mode);
}

function renderBookingPanel(date, user) {
  if (!SHOW_CLASS_FEATURES) return "";
  if (!user || user.role !== "athlete") return "";
  const classes = getClassesForDate(date);
  if (!shouldShowBookingPanel(date, classes)) return "";
  const bookedClass = getBookedClass(date, user.id);
  return `
    <section class="workout-block booking-panel">
      <div class="section-heading">
        <h3>Reserva de aula</h3>
        <span class="chip blue">abre ${BOOKING_WINDOW_HOURS}h antes</span>
      </div>
      ${
        bookedClass
          ? `<p class="item-sub">Tens reserva para as ${escapeHtml(bookedClass.time)}-${escapeHtml(bookedClass.endTime)}.</p>`
          : `<p class="item-sub">Escolhe a aula que consegues fazer. Podes cancelar antes de começar.</p>`
      }
      <div class="class-grid booking-grid">
        ${
          classes.length
            ? classes.map((classEntry) => renderBookingCard(classEntry, user, bookedClass)).join("")
            : `<div class="empty-state"><h3>Sem aulas neste dia</h3><p>O coach ainda não criou horários para este dia.</p></div>`
        }
      </div>
    </section>
  `;
}

function shouldShowBookingPanel(date, classes) {
  if (!SHOW_CLASS_FEATURES) return false;
  const now = new Date();
  if (!classes.length) {
    return localDateTime(date, "23:59") >= now;
  }
  return classes.some((classEntry) => {
    const startAt = localDateTime(classEntry.date, classEntry.time);
    return !classEntry.ended && now < startAt;
  });
}

function renderBookingCard(classEntry, user, bookedClass) {
  const status = getBookingStatus(classEntry, user.id);
  const isBooked = Boolean(bookedClass && bookedClass.id === classEntry.id);
  const bookedElsewhere = Boolean(bookedClass && bookedClass.id !== classEntry.id);
  const canBook = status.canBook && !isBooked;
  const canCancel = status.canCancel && isBooked;
  return `
    <div class="class-box ${isBooked ? "selected" : ""}">
      <div class="item-title">${escapeHtml(classEntry.time)}-${escapeHtml(classEntry.endTime)}</div>
      <p class="item-sub">${escapeHtml(status.label)}</p>
      <div class="meta-row">
        <span class="chip">${(classEntry.attendees || []).length} reservas</span>
        <span class="chip ${classEntry.ended ? "green" : "gold"}">${classEntry.ended ? "terminada" : "por fechar"}</span>
      </div>
      <div class="action-row" style="justify-content:flex-start">
        ${
          isBooked
            ? `<button class="btn secondary" data-action="cancel-class" data-class-id="${classEntry.id}" type="button" ${canCancel ? "" : "disabled"}>Cancelar</button>`
            : `<button class="btn" data-action="book-class" data-class-id="${classEntry.id}" type="button" ${canBook ? "" : "disabled"}>${bookedElsewhere ? "Trocar para esta" : "Reservar"}</button>`
        }
      </div>
    </div>
  `;
}

function renderUserPickers() {
  const athletes = getAthletes();
  app.els.athleteSelect.innerHTML = athletes
    .map((athlete) => `<option value="${athlete.id}">${escapeHtml(athlete.name)}</option>`)
    .join("");
  app.els.athleteSelect.value = app.state.currentUserId;

  const staff = getStaffUsers();
  app.els.staffSelect.innerHTML = staff
    .map((member) => `<option value="${member.id}">${escapeHtml(member.name)} (${escapeHtml(roleLabel(member.role))})</option>`)
    .join("");
  app.state.currentStaffId = app.state.currentStaffId || staff[0]?.id || "coach";
  app.els.staffSelect.value = app.state.currentStaffId;
}

function renderNavigation() {
  app.els.navButtons.forEach((button) => {
    const adminOnly = button.dataset.view === "admin";
    button.classList.toggle("hidden", adminOnly && !canManage());
    button.classList.toggle("active", button.dataset.view === app.state.activeView);
  });
}

function renderStatusStrip() {
  const workout = getWorkout(app.state.selectedDate) || getTodayWorkout();
  const access = getAccess(workout);
  const results = getResultsForWorkout(workout.id);
  const recentPrs = app.state.prs.filter((pr) => daysBetween(pr.date, isoDate(new Date())) <= 14);
  const weekProgrammed = app.state.workouts.filter((item) => item.published).length;

  app.els.statusStrip.innerHTML = `
    <div class="status-tile">
      <strong>${access.unlocked ? "Aberto" : "Fechado"}</strong>
      <span>${escapeHtml(access.shortLabel)}</span>
    </div>
    <div class="status-tile">
      <strong>${weekProgrammed}</strong>
      <span>treinos programados esta semana</span>
    </div>
    <div class="status-tile">
      <strong>${results.length}</strong>
      <span>resultados no treino selecionado</span>
    </div>
    <div class="status-tile">
      <strong>${recentPrs.length}</strong>
      <span>PRs registados nos últimos 14 dias</span>
    </div>
    <div class="status-tile">
      <strong>${escapeHtml(getOnlineStatusLabel())}</strong>
      <span>estado da sincronização</span>
    </div>
  `;
}

function renderSidePanel() {
  if (app.state.currentRole === "athlete") {
    app.els.sidePanel.innerHTML = "";
    return;
  }

  const user = getSessionUser();
  const workout = getWorkout(app.state.selectedDate) || getTodayWorkout();
  const access = getAccess(workout);
  const classInfo = user?.role === "athlete" ? getAthleteClass(workout.date, user) : null;
  const topResults = getSortedLeaderboard(workout, "metcon").slice(0, 3);
  const recentFeed = getVisibleFeed().slice(0, 3);

  app.els.sidePanel.innerHTML = `
    <div class="side-stack">
      ${
        canManage()
          ? `<div class="side-card">
              <h3>Estado</h3>
              <ul class="mini-list">
                <li><span>Treino</span><strong>${access.unlocked ? "Visível" : "Bloqueado"}</strong></li>
                <li><span>Libertação</span><strong>${escapeHtml(workout.unlockTime)}</strong></li>
                <li><span>Data</span><strong>${escapeHtml(formatDateShort(workout.date))}</strong></li>
                ${
                  classInfo
                    ? `<li><span>Aula</span><strong>${escapeHtml(classInfo.time)}-${escapeHtml(classInfo.endTime)}</strong></li>`
                    : ""
                }
              </ul>
            </div>`
          : ""
      }

      <div class="side-card">
        <h3>Top do treino</h3>
        ${
          topResults.length
            ? `<ul class="mini-list">${topResults
                .map(
                  (row) =>
                    `<li><span>${escapeHtml(getUser(row.userId)?.name || "Atleta")}</span><strong>${escapeHtml(
                      getMetconScore(row)
                    )}</strong></li>`
                )
                .join("")}</ul>`
            : `<p class="item-sub">Ainda sem resultados visíveis.</p>`
        }
      </div>

      <div class="side-card">
        <h3>Comunidade</h3>
        ${
          recentFeed.length
            ? `<ul class="mini-list">${recentFeed
                .map(
                  (item) =>
                    `<li><span>${escapeHtml(getUser(item.userId)?.name || "Atleta")}</span><strong>${escapeHtml(
                      compactFeedText(item.text)
                    )}</strong></li>`
                )
                .join("")}</ul>`
            : `<p class="item-sub">Sem atividade visível.</p>`
        }
      </div>
    </div>
  `;
}

function renderToday() {
  const workout = getWorkout(app.state.selectedDate) || getTodayWorkout();
  app.state.selectedDate = workout.date;
  const access = getAccess(workout);
  const user = getCurrentUser();
  const bookingPanel = renderBookingPanel(workout.date, user);
  const strengthType = getEffectiveStrengthScoreType(workout);
  const canRegister = app.state.currentRole === "athlete" && user?.role === "athlete";
  const staffInlineMode = canManage();
  const previewAsAthlete = staffInlineMode;
  const todayTrainingView = staffInlineMode ? normalizeTodayTrainingView(app.state.todayTrainingView) : "cross";
  const hyroxTodayWorkout = todayTrainingView === "hyrox" ? getHyroxWorkoutForDate(workout.date) : null;
  const todayHeaderTitle = hyroxTodayWorkout ? hyroxTodayWorkout.title || "HYROX Session" : workout.title;
  if (!user) {
    toast("Inicia sessao para registar resultados.");
    return;
  }

  if (app.state.currentRole === "athlete" && !access.unlocked) {
    app.els.workspace.innerHTML = `
      <section class="panel athlete-training-shell athlete-locked-training-shell">
        <div class="panel-header">
          <div>
            <span class="panel-kicker">${escapeHtml(formatDateLong(workout.date))}</span>
            <h2 class="panel-title">Treino fechado</h2>
          </div>
        </div>
        <div class="panel-body">
          ${renderDateTabs()}
          <div class="athlete-locked-content">
            ${bookingPanel ? `${bookingPanel}<div style="height:12px"></div>` : ""}
            <div class="locked-panel">
              <div>
                <span class="lock-symbol">LOCK</span>
                <h2>Treino fechado</h2>
                <p>${escapeHtml(access.longLabel)}</p>
                ${renderWorkoutCodeUnlockForm(workout)}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
    return;
  }

  app.els.workspace.innerHTML = `
    <section class="panel ${canRegister || previewAsAthlete ? "athlete-training-shell" : ""}">
      <div class="panel-header">
        <div>
          <span class="panel-kicker">${staffInlineMode ? "Vista Coach · " : ""}${escapeHtml(formatDateLong(workout.date))}</span>
          <h2 class="panel-title">${escapeHtml(todayHeaderTitle)}</h2>
          <div class="meta-row">
            ${
              todayTrainingView === "hyrox"
                ? `<span class="chip green">HYROX</span>
                   <span class="chip">Vista Coach/Admin</span>
                   <span class="chip gold">Coach Notes privadas</span>`
                : `<span class="chip blue">Força: ${escapeHtml(getStrengthScoreTypeLabel(strengthType))}</span>
                   <span class="chip green">Metcon: ${escapeHtml(scoreTypes[workout.scoreType])}</span>
                   <span class="chip">${escapeHtml(workout.movement)}</span>
                   <span class="chip">${access.unlocked ? "Visível para atleta" : "Visível só para staff"}</span>`
            }
          </div>
        </div>
        ${
          canManage() && todayTrainingView === "cross"
            ? workout.forceUnlocked
              ? `<button class="btn secondary" data-action="lock-again" data-workout-id="${escapeAttr(workout.id)}" type="button">Voltar a bloquear</button>`
              : `<button class="btn secondary" data-action="unlock-now" data-workout-id="${escapeAttr(workout.id)}" type="button">Desbloquear agora</button>`
            : ""
        }
      </div>
      <div class="panel-body">
        ${renderDateTabs()}
        <div style="height:12px"></div>
        ${app.state.currentRole === "athlete" && bookingPanel ? `${bookingPanel}<div style="height:12px"></div>` : ""}
        ${staffInlineMode ? renderTodayTrainingSwitcher(todayTrainingView) : ""}
        ${todayTrainingView === "hyrox" ? renderCoachHyroxTodayWorkout(workout) : renderWorkoutBlocks(workout, user, { canRegister, previewAsAthlete, staffInlineMode })}
        ${canManage() ? `<details class="coach-management-tools"><summary>Gestão da aula</summary>${renderCoachTodayTools(workout)}${renderTodayAdminResultsPanel(workout)}</details>` : ""}
      </div>
    </section>
  `;
}

function renderTodayTrainingSwitcher(activeView = "cross") {
  const view = normalizeTodayTrainingView(activeView);
  return `
    <div class="today-training-switcher" aria-label="Escolher treino visível">
      <button class="today-training-tab ${view === "cross" ? "active" : ""}" data-action="set-today-training-view" data-training-view="cross" type="button">
        Crosstraining
      </button>
      <button class="today-training-tab ${view === "hyrox" ? "active" : ""}" data-action="set-today-training-view" data-training-view="hyrox" type="button">
        HYROX
      </button>
    </div>
  `;
}

function renderCoachHyroxTodayWorkout(workout) {
  const hyroxWorkout = getHyroxWorkoutForDate(workout.date);
  const blocks = normalizeHyroxBlocks(hyroxWorkout.blocks).filter((block) => !isPrivateHyroxBlockType(block.type));
  const visibleBlocks = blocks.length ? blocks : createDefaultHyroxWorkout(workout.date).blocks;
  return `
    <section class="coach-hyrox-today-panel">
      <div class="coach-hyrox-today-header">
        <div>
          <span class="panel-kicker">HYROX</span>
          <h3>${escapeHtml(hyroxWorkout.title || "HYROX Session")}</h3>
        </div>
        <span class="chip green">Vista Coach/Admin</span>
      </div>
      <div class="coach-hyrox-today-grid">
        ${visibleBlocks.map((block, index) => renderCoachHyroxTodayBlock(block, index)).join("")}
      </div>
    </section>
  `;
}

function renderCoachHyroxTodayBlock(block, index = 0) {
  const type = normalizeHyroxBlockType(block.type);
  const title = block.title || getHyroxDefaultBlockTitle(type, index);
  const duration = String(block.duration || "").trim();
  const content = String(block.content || "").trim();
  const coachNotes = String(block.coachNotes || "").trim();
  return `
    <article class="coach-hyrox-today-block hyrox-type-${escapeAttr(type)}">
      <div class="coach-hyrox-block-head">
        <div>
          <span>${escapeHtml(getHyroxBlockTypeLabel(type))}</span>
          <h4>${escapeHtml(title)}</h4>
        </div>
        ${duration ? `<strong>${escapeHtml(duration)}</strong>` : ""}
      </div>
      ${content ? `<pre>${escapeHtml(content)}</pre>` : `<p class="item-sub">Sem conteúdo público neste bloco.</p>`}
      ${
        coachNotes
          ? `<details class="coach-hyrox-private-notes coach-notes-disclosure">
              <summary>Coach Notes</summary>
              <pre>${escapeHtml(coachNotes)}</pre>
            </details>`
          : ""
      }
    </article>
  `;
}

function renderAdminInlineResultPanel(workout, mode = "strength") {
  const athletes = getAthletes();
  const selectedAthlete = getSelectedAdminResultAthlete(athletes);
  if (!selectedAthlete) {
    return `<div class="inline-result-panel staff-inline-result-panel"><div class="empty-state"><h3>Sem atletas</h3><p>Ainda não há atletas ativos.</p></div></div>`;
  }
  const result = mode === "strength" ? getUserStrengthResult(workout, selectedAthlete) : getUserMetconResult(workout, selectedAthlete);
  const editor = mode === "strength"
    ? renderAdminStrengthEditor(workout, selectedAthlete, result)
    : renderAdminMetconEditor(workout, selectedAthlete, result);
  return `
    <div class="inline-result-panel staff-inline-result-panel">
      ${renderAdminResultAthletePicker(selectedAthlete, athletes)}
      ${editor}
    </div>
  `;
}

function renderTodayAdminResultsPanel(workout) {
  return `
    <div style="height:16px"></div>
    <section class="workout-block staff-today-results-panel">
      <div class="section-heading">
        <h3>Registar resultados</h3>
        <span class="chip green">Coach/Admin</span>
      </div>
      ${renderAdminResultsManager(workout)}
    </section>
  `;
}

function renderWorkoutBlocks(workout, user, options = {}) {
  const canRegister =
    options.canRegister !== undefined ? Boolean(options.canRegister) : app.state.currentRole === "athlete" && user?.role === "athlete";
  const previewAsAthlete = Boolean(options.previewAsAthlete);
  const staffInlineMode = Boolean(options.staffInlineMode);
  const showCoachNotes = canManage();
  if (canRegister || previewAsAthlete) return renderAthleteWorkoutPoster(workout, user, { canRegister, staffInlineMode });
  return `
    <div class="workout-blocks">
      ${
        shouldShowWorkoutWarmup(workout)
          ? `<article class="workout-block">
              <h3>Warm-up</h3>
              ${showCoachNotes ? renderCoachWarmupNotesPanel(workout) : ""}
              <pre>${escapeHtml(workout.blocks.warmup)}</pre>
            </article>`
          : ""
      }
      ${
        shouldShowWorkoutStrength(workout)
          ? `<article class="workout-block">
              <div class="workout-block-heading">
                <h3>Força / Skill</h3>
                ${canRegister ? renderWorkoutBlockResultButton(workout, user, "strength") : ""}
              </div>
              ${showCoachNotes ? renderCoachStrengthNotesPanel(workout, { inline: true }) : ""}
              <pre>${escapeHtml(getWorkoutStrengthDisplayText(workout))}</pre>
              ${workout.blocks.strengthPublicNotes ? renderStrengthPublicNotesBox(workout.blocks.strengthPublicNotes, "workout") : ""}
              ${canRegister ? renderWorkoutResultSummary(workout, user, "strength") : ""}
              ${canRegister ? renderResultPanel(workout, user, "strength") : ""}
            </article>`
          : ""
      }
      <article class="workout-block">
        <div class="workout-block-heading">
          <h3>Metcon</h3>
          ${canRegister ? renderWorkoutBlockResultButton(workout, user, "metcon") : ""}
        </div>
        ${showCoachNotes ? renderCoachWorkoutNotesPanel(workout) : ""}
        <pre>${escapeHtml(workout.blocks.metcon)}</pre>
        ${user ? renderBenchmarkHistoryCard(workout, user) : ""}
        ${canRegister ? renderWorkoutResultSummary(workout, user, "metcon") : ""}
        ${canRegister ? renderResultPanel(workout, user, "metcon") : ""}
      </article>
    </div>
  `;
}

function renderResultForm(workout, user, mode = "strength") {
  const isStrength = mode === "strength";
  const existing = isStrength ? getUserStrengthResult(workout, user) : getUserMetconResult(workout, user);
  const existingPrValue = existing?.prRawValue || existing?.strengthLoad || existing?.load || "";
  const existingStrengthMovement = existing?.strengthMovement || workout.movement;
  const existingMetconScore = existing?.metconScore || existing?.score || "";
  const existingMetconLevel = existing?.metconLevel || existing?.level || "RX";
  const existingMetconNotes = existing?.metconNotes || existing?.notes || "";
  const strengthType = getEffectiveStrengthScoreType(workout);
  const strengthInputConfig = getStrengthResultInputConfig(strengthType);
  const setLoadEntry = usesStrengthSetLoadEntry(workout);

  return `
    <div class="inline-result-panel">
      <h3>${isStrength ? "Registo da força" : "Registo do WOD"}</h3>
      <div class="result-sections">
        <div class="result-section ${isStrength ? "" : "hidden"}">
          <div class="section-heading">
            <h3>Força</h3>
            <span class="chip blue">${escapeHtml(getStrengthScoreTypeLabel(strengthType))}</span>
          </div>
          ${renderStrengthPrStatsCard(workout, user)}
          ${renderStrengthComplexTable(workout, existing)}
          ${
            setLoadEntry
              ? `<div class="form-grid strength-notes-grid">
                  <label class="field wide">
                    <span>Notas da força</span>
                    <textarea id="strengthNotesInput" placeholder="Ex: última série difícil, técnica sólida">${escapeHtml(existing?.strengthNotes || "")}</textarea>
                  </label>
                </div>`
              : strengthType === "quality"
              ? `<div class="form-grid strength-notes-grid">
                  <div class="field wide">
                    <span>Registo</span>
                    <label class="checkbox-field">
                      <input id="strengthCompleteInput" type="checkbox" ${existing?.strengthScore ? "checked" : ""} />
                      <span>Concluí o trabalho com qualidade</span>
                    </label>
                  </div>
                  <p class="item-sub wide">Este trabalho não cria PR nem entra no ranking de força.</p>
                  <label class="field wide">
                    <span>Notas da força</span>
                    <textarea id="strengthNotesInput" placeholder="Ex: técnica, controlo e adaptações">${escapeHtml(existing?.strengthNotes || "")}</textarea>
                  </label>
                </div>`
              : `<div class="form-grid">
                  <label class="field">
                    <span>${escapeHtml(strengthInputConfig.label)}</span>
                    <input id="prValueInput" value="${escapeAttr(existingPrValue)}" placeholder="${escapeAttr(strengthInputConfig.placeholder)}" />
                  </label>
                  <label class="field">
                    <span>Movimento</span>
                    <input id="strengthMovementInput" value="${escapeAttr(existingStrengthMovement)}" />
                  </label>
                  <label class="field wide">
                    <span>Notas da força</span>
                    <textarea id="strengthNotesInput" placeholder="Ex: última série difícil, técnica sólida">${escapeHtml(existing?.strengthNotes || "")}</textarea>
                  </label>
                </div>`
          }
        </div>

        <div class="result-section ${isStrength ? "hidden" : ""}">
          <div class="section-heading">
            <h3>Metcon</h3>
            <span class="chip green">${escapeHtml(scoreTypes[workout.scoreType])}</span>
          </div>
          <div class="form-grid">
        ${renderMetconTeamPicker(workout, user, existing, "metconTeamUsersInput")}
        ${renderMetconScoreInput(workout, existingMetconScore)}
        <label class="field">
          <span>Versão</span>
          <select id="metconLevelInput">
            ${["RX", "Scaled", "Adaptado"].map(
              (level) => `<option value="${level}" ${existingMetconLevel === level ? "selected" : ""}>${level}</option>`
            ).join("")}
          </select>
        </label>
        <label class="field wide">
          <span>Notas</span>
          <textarea id="metconNotesInput" placeholder="Notas públicas do metcon">${escapeHtml(existingMetconNotes)}</textarea>
        </label>
      </div>
        </div>
      </div>
      <div class="action-row">
        <button class="btn" data-action="save-result" type="button">${isStrength ? "Guardar força" : "Guardar WOD"}</button>
        <button class="btn secondary" data-action="toggle-result-form" data-workout-id="${escapeAttr(workout.id)}" data-mode="${escapeAttr(mode)}" type="button">${isStrength ? "Fechar força" : "Fechar WOD"}</button>
      </div>
    </section>
  `;
}

function renderWorkoutTeamModeOptions(selectedMode = "individual") {
  const selected = normalizeWorkoutTeamMode(selectedMode);
  return [
    ["individual", "Individual"],
    ["pair", "Pares"],
    ["team", "Team / 3+ atletas"],
  ]
    .map(([value, label]) => `<option value="${value}" ${selected === value ? "selected" : ""}>${escapeHtml(label)}</option>`)
    .join("");
}

function normalizeWorkoutTeamMode(mode) {
  const raw = String(mode || "individual").trim().toLowerCase();
  if (["pair", "pairs", "pares", "dupla", "duplas"].includes(raw)) return "pair";
  if (["team", "equipa", "equipas", "trio", "grupo", "grupos"].includes(raw)) return "team";
  return "individual";
}

function getWorkoutTeamModeLabel(workoutOrMode) {
  const mode = typeof workoutOrMode === "string" ? normalizeWorkoutTeamMode(workoutOrMode) : normalizeWorkoutTeamMode(workoutOrMode?.teamMode);
  if (mode === "pair") return "Pares";
  if (mode === "team") return "Team";
  return "Individual";
}

function isTeamMetconWorkout(workout) {
  return ["pair", "team"].includes(normalizeWorkoutTeamMode(workout?.teamMode));
}

function normalizeResultTeamMode(mode, teamUserIds = []) {
  const normalized = normalizeWorkoutTeamMode(mode);
  const count = (teamUserIds || []).length;
  if (normalized === "team" && count >= 3) return "team";
  if (normalized === "pair" && count >= 2) return "pair";
  return "individual";
}

function normalizeResultTeamUserIds(result = {}, isKnownUser = () => true) {
  const ids = Array.isArray(result?.teamUserIds) ? result.teamUserIds : [];
  const fallback = result?.userId ? [result.userId] : [];
  return [...new Set([...(ids.length ? ids : fallback)].map((id) => String(id || "").trim()).filter(Boolean))].filter(isKnownUser);
}

function getResultTeamUserIds(result = {}, fallbackUserId = "") {
  const ids = Array.isArray(result?.teamUserIds) ? result.teamUserIds : [];
  const fallback = result?.userId || fallbackUserId ? [result?.userId || fallbackUserId] : [];
  return [...new Set([...(ids.length ? ids : fallback)].map((id) => String(id || "").trim()).filter(Boolean))];
}

function isTeamResult(result) {
  return ["pair", "team"].includes(normalizeResultTeamMode(result?.teamMode, getResultTeamUserIds(result)));
}

function getTeamCandidateAthletes(primaryUserId) {
  return getAthletes().filter((athlete) => athlete.id !== primaryUserId);
}

function renderMetconTeamPicker(workout, user, existing, inputId, options = {}) {
  const mode = normalizeWorkoutTeamMode(workout?.teamMode);
  if (mode === "individual" || !user) return "";
  const teamIds = getResultTeamUserIds(existing, user.id).filter((id) => id !== user.id);
  const candidates = getTeamCandidateAthletes(user.id);
  if (mode === "pair") {
    const selectedId = teamIds[0] || "";
    return `
      <label class="field metcon-team-field ${options.admin ? "admin-result-team-field" : ""}">
        <span>Colega</span>
        <select id="${escapeAttr(inputId)}">
          <option value="">Escolher colega</option>
          ${candidates
            .map((athlete) => `<option value="${escapeAttr(athlete.id)}" ${athlete.id === selectedId ? "selected" : ""}>${escapeHtml(athlete.name)}</option>`)
            .join("")}
        </select>
      </label>
    `;
  }
  return `
    <label class="field wide metcon-team-field ${options.admin ? "admin-result-team-field" : ""}">
      <span>Team — colegas</span>
      <select id="${escapeAttr(inputId)}" multiple size="${Math.min(Math.max(candidates.length, 3), 6)}">
        ${candidates
          .map((athlete) => `<option value="${escapeAttr(athlete.id)}" ${teamIds.includes(athlete.id) ? "selected" : ""}>${escapeHtml(athlete.name)}</option>`)
          .join("")}
      </select>
      <small>Seleciona pelo menos 2 colegas para Team. No telemóvel, mantém pressionado para multi-seleção.</small>
    </label>
  `;
}

function selectedValuesFromElement(id) {
  const element = document.getElementById(id);
  if (!element) return [];
  if (element.multiple) return [...element.selectedOptions].map((option) => option.value).filter(Boolean);
  return element.value ? [element.value] : [];
}

function readMetconTeamUserIds(workout, primaryUserId, inputId) {
  const mode = normalizeWorkoutTeamMode(workout?.teamMode);
  if (mode === "individual") return [primaryUserId].filter(Boolean);
  return [...new Set([primaryUserId, ...selectedValuesFromElement(inputId)].filter(Boolean))];
}

function validateMetconTeamSelection(workout, teamUserIds, primaryUserId) {
  const mode = normalizeWorkoutTeamMode(workout?.teamMode);
  const uniqueIds = [...new Set(teamUserIds || [])].filter(Boolean);
  if (mode === "pair" && uniqueIds.length < 2) return "Escolhe o colega da dupla antes de guardar o WOD.";
  if (mode === "team" && uniqueIds.length < 3) return "Seleciona pelo menos 3 atletas no total para Team.";
  if (uniqueIds.filter((id) => id === primaryUserId).length > 1) return "O atleta principal esta duplicado no Team.";
  return "";
}

function findMetconTeamConflicts(workout, teamUserIds, ignoreResultId = "") {
  const selected = new Set(teamUserIds || []);
  if (!selected.size) return [];
  return (app.state.results || []).filter((result) => {
    if (ignoreResultId && result.id === ignoreResultId) return false;
    if (!hasMetconResult(result) || !isResultForWorkout(result, workout.id, workout.date)) return false;
    return getResultTeamUserIds(result).some((id) => selected.has(id));
  });
}

function findMetconTeamConflict(workout, teamUserIds, ignoreResultId = "") {
  return findMetconTeamConflicts(workout, teamUserIds, ignoreResultId)[0] || null;
}

function clearMetconTeamConflicts(workout, conflicts = [], now = new Date().toISOString()) {
  if (!conflicts.length) return { removed: 0, changes: [], replacedResultIds: [] };
  const conflictIds = new Set(conflicts.map((result) => result.id).filter(Boolean));
  const actor = getCurrentAuditActor();
  const changes = [];
  let removed = 0;
  app.state.results = (app.state.results || []).filter((result) => {
    if (!conflictIds.has(result.id)) return true;
    const before = resultAuditSnapshot(result);
    if (!hasStrengthResult(result)) {
      removed += 1;
      changes.push({
        action: "force_delete",
        mode: "metcon",
        resultId: result.id,
        result,
        before,
        after: null,
      });
      return false;
    }
    result.teamMode = "individual";
    result.teamUserIds = [result.userId].filter(Boolean);
    result.metconScore = "";
    result.score = "";
    result.metconLevel = "";
    result.level = "";
    result.metconNotes = "";
    result.notes = "";
    result.updatedAt = now;
    result.updatedBy = actor.actorId || result.updatedBy || "";
    result.updatedByRole = actor.actorRole || result.updatedByRole || "";
    result.adminForced = true;
    result.replacedResultIds = [...new Set([...(result.replacedResultIds || []), ...conflictIds])].filter((id) => id && id !== result.id);
    changes.push({
      action: "force_clear_metcon",
      mode: "metcon",
      resultId: result.id,
      result,
      before,
      after: resultAuditSnapshot(result),
    });
    return true;
  });
  return { removed, changes, replacedResultIds: [...conflictIds] };
}

function formatMetconConflictList(conflicts = []) {
  return conflicts
    .map((result) => formatResultDisplayName(result, "metcon"))
    .filter(Boolean)
    .filter((name, index, list) => list.indexOf(name) === index)
    .join("; ");
}

function getCurrentAuditActor(fallbackUserId = "") {
  const sessionUser = getSessionUser();
  const actor =
    sessionUser ||
    getUser(app.state?.currentStaffId) ||
    getUser(app.state?.currentUserId) ||
    getUser(fallbackUserId) ||
    null;
  return {
    actorId: actor?.id || fallbackUserId || "",
    actorName: actor?.name || "",
    actorRole: actor?.role || "",
  };
}

function resultAuditSnapshot(result = {}) {
  if (!result || typeof result !== "object") return null;
  return {
    id: String(result.id || ""),
    workoutId: String(result.workoutId || ""),
    workoutDate: String(result.workoutDate || ""),
    userId: String(result.userId || ""),
    teamMode: normalizeResultTeamMode(result.teamMode, result.teamUserIds),
    teamUserIds: getResultTeamUserIds(result),
    createdBy: String(result.createdBy || ""),
    createdByRole: String(result.createdByRole || ""),
    updatedBy: String(result.updatedBy || ""),
    updatedByRole: String(result.updatedByRole || ""),
    adminForced: Boolean(result.adminForced),
    replacedResultIds: Array.isArray(result.replacedResultIds) ? [...result.replacedResultIds] : [],
    strengthScore: String(result.strengthScore || ""),
    strengthLoad: String(result.strengthLoad || result.load || ""),
    prType: String(result.prType || ""),
    prRawValue: String(result.prRawValue || ""),
    strengthMovement: String(result.strengthMovement || ""),
    strengthMovementId: String(result.strengthMovementId || ""),
    strengthNotes: String(result.strengthNotes || ""),
    strengthSets: normalizeComplexSets(result.strengthSets),
    metconScore: String(result.metconScore || result.score || ""),
    metconLevel: String(result.metconLevel || result.level || ""),
    metconNotes: String(result.metconNotes || result.notes || ""),
    benchmarkId: String(result.benchmarkId || ""),
    benchmarkName: String(result.benchmarkName || ""),
    createdAt: String(result.createdAt || ""),
    updatedAt: String(result.updatedAt || ""),
  };
}

function normalizeResultEvents(events = []) {
  if (!Array.isArray(events)) return [];
  const byId = new Map();
  events.forEach((event) => {
    if (!event || typeof event !== "object") return;
    const id = String(event.id || "").trim();
    if (!id) return;
    const normalized = {
      id,
      action: String(event.action || "").trim(),
      mode: String(event.mode || "").trim(),
      resultId: String(event.resultId || "").trim(),
      workoutId: String(event.workoutId || "").trim(),
      workoutDate: String(event.workoutDate || "").trim(),
      userId: String(event.userId || "").trim(),
      actorId: String(event.actorId || "").trim(),
      actorRole: String(event.actorRole || "").trim(),
      adminForced: Boolean(event.adminForced),
      replacedResultIds: Array.isArray(event.replacedResultIds) ? [...event.replacedResultIds].map(String).filter(Boolean) : [],
      before: event.before || null,
      after: event.after || null,
      createdAt: String(event.createdAt || event.updatedAt || "").trim(),
    };
    const existing = byId.get(id);
    byId.set(id, existing ? pickNewestRecord(existing, normalized) : normalized);
  });
  return [...byId.values()].sort((a, b) => String(a.createdAt || "").localeCompare(String(b.createdAt || "")));
}

function appendResultEvent({ action, mode, result, before = null, after = null, actor = null, adminForced = false, replacedResultIds = [], createdAt = new Date().toISOString() } = {}) {
  if (!result?.id || !action) return null;
  const auditActor = actor || getCurrentAuditActor(result.userId);
  const event = {
    id: uniqueId("evt"),
    action,
    mode: mode || "",
    resultId: result.id,
    workoutId: result.workoutId || "",
    workoutDate: result.workoutDate || "",
    userId: result.userId || "",
    actorId: auditActor.actorId || "",
    actorRole: auditActor.actorRole || "",
    adminForced: Boolean(adminForced),
    replacedResultIds: [...new Set((replacedResultIds || []).map(String).filter(Boolean))],
    before,
    after: after || resultAuditSnapshot(result),
    createdAt,
  };
  app.state.resultEvents = normalizeResultEvents([...(app.state.resultEvents || []), event]);
  return event;
}

function feedDedupeKey(item = {}) {
  if (item.resultId && item.mode) return syncKey([item.type || "result", item.resultId, item.mode]);
  if (item.prId) return syncKey(["pr", item.prId]);
  if (item.type === "pr" && item.sourceResultId) return syncKey(["pr", item.sourceResultId, item.text || ""]);
  return feedSyncKey(item) || String(item.id || "");
}

function mergeFeedItems(first = {}, second = {}) {
  const newest = pickNewestRecord(first, second);
  const oldest = newest === first ? second : first;
  return {
    ...oldest,
    ...newest,
    reactions: mergeReactions(oldest.reactions, newest.reactions),
    createdAt: newest.createdAt || oldest.createdAt || "",
    updatedAt: newest.updatedAt || oldest.updatedAt || newest.createdAt || oldest.createdAt || "",
  };
}

function dedupeFeedRecords(records = []) {
  const byKey = new Map();
  (records || []).forEach((item) => {
    if (!item || typeof item !== "object") return;
    const key = feedDedupeKey(item);
    if (!key) return;
    const normalized = {
      ...item,
      reactions: normalizeReactions(item.reactions),
    };
    const existing = byKey.get(key);
    byKey.set(key, existing ? mergeFeedItems(existing, normalized) : normalized);
  });
  return [...byKey.values()];
}

function upsertFeedEntry(entry = {}) {
  if (!entry.text) return null;
  const normalized = {
    ...entry,
    id: entry.id || uniqueId("f"),
    createdAt: entry.createdAt || new Date().toISOString(),
    updatedAt: entry.updatedAt || entry.createdAt || new Date().toISOString(),
    reactions: normalizeReactions(entry.reactions),
  };
  const key = feedDedupeKey(normalized);
  const index = (app.state.feed || []).findIndex((item) => feedDedupeKey(item) === key);
  if (index >= 0) {
    app.state.feed[index] = mergeFeedItems(app.state.feed[index], normalized);
    return app.state.feed[index];
  }
  app.state.feed.unshift(normalized);
  return normalized;
}

function upsertResultFeedEntry(result, workout, mode, createdAt = new Date().toISOString()) {
  return upsertFeedEntry({
    id: result?.feedIds?.[mode] || "",
    type: "result",
    mode,
    resultId: result?.id || "",
    userId: result?.userId || "",
    workoutId: workout?.id || result?.workoutId || "",
    text: formatResultFeedText(result, workout),
    createdAt,
    updatedAt: createdAt,
    reactions: createEmptyReactions(),
  });
}

function formatTeamResultName(result, options = {}) {
  const names = getResultTeamUserIds(result)
    .map((id) => getUser(id)?.name)
    .filter(Boolean);
  if (!names.length) return getUser(result?.userId)?.name || "Team";
  if (!options.compact) return names.join(" + ");
  return names.map(compactPersonName).join(" + ");
}

function compactPersonName(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] || "Atleta";
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

function formatResultDisplayName(result, mode = "") {
  return mode === "metcon" && isTeamResult(result) ? formatTeamResultName(result) : getUser(result?.userId)?.name || "Atleta";
}

function isDnfScore(value) {
  return /^(dnf|did not finish)(?:\b|$)/i.test(String(value || "").trim());
}

function formatDnfScore(value) {
  const progress = normalizeDnfProgressScore(value);
  return progress ? `DNF ${progress}` : "DNF";
}

function normalizeDnfProgressScore(value) {
  const raw = String(value || "").trim().replace(/^(dnf|did not finish)\b[\s:-]*/i, "");
  return normalizeRoundsScore(raw);
}

function renderDnfProgressFields(roundsId, repsId, existingScore = "") {
  const parts = splitRoundsScore(normalizeDnfProgressScore(existingScore));
  return `
    <div class="dnf-progress-field">
      <span>Onde ficaste</span>
      <div class="rounds-score-grid" role="group" aria-label="Progresso DNF por rondas e reps">
        <label>
          <span>Rondas</span>
          <input id="${escapeAttr(roundsId)}" value="${escapeAttr(parts.rounds)}" inputmode="numeric" placeholder="3" />
        </label>
        <span class="rounds-score-separator">+</span>
        <label>
          <span>Reps</span>
          <input id="${escapeAttr(repsId)}" value="${escapeAttr(parts.reps)}" inputmode="numeric" placeholder="12" />
        </label>
      </div>
    </div>
  `;
}

function renderMetconDnfCheckbox(inputId, existingScore = "") {
  return `
    <label class="checkbox-field metcon-dnf-field">
      <input id="${escapeAttr(inputId)}" type="checkbox" ${isDnfScore(existingScore) ? "checked" : ""} />
      <span>DNF - Não terminei mas esforcei-me</span>
    </label>
  `;
}

function renderMetconScoreInput(workout, existingScore = "") {
  const isDnf = isDnfScore(existingScore);
  const scoreForInputs = isDnf ? "" : existingScore;
  if (workout.scoreType === "rounds") {
    const parts = splitRoundsScore(scoreForInputs);
    return `
      <div class="field rounds-score-field">
        <span>Resultado do metcon</span>
        <div class="rounds-score-grid" role="group" aria-label="Resultado por rondas e reps">
          <label>
            <span>Rondas</span>
            <input id="metconRoundsInput" value="${escapeAttr(parts.rounds)}" inputmode="numeric" placeholder="5" />
          </label>
          <span class="rounds-score-separator">+</span>
          <label>
            <span>Reps</span>
            <input id="metconRepsInput" value="${escapeAttr(parts.reps)}" inputmode="numeric" placeholder="12" />
          </label>
        </div>
        <input id="metconScoreInput" type="hidden" value="${escapeAttr(scoreForInputs)}" />
        ${renderMetconDnfCheckbox("metconDnfInput", existingScore)}
      </div>
    `;
  }
  if (workout.scoreType !== "time") {
    return `
      <label class="field">
        <span>Resultado do metcon</span>
        <input id="metconScoreInput" value="${escapeAttr(scoreForInputs)}" placeholder="Ex: 5+12 ou 140 reps" />
        ${renderMetconDnfCheckbox("metconDnfInput", existingScore)}
      </label>
    `;
  }
  const parts = splitTimeScore(scoreForInputs);
  return `
    <div class="field time-score-field ${isDnf ? "is-dnf" : ""}">
      <span>Resultado do metcon</span>
      <div class="time-score-grid" role="group" aria-label="Resultado por tempo">
        <label>
          <span>Minutos</span>
          <input id="metconMinutesInput" value="${escapeAttr(parts.minutes)}" inputmode="numeric" placeholder="12" />
        </label>
        <span class="time-score-separator">:</span>
        <label>
          <span>Segundos</span>
          <input id="metconSecondsInput" value="${escapeAttr(parts.seconds)}" inputmode="numeric" placeholder="35" />
        </label>
      </div>
      ${renderMetconDnfCheckbox("metconDnfInput", existingScore)}
      ${renderDnfProgressFields("metconDnfRoundsInput", "metconDnfRepsInput", existingScore)}
    </div>
  `;
}

function splitRoundsScore(score) {
  const raw = String(score || "").trim().toLowerCase();
  const compact = raw.replace(/\s+/g, "");
  const plusMatch = compact.match(/^(\d+)?\+(\d+)?$/);
  if (plusMatch) return { rounds: plusMatch[1] || "", reps: plusMatch[2] || "" };
  const wordsMatch = raw.match(/(\d+)\s*(?:rounds?|rondas?)\D+(\d+)\s*(?:reps?|repeti[cç][oõ]es)?/i);
  if (wordsMatch) return { rounds: wordsMatch[1] || "", reps: wordsMatch[2] || "" };
  return { rounds: "", reps: "" };
}

function normalizeRoundsScore(score) {
  const parts = splitRoundsScore(score);
  if (!parts.rounds && !parts.reps) return "";
  return `${Number(parts.rounds || 0)}+${Number(parts.reps || 0)}`;
}

function splitTimeScore(score) {
  const match = String(score || "").trim().match(/^(\d+)(?::(\d{1,2}))?/);
  if (!match) return { minutes: "", seconds: "" };
  return {
    minutes: match[1] || "",
    seconds: match[2] || "",
  };
}

function normalizeTimeScore(score) {
  const raw = String(score || "").trim().toLowerCase();
  const normalized = raw
    .replace(/\s+/g, "")
    .replace(/^(\d+)m([0-5]?\d)s?$/, "$1:$2");
  const match = normalized.match(/^(\d{1,3}):([0-5]?\d)$/);
  if (!match) return "";
  return `${Number(match[1])}:${String(Number(match[2])).padStart(2, "0")}`;
}

function readMetconScoreInput(workout) {
  if (isChecked("metconDnfInput")) {
    if (workout.scoreType !== "time") return { score: "DNF", error: "" };
    return readDnfProgressInput("metconDnfRoundsInput", "metconDnfRepsInput");
  }
  if (workout.scoreType === "rounds") {
    const fallback = valueOf("metconScoreInput");
    const roundsRaw = valueOf("metconRoundsInput");
    const repsRaw = valueOf("metconRepsInput");
    if (!roundsRaw && !repsRaw) {
      if (!fallback) return { score: "", error: "" };
      const parsedFallback = normalizeRoundsScore(fallback);
      if (!parsedFallback) return { score: "", error: "Resultado invalido. Usa rondas e reps." };
      return { score: parsedFallback, error: "" };
    }
    const rounds = Number(roundsRaw || 0);
    const reps = Number(repsRaw || 0);
    if (!Number.isInteger(rounds) || rounds < 0) {
      return { score: "", error: "Rondas devem ser um numero valido." };
    }
    if (!Number.isInteger(reps) || reps < 0) {
      return { score: "", error: "Reps devem ser um numero valido." };
    }
    return { score: `${rounds}+${reps}`, error: "" };
  }
  if (workout.scoreType !== "time") return { score: valueOf("metconScoreInput"), error: "" };
  const fallback = valueOf("metconScoreInput");
  const minutesRaw = valueOf("metconMinutesInput");
  const secondsRaw = valueOf("metconSecondsInput");
  if (!minutesRaw && !secondsRaw) {
    if (!fallback) return { score: "", error: "" };
    const parsedFallback = normalizeTimeScore(fallback);
    if (!parsedFallback) return { score: "", error: "Tempo invalido. Usa minutos e segundos." };
    return { score: parsedFallback, error: "" };
  }
  const minutes = Number(minutesRaw || 0);
  const seconds = Number(secondsRaw || 0);
  if (!Number.isInteger(minutes) || minutes < 0) {
    return { score: "", error: "Minutos devem ser um número válido." };
  }
  if (!Number.isInteger(seconds) || seconds < 0 || seconds > 59) {
    return { score: "", error: "Segundos devem estar entre 0 e 59." };
  }
  return { score: `${minutes}:${String(seconds).padStart(2, "0")}`, error: "" };
}

function readDnfProgressInput(roundsId, repsId) {
  const roundsRaw = valueOf(roundsId);
  const repsRaw = valueOf(repsId);
  if (!roundsRaw && !repsRaw) return { score: "", error: "Indica as rondas e reps onde ficaste." };
  const rounds = Number(roundsRaw || 0);
  const reps = Number(repsRaw || 0);
  if (!Number.isInteger(rounds) || rounds < 0) return { score: "", error: "Rondas devem ser um numero valido." };
  if (!Number.isInteger(reps) || reps < 0) return { score: "", error: "Reps devem ser um numero valido." };
  return { score: `DNF ${rounds}+${reps}`, error: "" };
}

function renderCoachTodayTools(workout) {
  if (!SHOW_STAFF_CLASS_TOOLS) return renderWorkoutAccessCodePanel(workout);
  const classes = getClassesForDate(workout.date);
  return `
    <div style="height:16px"></div>
    <section class="workout-block">
      <div class="section-heading">
        <h3>Aulas do dia</h3>
        <span class="chip gold">PIN por aula</span>
      </div>
      <div class="class-grid class-code-list">
        ${
          classes.length
            ? classes.map((item) => renderClassCard(item, { canDelete: false })).join("")
            : `<div class="empty-state"><h3>Sem aulas neste dia</h3><p>Cria as horas no separador Aulas.</p></div>`
        }
      </div>
    </section>
    ${renderMasterPinPanel(workout)}
  `;
}

function renderCoachStrengthNotesPanel(workout, options = {}) {
  const strengthNotes = String(workout?.blocks?.strengthNotes || "").trim();
  if (!strengthNotes) return "";
  const inlineClass = options.inline ? " inline-strength-coach-note" : "";
  return `
    <section class="workout-block coach-day-notes-panel strength-day-notes-panel${inlineClass}">
      <div class="section-heading">
        <h3>Notas Coach/Admin — Força / Skill</h3>
        <span class="chip">não aparece ao atleta/TV</span>
      </div>
      <div class="coach-note-unit">
        <strong>Força / Skill</strong>
        <pre>${escapeHtml(strengthNotes)}</pre>
      </div>
    </section>
  `;
}

function renderCoachWarmupNotesPanel(workout) {
  const warmupNotes = String(normalizeWorkoutBlocks(workout || {}).warmupNotes || "").trim();
  if (!warmupNotes) return "";
  return `
    <section class="workout-block coach-day-notes-panel warmup-day-notes-panel">
      <div class="section-heading">
        <h3>Notas Coach/Admin — Warm-up</h3>
        <span class="chip">não aparece ao atleta/TV</span>
      </div>
      <div class="coach-note-unit">
        <strong>Warm-up</strong>
        <pre>${escapeHtml(warmupNotes)}</pre>
      </div>
    </section>
  `;
}

function renderCoachWorkoutNotesPanel(workout) {
  const wodNotes = String(workout?.blocks?.notes || "").trim();
  if (!wodNotes) return "";
  return `
    <section class="workout-block coach-day-notes-panel">
      <div class="section-heading">
        <h3>Notas Coach/Admin — WOD</h3>
        <span class="chip">não aparece ao atleta/TV</span>
      </div>
      <div class="coach-note-unit">
        <strong>WOD</strong>
        <pre>${escapeHtml(wodNotes)}</pre>
      </div>
    </section>
  `;
}

function renderMasterPinPanel(workout) {
  const pins = getMasterPinsForWorkout(workout);
  const athletes = getAthletes();
  return `
    <section class="workout-block">
      <div class="section-heading">
        <h3>PIN master diário</h3>
        <span class="chip gold">uso único</span>
      </div>
      <div class="form-grid">
        <label class="field">
          <span>Atleta</span>
          <select id="masterPinAthlete">
            ${athletes.map((athlete) => `<option value="${athlete.id}">${escapeHtml(athlete.name)}</option>`).join("")}
          </select>
        </label>
        <div class="field add-athlete-action">
          <span>&nbsp;</span>
          <button class="btn" data-action="generate-master-pin" data-workout-id="${escapeAttr(workout.id)}" type="button">Gerar PIN</button>
        </div>
      </div>
      ${
        pins.length
          ? `<div class="mini-list master-pin-list">${pins
              .map((pin) => {
                const athlete = getUser(getMasterPinUserId(pin));
                return `<div class="mini-row"><span>${escapeHtml(athlete?.name || "Atleta")}</span><strong>${escapeHtml(pin.code)}</strong><em>${pin.used ? "usado" : "ativo"}</em></div>`;
              })
              .join("")}</div>`
          : `<p class="item-sub">Gera um PIN de uso único para desbloquear um atleta neste treino, sem depender da hora da aula.</p>`
      }
    </section>
  `;
}

function renderLeaderboard() {
  const workout = getWorkout(app.state.selectedDate) || getTodayWorkout();
  const access = getAccess(workout);
  const scope = getLeaderboardScope();
  const scopeTabs = renderLeaderboardScopeTabs(scope);

  if (app.state.currentRole === "athlete" && !access.unlocked && scope === "workout") {
    app.els.workspace.innerHTML = `
      <section class="panel">
        <div class="panel-header">
          <div>
            <span class="panel-kicker">${escapeHtml(formatDateLong(workout.date))}</span>
            <h2 class="panel-title">Ranking fechado</h2>
          </div>
        </div>
        <div class="panel-body">
          ${scopeTabs}
          <div class="empty-state">
            <h3>O leaderboard abre com o treino</h3>
            <p>${escapeHtml(access.longLabel)}</p>
          </div>
        </div>
      </section>
    `;
    return;
  }

  if (scope === "week" || scope === "general") {
    renderPeriodLeaderboard(scope, workout, scopeTabs);
    return;
  }

  const metconRows = getSortedLeaderboard(workout, "metcon");
  const strengthRows = getSortedLeaderboard(workout, "strength");
  const strengthSections = buildLeaderboardSections(strengthRows, workout, "strength");
  const metconSections = buildLeaderboardSections(metconRows, workout, "metcon");
  app.els.workspace.innerHTML = `
    <section class="panel">
      <div class="panel-header">
        <div>
          <span class="panel-kicker">Leaderboard · ${escapeHtml(formatDateLong(workout.date))}</span>
          <h2 class="panel-title">${escapeHtml(workout.title)}</h2>
          <div class="meta-row">
            <span class="chip blue">${strengthRows.length} força</span>
            <span class="chip green">${metconRows.length} WOD</span>
          </div>
        </div>
      </div>
      <div class="panel-body">
        ${scopeTabs}
        ${renderDateTabs()}
        <div style="height:12px"></div>
        <div class="leaderboard-columns">
          ${renderLeaderboardColumn("Força", strengthSections, workout, "strength")}
          ${renderLeaderboardColumn("Metcon", metconSections, workout, "metcon")}
        </div>
      </div>
    </section>
  `;
}

function getLeaderboardScope() {
  return LEADERBOARD_SCOPES.includes(app.state?.leaderboardScope) ? app.state.leaderboardScope : "workout";
}

function selectLeaderboardScope(scope) {
  if (!LEADERBOARD_SCOPES.includes(scope)) return;
  app.state.leaderboardScope = scope;
  saveState();
  render();
}

function renderLeaderboardScopeTabs(scope) {
  const labels = { workout: "Treino", week: "Semana", general: "Geral" };
  return `
    <div class="ranking-scope-tabs" role="tablist" aria-label="Periodo do ranking">
      ${LEADERBOARD_SCOPES.map((item) => `
        <button class="ranking-scope-button ${scope === item ? "active" : ""}" data-action="select-leaderboard-scope" data-scope="${item}" type="button" aria-selected="${scope === item}">
          ${labels[item]}
        </button>
      `).join("")}
    </div>
  `;
}

function renderPeriodLeaderboard(scope, selectedWorkout, scopeTabs) {
  const period = getLeaderboardPeriod(scope, selectedWorkout);
  const rows = buildPeriodRanking(period.workouts);
  const title = scope === "week" ? "Ranking semanal" : "Ranking geral";
  const periodLabel = scope === "week" ? formatWeekRange(period.startDate) : `${formatDateShort(period.startDate)} a ${formatDateShort(period.endDate)}`;
  const femaleRows = rows.filter((row) => row.gender === "F");
  const maleRows = rows.filter((row) => row.gender === "M");

  app.els.workspace.innerHTML = `
    <section class="panel">
      <div class="panel-header">
        <div>
          <span class="panel-kicker">${escapeHtml(title)} · ${escapeHtml(periodLabel)}</span>
          <h2 class="panel-title">${escapeHtml(title)}</h2>
          <div class="meta-row">
            <span class="chip gold">${rows.length} atletas</span>
            <span class="chip blue">${period.workouts.length} treinos</span>
          </div>
        </div>
      </div>
      <div class="panel-body">
        ${scopeTabs}
        ${scope === "week" ? `${renderDateTabs()}<div style="height:12px"></div>` : ""}
        <div class="period-ranking-grid">
          ${renderPeriodRankingList("Feminino", femaleRows)}
          ${renderPeriodRankingList("Masculino", maleRows)}
        </div>
      </div>
    </section>
  `;
}

function getLeaderboardPeriod(scope, selectedWorkout) {
  const anchorDate = selectedWorkout?.date || app.state.selectedDate || isoDate(new Date());
  const weekStart = startOfWeek(new Date(`${anchorDate}T12:00:00`));
  const endDate = isoDate(addDays(weekStart, 6));
  const startDate =
    scope === "week"
      ? isoDate(weekStart)
      : isoDate(addDays(weekStart, -7 * (GENERAL_RANKING_WEEKS - 1)));
  const workouts = app.state.workouts
    .filter((workout) => workout.date >= startDate && workout.date <= endDate)
    .sort((left, right) => left.date.localeCompare(right.date));
  return { startDate, endDate, workouts };
}

function renderPeriodRankingList(title, rows) {
  return `
    <section class="workout-block period-ranking-list">
      <div class="section-heading">
        <h3>${escapeHtml(title)}</h3>
        <span class="chip gold">Pontos</span>
      </div>
      ${
        rows.length
          ? `<div class="list">${rows.map((row, index) => renderPeriodLeaderRow(row, index + 1)).join("")}</div>`
          : `<div class="empty-state"><h3>Ainda sem pontos</h3><p>Os pontos aparecem quando houver resultados registados.</p></div>`
      }
    </section>
  `;
}

function renderPeriodLeaderRow(row, rank) {
  return `
    <article class="item-card">
      <div class="leader-row">
        <span class="rank">${rank}</span>
        <div>
          <div class="item-title leader-title">
            <span>${escapeHtml(row.name)}</span>
            ${row.hasStrengthPr ? `<span class="pr-highlight-badge" title="Novo PR na forca" aria-label="Novo PR na forca"><span class="pr-highlight-icon" aria-hidden="true"></span>PR</span>` : ""}
          </div>
          <p class="item-sub">${row.workoutCount} treinos · Forca ${row.strengthPoints} · Metcon ${row.metconPoints}</p>
        </div>
        <strong class="score period-score">${row.points} pts</strong>
      </div>
    </article>
  `;
}

function buildPeriodRanking(workouts) {
  const totals = new Map();
  (workouts || []).forEach((workout) => {
    ["strength", "metcon"].forEach((mode) => {
      getRankingPointEntries(workout, mode).forEach((entry) => {
        const awardedUserIds = mode === "metcon" && isTeamResult(entry.result) ? getResultTeamUserIds(entry.result) : [entry.result.userId];
        awardedUserIds.forEach((userId) => {
          const user = getUser(userId);
          if (!user || user.role !== "athlete" || user.active === false) return;
          const current = totals.get(user.id) || {
            userId: user.id,
            name: user.name,
            gender: getUserGender(user.id),
            points: 0,
            strengthPoints: 0,
            metconPoints: 0,
            workoutIds: new Set(),
            hasStrengthPr: false,
          };
          current.points += entry.points;
          current.workoutIds.add(workout.id);
          if (mode === "strength") {
            current.strengthPoints += entry.points;
            current.hasStrengthPr = current.hasStrengthPr || resultHasStrengthPr(entry.result, workout);
          } else {
            current.metconPoints += entry.points;
          }
          totals.set(user.id, current);
        });
      });
    });
  });

  return [...totals.values()]
    .map((row) => ({ ...row, workoutCount: row.workoutIds.size }))
    .sort((left, right) =>
      right.points - left.points ||
      right.strengthPoints - left.strengthPoints ||
      right.metconPoints - left.metconPoints ||
      left.name.localeCompare(right.name, "pt-PT")
    );
}

function getRankingPointEntries(workout, mode) {
  const groups = new Map();
  getSortedLeaderboard(workout, mode).forEach((result) => {
    const key = getRankingPointGroup(result, mode);
    const rows = groups.get(key) || [];
    rows.push(result);
    groups.set(key, rows);
  });

  return [...groups.values()].flatMap((rows) => {
    let place = 0;
    let previousValue = null;
    return rows.map((result, index) => {
      const value = getLeaderboardSortValue(result, workout, mode);
      if (index === 0 || value !== previousValue) place = index + 1;
      previousValue = value;
      return { result, points: getRankingPointsForPlace(place), place };
    });
  });
}

function getRankingPointGroup(result, mode) {
  const gender = getUserGender(result.userId);
  if (mode === "strength") return `strength-${gender}`;
  if (isTeamResult(result)) return `metcon-team-${normalizeResultLevel(result.metconLevel || result.level)}`;
  return `metcon-${gender}-${normalizeResultLevel(result.metconLevel || result.level)}`;
}

function getRankingPointsForPlace(place) {
  const index = Math.max(0, Math.min(Number(place || 1) - 1, RANKING_POINTS_BY_PLACE.length - 1));
  return RANKING_POINTS_BY_PLACE[index];
}

function buildLeaderboardSections(rows, workout, mode) {
  if (mode === "strength") {
    return buildGenderLeaderboardSections(rows, workout, mode, "Força");
  }
  if (isTeamMetconWorkout(workout)) return buildTeamMetconLeaderboardSections(rows, workout);
  return buildLevelGenderLeaderboardSections(rows, workout);
}

function buildGenderLeaderboardSections(rows, workout, mode, titlePrefix) {
  return ["F", "M"]
    .map((gender) => {
      const groupRows = rows.filter((result) => getUserGender(result.userId) === gender);
      return {
        title: `${titlePrefix} · ${genderLabel(gender)}`,
        chip: mode === "strength" ? getStrengthScoreTypeLabel(getEffectiveStrengthScoreType(workout)) : scoreTypes[workout.scoreType],
        mode,
        rows: groupRows,
      };
    })
    .filter((section) => section.rows.length);
}

function buildLevelGenderLeaderboardSections(rows, workout) {
  return ["RX", "Scaled"]
    .flatMap((level) =>
      ["F", "M"].map((gender) => {
        const groupRows = rows.filter(
          (result) => normalizeResultLevel(result.metconLevel || result.level) === level && getUserGender(result.userId) === gender
        );
        return {
          title: `Metcon · ${level} · ${genderLabel(gender)}`,
          chip: scoreTypes[workout.scoreType],
          mode: "metcon",
          rows: groupRows,
        };
      })
    )
    .filter((section) => section.rows.length);
}

function buildTeamMetconLeaderboardSections(rows, workout) {
  return ["RX", "Scaled"]
    .map((level) => {
      const groupRows = rows.filter((result) => normalizeResultLevel(result.metconLevel || result.level) === level);
      return {
        title: `WOD · ${getWorkoutTeamModeLabel(workout)} · ${level}`,
        chip: scoreTypes[workout.scoreType],
        mode: "metcon",
        rows: groupRows,
      };
    })
    .filter((section) => section.rows.length);
}

function getUserGender(userId) {
  return normalizeGender(getUser(userId)?.gender);
}

function normalizeResultLevel(level) {
  const raw = String(level || "RX").trim().toLowerCase();
  return raw === "scaled" || raw === "scale" || raw === "sc" || raw === "adaptado" ? "Scaled" : "RX";
}

function renderLeaderboardColumn(title, sections, workout, mode) {
  return `
    <div class="leaderboard-column leaderboard-column-${mode}">
      ${
        sections.length
          ? sections.map((section) => renderLeaderboardList(section.title, section.rows, workout, section.mode, section.chip)).join("")
          : `<div class="empty-state"><h3>Sem ${escapeHtml(title)}</h3><p>Quando houver registos de ${escapeHtml(title.toLowerCase())}, aparecem aqui.</p></div>`
      }
    </div>
  `;
}

function renderLeaderboardList(title, rows, workout, mode, chipLabel = "") {
  return `
    <section class="workout-block">
      <div class="section-heading">
        <h3>${escapeHtml(title)}</h3>
        <span class="chip ${mode === "strength" ? "blue" : "green"}">${escapeHtml(
          chipLabel || (mode === "strength" ? getStrengthScoreTypeLabel(getEffectiveStrengthScoreType(workout)) : scoreTypes[workout.scoreType])
        )}</span>
      </div>
      ${
        rows.length
          ? `<div class="list">${rows
              .map((result, index) => renderLeaderRow(result, index + 1, workout, mode))
              .join("")}</div>`
          : `<div class="empty-state"><h3>Ainda sem resultados</h3><p>Quando os atletas registarem, este ranking aparece aqui.</p></div>`
      }
    </section>
  `;
}

function renderLeaderRow(result, rank, workout, mode) {
  const user = getUser(result.userId);
  const displayName = mode === "metcon" && isTeamResult(result) ? formatTeamResultName(result) : user?.name || "Atleta";
  const mainScore = mode === "strength" ? getStrengthRankingScore(result, workout) : getMetconScore(result);
  const detail = mode === "strength" ? getStrengthDetail(result, workout) : getMetconDetail(result);
  const reactions = getResultReactions(result, mode);
  const currentUser = getCurrentUser();
  const boostCount = getBoostCount(reactions);
  const gaveBoost = hasBoostFrom(reactions, currentUser?.id);
  const comments = getResultComments(result, mode);
  const commentsOpen = app.state.expandedResultCommentsKey === getResultCommentKey(result.id, mode);
  const commentInputId = `resultComment-${mode}-${domSafeId(result.id)}`;
  const hasPrHighlight = mode === "strength" && resultHasStrengthPr(result, workout);
  return `
    <article class="item-card">
      <div class="leader-row">
        <span class="rank">${rank}</span>
        <div>
          <div class="item-title leader-title">
            <span>${escapeHtml(displayName)}</span>
            ${hasPrHighlight ? `<span class="pr-highlight-badge" title="Novo PR na força" aria-label="Novo PR na força"><span class="pr-highlight-icon" aria-hidden="true"></span>PR</span>` : ""}
          </div>
          <p class="item-sub">${escapeHtml(detail)}</p>
        </div>
        <strong class="score">${escapeHtml(mainScore)}</strong>
      </div>
      <div class="leader-actions">
        <button class="reaction-button ${gaveBoost ? "active" : ""}" data-action="toggle-result-boost" data-result-id="${escapeAttr(result.id)}" data-mode="${escapeAttr(mode)}" type="button" aria-pressed="${gaveBoost}">
          Boost ${boostCount}
        </button>
        <button class="reaction-button ${commentsOpen ? "active" : ""}" data-action="toggle-result-comments" data-result-id="${escapeAttr(result.id)}" data-mode="${escapeAttr(mode)}" type="button">
          ${commentsOpen ? "Fechar comentários" : `Comentários da box ${comments.length}`}
        </button>
      </div>
      ${commentsOpen ? renderResultComments(result, commentInputId, mode) : ""}
    </article>
  `;
}

function resultHasStrengthPr(result, workout) {
  if (!result || !workout) return false;
  const movement = String(result.strengthMovement || workout.movement || "").toLowerCase();
  return app.state.prs.some((pr) => {
    if (pr.userId !== result.userId) return false;
    if (pr.sourceResultId && result.id && pr.sourceResultId === result.id) return true;
    const sameWorkout = pr.workoutId === workout.id || pr.date === workout.date;
    return sameWorkout && String(pr.movement || "").toLowerCase() === movement;
  });
}

function renderResultComments(result, inputId, mode) {
  const comments = getResultComments(result, mode);
  return `
    <div class="result-comments">
      ${
        comments.length
          ? `<div class="comment-list">
              ${comments.map(renderResultComment).join("")}
            </div>`
          : `<p class="comment-empty">Sem comentários ainda.</p>`
      }
      <div class="comment-form">
        <input id="${escapeAttr(inputId)}" maxlength="180" placeholder="Responder na ${mode === "strength" ? "força" : "WOD"}" />
        <button class="btn secondary" data-action="add-result-comment" data-result-id="${escapeAttr(result.id)}" data-input-id="${escapeAttr(inputId)}" data-mode="${escapeAttr(mode)}" type="button">
          Comentar
        </button>
      </div>
    </div>
  `;
}

function renderResultComment(comment) {
  const user = getUser(comment.userId);
  const createdAt = comment.createdAt ? new Date(comment.createdAt) : null;
  const timeLabel = createdAt && !Number.isNaN(createdAt.getTime()) ? formatDateTimeShort(createdAt) : "";
  const authorRole = comment.authorRole || user?.role || "athlete";
  return `
    <div class="comment-row">
      <div>
        <strong>${escapeHtml(user?.name || "Atleta")} <em>${escapeHtml(roleLabel(authorRole))}</em></strong>
        ${timeLabel ? `<span>${escapeHtml(timeLabel)}</span>` : ""}
      </div>
      <p>${escapeHtml(comment.text)}</p>
    </div>
  `;
}

function renderPrs() {
  const user = getCurrentUser();
  const prs = app.state.currentRole === "athlete"
    ? app.state.prs.filter((pr) => pr.userId === user.id)
    : [...app.state.prs].sort((a, b) => new Date(b.date) - new Date(a.date));
  const groups = groupPrHistory(prs);

  app.els.workspace.innerHTML = `
    <section class="panel">
      <div class="panel-header">
        <div>
          <span class="panel-kicker">Records pessoais</span>
          <h2 class="panel-title">${app.state.currentRole === "athlete" ? escapeHtml(user.name) : "PRs da box"}</h2>
        </div>
      </div>
      <div class="panel-body">
        ${
          groups.length
            ? `<div class="list">${groups.map(renderPrHistoryCard).join("")}</div>`
            : `<div class="empty-state"><h3>Sem PRs registados</h3><p>Quando houver cargas novas ou benchmarks, ficam guardados aqui.</p></div>`
        }
      </div>
    </section>
  `;
}

function groupPrHistory(prs) {
  const grouped = new Map();
  prs.forEach((pr) => {
    const key = `${pr.userId}|${String(pr.movement).toLowerCase()}|${pr.prType || "load"}`;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(pr);
  });

  return [...grouped.values()]
    .map((items) => {
      const first = items[0];
      const prType = first.prType || "load";
      const best = getBestPrFromList(items, prType);
      const history = [...items].sort((a, b) => new Date(b.date) - new Date(a.date));
      return {
        key: buildPrGroupKey(first.userId, first.movement, prType),
        best,
        history,
        prType,
        user: getUser(first.userId),
        movement: first.movement,
      };
    })
    .sort((a, b) => new Date(b.best.date) - new Date(a.best.date));
}

function buildPrGroupKey(userId, movement, prType) {
  return `${userId}|${String(movement).toLowerCase()}|${prType || "load"}`;
}

function getBestPrFromList(items, prType) {
  return [...items].sort((a, b) => comparePrRecords(a, b, prType))[0];
}

function renderPrHistoryCard(group) {
  const label = group.best?.estimated ? "1RM estimado" : prTypes[group.prType]?.label || "PR";
  const expanded = app.state.expandedPrKey === group.key;
  const sourceValue = formatPrSourceValue(group.best);
  const estimatedValue = sourceValue ? formatPrValue(group.best) : "";
  return `
    <article class="item-card pr-card">
      <div class="item-row">
        <div>
          <button class="movement-button" data-action="toggle-pr-history" data-key="${escapeAttr(group.key)}" type="button">
            ${escapeHtml(group.movement)}
          </button>
          <p class="item-sub">${escapeHtml(group.user?.name || "Atleta")} · ${escapeHtml(label)} · ${group.history.length} registos</p>
        </div>
        <div class="pr-score-stack">
          <strong class="score">${escapeHtml(sourceValue || formatPrValue(group.best))}</strong>
          ${estimatedValue ? `<span class="pr-estimate">${escapeHtml(estimatedValue)}<small>estimado</small></span>` : ""}
        </div>
      </div>
      <div class="pr-card-footer">
        <button class="reaction-button" data-action="toggle-pr-history" data-key="${escapeAttr(group.key)}" type="button">
          ${expanded ? "Esconder histórico" : "Ver histórico"}
        </button>
      </div>
      ${
        expanded
          ? `<div class="pr-history">
              <div class="pr-history-title">Histórico</div>
              ${group.history
                .map(
                  (pr) => `
                    <div class="pr-history-row ${pr.id === group.best.id ? "best" : ""}">
                      <span>${escapeHtml(formatDateShort(pr.date))}</span>
                      <strong>${escapeHtml(formatPrSourceValue(pr) || formatPrValue(pr))}</strong>
                      <em>${pr.id === group.best.id ? "melhor" : "anterior"}${pr.estimated ? " · estimado" : ""}</em>
                    </div>
                  `
                )
                .join("")}
            </div>`
          : ""
      }
    </article>
  `;
}

function renderCommunity() {
  const feed = getVisibleFeed();
  app.els.workspace.innerHTML = `
    <section class="panel">
      <div class="panel-header">
        <div>
          <span class="panel-kicker">Comunidade</span>
          <h2 class="panel-title">Atividade da box</h2>
        </div>
      </div>
      <div class="panel-body">
        ${
          feed.length
            ? `<div class="list">${feed.map(renderFeedCard).join("")}</div>`
            : `<div class="empty-state"><h3>Sem atividade visível</h3><p>Resultados e PRs aparecem aqui quando forem publicados.</p></div>`
        }
      </div>
    </section>
  `;
}

function renderFeedCard(item) {
  const user = getUser(item.userId);
  const workout = app.state.workouts.find((entry) => entry.id === item.workoutId);
  const viewLabel = item.type === "pr" ? "Ver PR" : "Ver treino";
  const gaveBoost = hasBoostFrom(item.reactions, getCurrentUser()?.id);
  return `
    <article class="item-card">
      <div class="item-row">
        <div>
          <div class="item-title">${escapeHtml(user?.name || "Atleta")}</div>
          <p class="item-sub">${escapeHtml(item.text)}${workout ? ` · ${escapeHtml(formatDateShort(workout.date))}` : ""}</p>
        </div>
        <span class="tag">${escapeHtml(item.type === "pr" ? "PR" : "Resultado")}</span>
      </div>
      <div class="meta-row">
        <button class="reaction-button ${gaveBoost ? "active" : ""}" data-action="toggle-feed-boost" data-feed-id="${escapeAttr(item.id)}" type="button" aria-pressed="${gaveBoost}">
          Boost ${getBoostCount(item.reactions)}
        </button>
        ${
          workout
            ? `<button class="btn secondary community-workout-button" data-action="view-feed-workout" data-feed-id="${escapeAttr(item.id)}" type="button">${viewLabel}</button>`
            : ""
        }
      </div>
    </article>
  `;
}

function renderAdmin() {
  if (!canManage()) {
    app.els.workspace.innerHTML = `
      <section class="panel">
        <div class="panel-header">
          <div>
            <span class="panel-kicker">Admin</span>
            <h2 class="panel-title">Área reservada</h2>
          </div>
        </div>
        <div class="panel-body">
          <div class="empty-state">
            <h3>Apenas coach/admin</h3>
            <p>Troca o perfil no topo para veres a programação semanal.</p>
          </div>
        </div>
      </section>
    `;
    return;
  }

  const workout = getWorkout(app.state.selectedDate) || getTodayWorkout();
  const classes = getClassesForDate(workout.date);
  let adminTab = app.state.activeAdminTab || "programming";
  if (!canAdmin() && ADMIN_ONLY_ADMIN_TABS.has(adminTab)) {
    adminTab = "results";
    app.state.activeAdminTab = adminTab;
  }
  if ((!SHOW_STAFF_CLASS_TOOLS && adminTab === "classes") || (!SHOW_CLASS_FEATURES && adminTab === "attendance")) {
    adminTab = canAdmin() ? "programming" : "results";
    app.state.activeAdminTab = adminTab;
  }
  const adminLabels = {
    programming: "Programação",
    weekly: "Programação",
    results: "Resultados",
    ...(SHOW_STAFF_CLASS_TOOLS ? { classes: "Aulas" } : {}),
    ...(SHOW_CLASS_FEATURES ? { attendance: "Presenças" } : {}),
    athletes: "Pessoas",
  };
  app.els.workspace.innerHTML = `
    <section class="panel">
      <div class="panel-header">
        <div>
          <span class="panel-kicker">Admin · ${escapeHtml(adminLabels[adminTab] || "Programação")}</span>
          <h2 class="panel-title">${adminTab === "athletes" ? "Pessoas" : escapeHtml(formatDateLong(workout.date))}</h2>
        </div>
        <div class="action-row ${["athletes", "weekly"].includes(adminTab) ? "hidden" : ""}" style="margin-top:0">
          ${
            workout.forceUnlocked
              ? `<button class="btn secondary" data-action="lock-again" data-workout-id="${escapeAttr(workout.id)}" type="button">Voltar a bloquear</button>`
              : `<button class="btn secondary" data-action="unlock-now" data-workout-id="${escapeAttr(workout.id)}" type="button">Desbloquear agora</button>`
          }
        </div>
      </div>
      <div class="panel-body">
        ${adminTab === "athletes" ? "" : `${renderDateTabs()}<div style="height:14px"></div>`}
        ${renderAdminTabs(adminTab)}
        ${renderAdminProgrammingNavigation(adminTab)}
        <div style="height:14px"></div>
        <div class="admin-editor">
          ${
            canAdmin()
              ? `<section class="admin-section ${adminTab === "programming" ? "" : "hidden"}">
                  ${renderAdminCrossProgramming(workout)}
                </section>

                <section class="admin-section ${adminTab === "programming" ? "hyrox-admin-programming" : "hidden"}">
                  ${renderHyroxProgramming(workout)}
                </section>`
              : ""
          }

          <section class="admin-section ${adminTab === "weekly" ? "" : "hidden"}">
            ${renderWeeklyProgrammingConfirm(workout.date)}
          </section>

          <section class="admin-section ${adminTab === "results" ? "" : "hidden"}">
            <h3>Resultados do dia</h3>
            ${renderAdminResultsManager(workout)}
          </section>

          ${
            SHOW_STAFF_CLASS_TOOLS && canAdmin()
              ? `<section class="admin-section ${adminTab === "classes" ? "" : "hidden"}">
                  <h3>Aulas e PINs</h3>
                  ${renderClassManager(classes)}
                </section>`
              : ""
          }

          ${
            SHOW_CLASS_FEATURES
              ? `
                <section class="admin-section ${adminTab === "attendance" ? "" : "hidden"}">
                  <h3>Presenças do dia</h3>
                  ${renderAttendanceManager(classes)}
                </section>`
              : ""
          }

          <section class="admin-section ${adminTab === "athletes" ? "" : "hidden"}">
            <h3>Atletas e coaches</h3>
            ${renderAthleteManager()}
          </section>
        </div>
        ${renderComplexBuilderModal(workout)}
        ${renderWeeklyPlannerModal()}
      </div>
    </section>
  `;
  if (canAdmin()) populateStrengthMovementPickers(app.els.workspace);
}

function renderComplexBuilderTrigger(workout) {
  const maxReps = isMaxRepsStrength(workout) && !getSimpleStrengthPlan(workout);
  return `
    <div class="field complex-builder-field">
      <span>Sets e reps</span>
      <button class="btn secondary" data-action="open-complex-builder" type="button">
        ${maxReps ? "Configurar Máximo de Reps" : "Inserir Sets e Reps"}
      </button>
    </div>
  `;
}

function renderComplexBuilderModal(workout) {
  if (!app.state.complexBuilderOpen) return "";
  if (isMaxRepsStrength(workout)) return renderMaxRepBuilderModal(workout);
  const rows = normalizeBuilderRows(app.state.complexBuilderRows);
  const safeRows = rows.length ? rows : parseComplexBuilderRowsFromWorkout(workout);
  const intro = app.state.complexBuilderIntro ?? getComplexBuilderIntro(workout);
  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Inserir sets e reps">
      <div class="modal-panel complex-builder-modal">
        <div class="modal-header">
          <div>
            <span class="panel-kicker">Força · Sets e Reps</span>
            <h2>Inserir Sets e Reps</h2>
          </div>
          <button class="icon-button" data-action="close-complex-builder" type="button" aria-label="Fechar">×</button>
        </div>
        <label class="field">
          <span>Instrução</span>
          <input id="complexBuilderIntro" value="${escapeAttr(intro)}" placeholder="Ex: Do a set every 2 minutes." />
        </label>
        <div class="builder-set-list">
          ${safeRows.map((row, index) => renderComplexBuilderRow(row, index, safeRows.length)).join("")}
        </div>
        <div class="action-row builder-actions">
          <button class="btn secondary" data-action="add-complex-builder-row" type="button">Adicionar set</button>
          <button class="btn secondary" data-action="close-complex-builder" type="button">Cancelar</button>
          <button class="btn" data-action="apply-complex-builder" type="button">Aplicar à força</button>
        </div>
      </div>
    </div>
  `;
}

function isMaxRepsStrength(workout) {
  return getEffectiveStrengthScoreType(workout) === "reps" && (workout?.prType || "") === "max_reps";
}

function renderMaxRepBuilderModal(workout) {
  const config = getMaxRepBuilderConfig(workout);
  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Configurar máximo de reps">
      <div class="modal-panel complex-builder-modal">
        <div class="modal-header">
          <div>
            <span class="panel-kicker">Força · Máximo de reps</span>
            <h2>Configurar teste de máximo de reps</h2>
          </div>
          <button class="icon-button" data-action="close-complex-builder" type="button" aria-label="Fechar">×</button>
        </div>
        <div class="form-grid">
          <label class="field wide">
            <span>Título / instrução</span>
            <input id="maxRepBuilderIntro" value="${escapeAttr(config.intro)}" placeholder="Ex: Strict Pull-Up — Teste" />
          </label>
          ${renderStrengthMovementField("maxRepBuilderMovement", config.movement, { className: "weekly-strength-movement-field" })}
          <label class="field">
            <span>Tentativas</span>
            <input id="maxRepBuilderAttempts" type="number" min="1" max="10" step="1" inputmode="numeric" value="${escapeAttr(config.attempts)}" />
          </label>
          <label class="field">
            <span>Descanso entre tentativas</span>
            <input id="maxRepBuilderRest" value="${escapeAttr(config.rest)}" placeholder="Ex: 3:00" />
          </label>
          <label class="field wide">
            <span>Standard</span>
            <input id="maxRepBuilderStandard" value="${escapeAttr(config.standard)}" placeholder="Ex: Reps estritas; termina quando larga a barra" />
          </label>
          <div class="field wide">
            <span>Pontuação</span>
            <input value="Melhor tentativa" disabled />
          </div>
        </div>
        <p class="item-sub">O PR será o maior número de repetições válidas numa única tentativa.</p>
        <div class="action-row builder-actions">
          <button class="btn secondary" data-action="close-complex-builder" type="button">Cancelar</button>
          <button class="btn" data-action="apply-complex-builder" type="button">Aplicar à força</button>
        </div>
      </div>
    </div>
  `;
}

function getMaxRepBuilderConfig(workout) {
  const lines = String(workout?.blocks?.strength || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const attemptsMatch = lines.join("\n").match(/(\d+)\s+tentativas?/i);
  const restMatch = lines.join("\n").match(/descanso\s+(.+?)(?:\s+entre\s+tentativas|$)/i);
  const standardLine = lines.find((line) => /^standard\s*:/i.test(line));
  const intro =
    lines.find(
      (line) =>
        !/^\d+\s+tentativas?/i.test(line) &&
        !/^máximo\s+de\s+reps/i.test(line) &&
        !/^descanso\s+/i.test(line) &&
        !/^standard\s*:/i.test(line) &&
        !/^score\s*:/i.test(line)
    ) || `${workout?.movement || "Movimento"} — Teste`;
  return {
    intro,
    movement: workout?.movement || "",
    attempts: attemptsMatch?.[1] || "3",
    rest: restMatch?.[1]?.trim() || "3:00",
    standard: standardLine?.replace(/^standard\s*:\s*/i, "").trim() || "Repetições válidas e consecutivas; termina ao interromper a série",
  };
}

function buildMaxRepStrengthText({ intro, movement, attempts, rest, standard }) {
  const safeAttempts = Math.max(1, Math.min(10, Number(attempts) || 1));
  const attemptLabel = safeAttempts === 1 ? "1 tentativa" : `${safeAttempts} tentativas`;
  return [
    intro || `${movement || "Movimento"} — Teste`,
    attemptLabel,
    "Máximo de reps unbroken",
    rest ? `Descanso ${rest} entre tentativas` : "",
    standard ? `Standard: ${standard}` : "",
    "Score: melhor tentativa",
  ]
    .filter(Boolean)
    .join("\n");
}

function renderComplexBuilderRow(row, index, totalRows) {
  const setNumber = index + 1;
  const split = splitComplexWork(row.work);
  const reps = row.reps || split.reps;
  const movement = row.movement || split.movement;
  return `
    <div class="builder-set-row">
      <span class="complex-set-number">${setNumber}</span>
      <label class="field builder-reps-field">
        <span>Reps</span>
        <input id="builderReps-${index}" value="${escapeAttr(reps)}" inputmode="decimal" placeholder="Ex: 2" />
      </label>
      ${renderStrengthMovementField(`builderMovement-${index}`, movement)}
      <label class="field weekly-strength-percent-field">
        <span>%</span>
        <input id="builderPercent-${index}" value="${escapeAttr(row.percent)}" placeholder="Ex: 65-68%" />
      </label>
      <input id="builderWork-${index}" type="hidden" value="${escapeAttr(row.work || buildComplexWork(reps, movement))}" />
      <button class="btn secondary builder-remove" data-action="remove-complex-builder-row" data-index="${index}" type="button" ${
        totalRows <= 1 ? "disabled" : ""
      }>
        Remover
      </button>
    </div>
  `;
}

function openComplexBuilder() {
  if (!requireAdmin()) return;
  const workout = getWorkout(app.state.selectedDate) || getTodayWorkout();
  if (!persistAdminProgrammingDraft()) return;
  if (!isMaxRepsStrength(workout) || getSimpleStrengthPlan(workout)) {
    return openWeeklyStrengthEditor(workout.date);
  }
  syncWorkoutDraftFromAdminFields(workout);
  app.state.complexBuilderOpen = true;
  app.state.complexBuilderIntro = getComplexBuilderIntro(workout);
  app.state.complexBuilderRows = parseComplexBuilderRowsFromWorkout(workout);
  saveState();
  clearAdminProgrammingDraftDirty();
  render();
}

function closeComplexBuilder() {
  app.state.complexBuilderOpen = false;
  app.state.complexBuilderRows = [];
  app.state.complexBuilderIntro = "";
  saveState();
  clearAdminProgrammingDraftDirty();
  render();
}

function addComplexBuilderRow() {
  if (!requireAdmin()) return;
  app.state.complexBuilderIntro = fieldValueOrExisting("complexBuilderIntro", app.state.complexBuilderIntro);
  const rows = readComplexBuilderRows({ keepEmpty: true });
  const movement =
    [...rows]
      .reverse()
      .map((row) => row.movement || splitComplexWork(row.work).movement)
      .find(Boolean) ||
    valueOf("workoutMovement") ||
    (getWorkout(app.state.selectedDate) || getTodayWorkout())?.movement ||
    "";
  app.state.complexBuilderRows = [...rows, { reps: "", movement, work: movement, percent: "" }];
  saveState();
  render();
}

function removeComplexBuilderRow(index) {
  if (!requireAdmin()) return;
  const rows = readComplexBuilderRows({ keepEmpty: true });
  if (rows.length <= 1) return;
  rows.splice(index, 1);
  app.state.complexBuilderIntro = fieldValueOrExisting("complexBuilderIntro", app.state.complexBuilderIntro);
  app.state.complexBuilderRows = rows;
  saveState();
  render();
}

function applyComplexBuilder() {
  if (!requireAdmin()) return;
  const workout = getWorkout(app.state.selectedDate) || getTodayWorkout();
  syncWorkoutDraftFromAdminFields(workout);
  if (isMaxRepsStrength(workout)) {
    const rawMovement = valueOf("maxRepBuilderMovement") || workout.movement || "Movimento";
    const movement = ensureMovementCatalogEntry(rawMovement);
    workout.movement = movement?.name || rawMovement;
    workout.movementId = movement?.id || workout.movementId || "";
    workout.strengthScoreType = "reps";
    workout.prType = "max_reps";
    workout.blocks.strength = buildMaxRepStrengthText({
      intro: valueOf("maxRepBuilderIntro"),
      movement: workout.movement,
      attempts: valueOf("maxRepBuilderAttempts"),
      rest: valueOf("maxRepBuilderRest"),
      standard: valueOf("maxRepBuilderStandard"),
    });
    workout.updatedAt = new Date().toISOString();
    app.state.complexBuilderOpen = false;
    app.state.complexBuilderRows = [];
    app.state.complexBuilderIntro = "";
    saveState();
    clearAdminProgrammingDraftDirty();
    toast("Teste de máximo de reps aplicado à força.");
    render();
    return;
  }
  const rows = readComplexBuilderRows().filter((row) => row.work || row.percent);
  const safeRows = rows.length ? rows : [{ work: valueOf("workoutMovement") || workout.movement || "Complexo", percent: "" }];
  const intro = valueOf("complexBuilderIntro");
  workout.strengthScoreType = "load";
  workout.prType = inferStrengthPrType(workout.strengthScoreType);
  workout.blocks.strength = buildComplexStrengthText(intro, safeRows);
  app.state.complexBuilderOpen = false;
  app.state.complexBuilderRows = [];
  app.state.complexBuilderIntro = "";
  saveState();
  clearAdminProgrammingDraftDirty();
  toast("Sets e reps aplicados à força.");
  render();
}

function saveWeeklyQuickField(field) {
  if (!field || !requireAdmin()) return;
  const workout = getWorkout(field.dataset.weeklyDate);
  if (!workout) return;
  const key = String(field.dataset.weeklyKey || "");
  const type = String(field.dataset.weeklyType || "block");
  const nextValue = String(field.value || "").trim();
  const blocks = normalizeWorkoutBlocks(workout);
  const previousValue = type === "workout" ? String(workout[key] || "") : String(blocks[key] || "");
  if (nextValue === previousValue) return;
  if (type === "workout") {
    if (key !== "title") return;
    workout.title = nextValue;
  } else {
    if (!Object.prototype.hasOwnProperty.call(blocks, key)) return;
    blocks[key] = nextValue;
    workout.blocks = blocks;
  }
  workout.updatedAt = new Date().toISOString();
  if (!saveState()) {
    field.value = previousValue;
    return;
  }
  field.classList.add("weekly-field-saved");
  window.setTimeout?.(() => field.classList.remove("weekly-field-saved"), 900);
}

function saveWeeklyHyroxQuickField(field) {
  if (!field || !requireAdmin()) return;
  const date = String(field.dataset.weeklyDate || "");
  const type = String(field.dataset.weeklyHyroxType || "");
  const blockIndex = Number(field.dataset.weeklyHyroxBlockIndex || -1);
  if (!isValidIsoDate(date)) return;
  const current = getHyroxWorkoutForDate(date);
  const nextValue = String(field.value || "").trim();
  let previousValue = "";

  if (type === "title") {
    previousValue = String(current.title || "");
    if (nextValue === previousValue) return;
    replaceHyroxWorkout({ ...current, title: nextValue || "HYROX Session" });
  } else if (type === "block" && blockIndex >= 0) {
    const blocks = normalizeHyroxBlocks(current.blocks).map((block) => ({ ...block }));
    if (!blocks[blockIndex]) return;
    previousValue = formatWeeklyHyroxBlock(blocks[blockIndex]);
    if (nextValue === previousValue) return;
    blocks[blockIndex] = parseWeeklyHyroxBlockText(nextValue, blocks[blockIndex], blockIndex);
    replaceHyroxWorkout({ ...current, blocks });
  } else if (type === "coachNotes" && blockIndex >= 0) {
    const blocks = normalizeHyroxBlocks(current.blocks).map((block) => ({ ...block }));
    if (!blocks[blockIndex]) return;
    previousValue = String(blocks[blockIndex].coachNotes || "");
    if (nextValue === previousValue) return;
    blocks[blockIndex].coachNotes = nextValue;
    replaceHyroxWorkout({ ...current, blocks });
  } else {
    return;
  }

  if (!saveState()) {
    field.value = previousValue;
    return;
  }
  field.classList.add("weekly-field-saved");
  window.setTimeout?.(() => field.classList.remove("weekly-field-saved"), 900);
}

function parseWeeklyHyroxBlockText(text = "", currentBlock = {}, index = 0) {
  const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
  const title = String(lines.shift() || "").trim() || currentBlock.title || getHyroxDefaultBlockTitle(currentBlock.type, index);
  const duration = String(lines.shift() || "").trim();
  const content = lines.join("\n").trim();
  return normalizeHyroxBlock({
    ...currentBlock,
    title,
    duration,
    content,
  }, index);
}

const WEEKLY_CROSS_BLOCK_GROUPS = {
  strength: [
    { key: "strength", label: "Sets e Reps", type: "block", placeholder: "Sem sets/reps de forca" },
    { key: "strengthPublicNotes", label: "Strength Descricao", type: "block", placeholder: "Sem descricao de strength" },
    { key: "strengthNotes", label: "Coach notes Strength", type: "block", placeholder: "Sem notas de strength" },
  ],
  wod: [
    { key: "metcon", label: "WOD", type: "block", placeholder: "Sem WOD" },
    { key: "notes", label: "Coach notes WOD", type: "block", placeholder: "Sem notas de WOD" },
  ],
};

function normalizeWeeklyCrossBlockOrder(order = []) {
  let source = Array.isArray(order) ? order : String(order || "").split(/[,\s|>]+/);
  if (!source.length || !String(source[0] || "").trim()) source = ["strength", "wod"];
  const normalized = source
    .map((item) => String(item || "").trim().toLowerCase())
    .filter((item, index, list) => ["strength", "wod"].includes(item) && list.indexOf(item) === index);
  ["strength", "wod"].forEach((group) => {
    if (!normalized.includes(group)) normalized.push(group);
  });
  return normalized;
}

function getWeeklyCrossBlockOrder(workout) {
  return normalizeWeeklyCrossBlockOrder(workout?.blockOrder);
}

function buildWeeklyCrossRows() {
  return [
    { key: "title", label: "Titulo", type: "workout", placeholder: "Sem titulo" },
    { key: "warmup", label: "Warm-up", type: "block", placeholder: "Sem warm-up" },
    { key: "warmupNotes", label: "Coach notes Warm-up", type: "block", placeholder: "Sem notas de warm-up" },
  ];
}

function getWeeklyCrossRowsForWorkout(workout) {
  return [
    ...buildWeeklyCrossRows(),
    ...getWeeklyCrossBlockOrder(workout).flatMap((group) => WEEKLY_CROSS_BLOCK_GROUPS[group].map((row) => ({ ...row, group }))),
  ];
}

function reorderWeeklyCrossBlockOrder(currentOrder, sourceGroup, targetGroup) {
  const order = normalizeWeeklyCrossBlockOrder(currentOrder);
  const sourceIndex = order.indexOf(sourceGroup);
  const targetIndex = order.indexOf(targetGroup);
  if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return order;
  const [moved] = order.splice(sourceIndex, 1);
  order.splice(targetIndex, 0, moved);
  return normalizeWeeklyCrossBlockOrder(order);
}

function normalizeWeeklyConfirmMode(mode = "cross") {
  return String(mode || "cross").trim().toLowerCase() === "hyrox" ? "hyrox" : "cross";
}

function getWeeklyConfirmMode() {
  return normalizeWeeklyConfirmMode(app.ui.weeklyConfirmMode || "cross");
}

function setWeeklyConfirmMode(mode = "cross") {
  app.ui.weeklyConfirmMode = normalizeWeeklyConfirmMode(mode);
  render();
}

function startWeeklyDayDrag(event, target) {
  if (!canAdmin()) return;
  const date = String(target.dataset.weeklyDayDate || "");
  const mode = normalizeWeeklyConfirmMode(target.dataset.weeklyMode || getWeeklyConfirmMode());
  if (!date) return;
  app.ui.weeklyDragDate = date;
  app.ui.weeklyDragMode = mode;
  target.classList.add("is-dragging");
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", `${mode}:${date}`);
  }
}

function handleWeeklyDayDragOver(event, target) {
  if (!canAdmin() || !app.ui.weeklyDragDate) return;
  const targetDate = String(target.dataset.weeklyDayDate || "");
  const targetMode = normalizeWeeklyConfirmMode(target.dataset.weeklyMode || getWeeklyConfirmMode());
  if (targetMode !== normalizeWeeklyConfirmMode(app.ui.weeklyDragMode)) return;
  if (!targetDate || targetDate === app.ui.weeklyDragDate) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  document.querySelectorAll(".weekly-day-cell.is-drop-target").forEach((node) => {
    if (node !== target) node.classList.remove("is-drop-target");
  });
  target.classList.add("is-drop-target");
}

function dropWeeklyDay(event, target) {
  if (!canAdmin()) return;
  const rawTransfer = event.dataTransfer?.getData("text/plain") || "";
  const [transferMode, transferDate] = rawTransfer.includes(":") ? rawTransfer.split(":") : ["", rawTransfer];
  const mode = normalizeWeeklyConfirmMode(app.ui.weeklyDragMode || transferMode || target.dataset.weeklyMode || getWeeklyConfirmMode());
  const sourceDate = app.ui.weeklyDragDate || transferDate || "";
  const targetDate = String(target.dataset.weeklyDayDate || "");
  const targetMode = normalizeWeeklyConfirmMode(target.dataset.weeklyMode || getWeeklyConfirmMode());
  event.preventDefault();
  clearWeeklyDayDragState();
  if (mode !== targetMode) return;
  if (!sourceDate || !targetDate || sourceDate === targetDate) return;
  if (mode === "hyrox") moveWeeklyHyroxProgramming(sourceDate, targetDate);
  else moveWeeklyWorkoutProgramming(sourceDate, targetDate);
}

function clearWeeklyDayDragState() {
  app.ui.weeklyDragDate = "";
  app.ui.weeklyDragMode = "";
  app.ui.weeklyBlockDragGroup = "";
  app.ui.weeklyBlockDragDate = "";
  document.querySelectorAll?.(".weekly-day-cell.is-dragging, .weekly-day-cell.is-drop-target").forEach((node) => {
    node.classList.remove("is-dragging", "is-drop-target");
  });
  document.querySelectorAll?.(".weekly-block-group-draggable.is-dragging, .weekly-block-group-draggable.is-drop-target").forEach((node) => {
    node.classList.remove("is-dragging", "is-drop-target");
  });
}

function startWeeklyCrossBlockDrag(event, target) {
  if (!canAdmin() || getWeeklyConfirmMode() !== "cross") return;
  const group = String(target.dataset.weeklyBlockGroup || "");
  const date = String(target.dataset.weeklyBlockDate || "");
  if (!["strength", "wod"].includes(group)) return;
  if (!isValidIsoDate(date)) return;
  app.ui.weeklyBlockDragGroup = group;
  app.ui.weeklyBlockDragDate = date;
  target.classList.add("is-dragging");
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", `cross-block:${date}:${group}`);
  }
}

function handleWeeklyCrossBlockDragOver(event, target) {
  if (!canAdmin() || !app.ui.weeklyBlockDragGroup || getWeeklyConfirmMode() !== "cross") return;
  const targetGroup = String(target.dataset.weeklyBlockGroup || "");
  const targetDate = String(target.dataset.weeklyBlockDate || "");
  if (!["strength", "wod"].includes(targetGroup) || targetGroup === app.ui.weeklyBlockDragGroup) return;
  if (targetDate !== app.ui.weeklyBlockDragDate) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  document.querySelectorAll(".weekly-block-group-draggable.is-drop-target").forEach((node) => {
    if (node !== target) node.classList.remove("is-drop-target");
  });
  target.classList.add("is-drop-target");
}

function dropWeeklyCrossBlockGroup(event, target) {
  if (!canAdmin() || getWeeklyConfirmMode() !== "cross") return;
  const rawTransfer = event.dataTransfer?.getData("text/plain") || "";
  const [, transferDate = "", transferGroup = ""] = rawTransfer.startsWith("cross-block:") ? rawTransfer.split(":") : [];
  const sourceGroup = app.ui.weeklyBlockDragGroup || transferGroup;
  const sourceDate = app.ui.weeklyBlockDragDate || transferDate;
  const targetGroup = String(target.dataset.weeklyBlockGroup || "");
  const targetDate = String(target.dataset.weeklyBlockDate || "");
  event.preventDefault();
  clearWeeklyDayDragState();
  if (!isValidIsoDate(sourceDate) || sourceDate !== targetDate) return;
  if (!sourceGroup || !targetGroup || sourceGroup === targetGroup) return;
  moveWeeklyCrossBlockGroup(sourceDate, sourceGroup, targetGroup);
}

function moveWeeklyCrossBlockGroup(date, sourceGroup, targetGroup) {
  if (!requireAdmin()) return;
  const workout = getWorkout(date);
  if (!workout) return;
  const nextOrder = reorderWeeklyCrossBlockOrder(getWeeklyCrossBlockOrder(workout), sourceGroup, targetGroup);
  const previousOrder = getWeeklyCrossBlockOrder(workout);
  if (nextOrder.join("|") === previousOrder.join("|")) return;
  workout.blockOrder = nextOrder;
  workout.updatedAt = new Date().toISOString();
  if (!commitState("Ordem Strength/WOD atualizada.")) return;
  render();
}

function getWorkoutProgrammingPayload(workout) {
  const blocks = normalizeWorkoutBlocks(workout);
  return {
    title: String(workout?.title || ""),
    strengthScoreType: String(workout?.strengthScoreType || "load"),
    prType: String(workout?.prType || "load"),
    scoreType: String(workout?.scoreType || "time"),
    teamMode: normalizeWorkoutTeamMode(workout?.teamMode || "individual"),
    movement: String(workout?.movement || ""),
    movementId: String(workout?.movementId || ""),
    strengthRepTarget: workout?.strengthRepTarget || "",
    strengthParts: normalizeStrengthParts(workout?.strengthParts),
    strengthPlan: getSimpleStrengthPlan(workout),
    wodKind: normalizeWodKind(workout?.wodKind || (workout?.benchmarkId ? "benchmark" : "normal")),
    benchmarkId: String(workout?.benchmarkId || ""),
    benchmarkName: String(workout?.benchmarkName || ""),
    blockOrder: normalizeWeeklyCrossBlockOrder(workout?.blockOrder),
    blocks: {
      warmup: String(blocks.warmup || ""),
      warmupNotes: String(blocks.warmupNotes || ""),
      strength: String(blocks.strength || ""),
      strengthPublicNotes: String(blocks.strengthPublicNotes || ""),
      strengthNotes: String(blocks.strengthNotes || ""),
      metcon: String(blocks.metcon || ""),
      notes: String(blocks.notes || ""),
    },
  };
}

function applyWorkoutProgrammingPayload(workout, payload, updatedAt) {
  if (!workout || !payload) return;
  workout.title = payload.title;
  workout.strengthScoreType = payload.strengthScoreType;
  workout.prType = payload.prType;
  workout.scoreType = payload.scoreType;
  workout.teamMode = normalizeWorkoutTeamMode(payload.teamMode);
  workout.movement = payload.movement;
  workout.movementId = payload.movementId;
  workout.strengthRepTarget = payload.strengthRepTarget;
  workout.strengthParts = normalizeStrengthParts(payload.strengthParts);
  if (payload.strengthPlan) workout.strengthPlan = payload.strengthPlan;
  else delete workout.strengthPlan;
  workout.wodKind = normalizeWodKind(payload.wodKind);
  workout.benchmarkId = payload.benchmarkId;
  workout.benchmarkName = payload.benchmarkName;
  workout.blockOrder = normalizeWeeklyCrossBlockOrder(payload.blockOrder);
  workout.blocks = normalizeWorkoutBlocks({ blocks: payload.blocks || {} });
  workout.updatedAt = updatedAt;
}

function moveWeeklyWorkoutProgramming(sourceDate, targetDate) {
  if (!requireAdmin()) return;
  const weekStart = isoDate(startOfWeek(new Date(`${sourceDate}T12:00:00`)));
  const days = getWeeklyConfirmDays(weekStart).filter((day) => day.workout);
  const sourceIndex = days.findIndex((day) => day.date === sourceDate);
  const targetIndex = days.findIndex((day) => day.date === targetDate);
  if (sourceIndex < 0 || targetIndex < 0) return;
  const affected = days.slice(Math.min(sourceIndex, targetIndex), Math.max(sourceIndex, targetIndex) + 1);
  const affectedDates = new Set(affected.map((day) => day.date));
  const hasResults = (app.state.results || []).some((result) => {
    const resultDate = result.workoutDate || result.date || getWorkoutDateFromId(result.workoutId);
    return affectedDates.has(resultDate);
  });
  if (hasResults && window.confirm) {
    const ok = window.confirm("Esta reorganização não move resultados já registados. Queres mover só a programação?");
    if (!ok) return;
  }
  const payloads = days.map((day) => getWorkoutProgrammingPayload(day.workout));
  const [moved] = payloads.splice(sourceIndex, 1);
  payloads.splice(targetIndex, 0, moved);
  const updatedAt = new Date().toISOString();
  days.forEach((day, index) => applyWorkoutProgrammingPayload(day.workout, payloads[index], updatedAt));
  if (!commitState("Programação semanal reorganizada.")) return;
  render();
}

function getHyroxProgrammingPayload(hyroxWorkout) {
  return {
    title: String(hyroxWorkout?.title || "HYROX Session"),
    blocks: normalizeHyroxBlocks(hyroxWorkout?.blocks || []).map((block) => ({ ...block })),
  };
}

function applyHyroxProgrammingPayload(date, payload) {
  const current = getHyroxWorkoutForDate(date);
  replaceHyroxWorkout({
    ...current,
    title: payload.title || "HYROX Session",
    blocks: (payload.blocks || []).map((block, index) => normalizeHyroxBlock({ ...block, id: `hb-${date}-${index + 1}` }, index)),
  });
}

function moveWeeklyHyroxProgramming(sourceDate, targetDate) {
  if (!requireAdmin()) return;
  const weekStart = isoDate(startOfWeek(new Date(`${sourceDate}T12:00:00`)));
  const days = getWeeklyConfirmDays(weekStart).filter((day) => day.workout);
  const sourceIndex = days.findIndex((day) => day.date === sourceDate);
  const targetIndex = days.findIndex((day) => day.date === targetDate);
  if (sourceIndex < 0 || targetIndex < 0) return;
  const payloads = days.map((day) => getHyroxProgrammingPayload(getHyroxWorkoutForDate(day.date)));
  const [moved] = payloads.splice(sourceIndex, 1);
  payloads.splice(targetIndex, 0, moved);
  days.forEach((day, index) => applyHyroxProgrammingPayload(day.date, payloads[index]));
  if (!commitState("Programação HYROX reorganizada.")) return;
  render();
}

function getWeeklyPlannerModal() {
  return app.ui.weeklyPlannerModal || null;
}

function closeWeeklyPlannerModal() {
  app.ui.weeklyPlannerModal = null;
  app.ui.weeklyStrengthMode = "";
  app.ui.weeklyStrengthMainMovement = "";
  app.ui.weeklyStrengthIntro = "";
  app.ui.weeklyStrengthRows = [];
  app.ui.weeklyStrengthParts = null;
  app.ui.weeklyStrengthMultiMode = false;
  render();
}

// Multi-part strength prescription. Legacy sessions continue using blocks.strength.
function normalizeStrengthParts(parts) {
  if (!Array.isArray(parts)) return [];
  return parts.slice(0, 8).map((part, index) => {
    const legacyRow = { work: String(part?.work || "").trim(), percent: String(part?.percent || "").trim() };
    const count = Math.max(1, Math.min(30, Number(part?.sets) || 1));
    const rawRows = Array.isArray(part?.rows) && part.rows.length
      ? part.rows.slice(0, 30)
      : Array.from({ length: count }, () => ({ ...legacyRow }));
    const rows = rawRows.map((row) => ({
      work: String(row?.work || "").trim(),
      percent: String(row?.percent || "").trim(),
    }));
    return {
      id: String.fromCharCode(65 + index),
      interval: String(part?.interval || "").trim(),
      sets: rows.length,
      work: rows[0]?.work || "",
      percent: rows[0]?.percent || "",
      rows,
      notes: String(part?.notes || "").trim(),
    };
  }).filter((part) => part.rows.some((row) => row.work));
}

function strengthPartsPrescription(parts) {
  return normalizeStrengthParts(parts).map((part) => {
    const first = part.rows[0];
    const sameRows = part.rows.every((row) => row.work === first.work && row.percent === first.percent);
    const renderRow = (row) => `${row.work}${row.percent ? ` @${row.percent}` : ""}`;
    const prescription = sameRows
      ? [renderRow(first)]
      : part.rows.map((row, index) => `Set ${index + 1}: ${renderRow(row)}`);
    if (part.notes) prescription[prescription.length - 1] += `; ${part.notes}`;
    prescription[prescription.length - 1] += ".";
    const timing = part.interval ? `Every ${part.interval} × ` : "";
    return [`${part.id}) ${timing}${part.sets} ${part.sets === 1 ? "set" : "sets"}`, ...prescription].join("\n");
  }).join("\n\n");
}

function splitWeeklyStrengthPartWork(work) {
  const raw = String(work || "").trim();
  if (/^\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+)?$/.test(raw)) return { reps: raw, movement: "" };
  const match = raw.match(/^(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+)?)\s+(.+)$/);
  return match ? { reps: match[1], movement: match[2] } : { reps: "", movement: raw };
}

function readWeeklyStrengthParts() {
  return (app.ui.weeklyStrengthParts || []).map((fallback, index) => {
    const initialRows = Array.isArray(fallback.rows) && fallback.rows.length
      ? fallback.rows
      : Array.from({ length: Math.max(1, Number(fallback.sets) || 1) }, () => ({ work: fallback.work || "", percent: fallback.percent || "" }));
    const rows = initialRows.map((row, setIndex) => {
      const parsed = splitWeeklyStrengthPartWork(row.work);
      const repsField = document.getElementById(`weeklyStrengthPartReps-${index}-${setIndex}`);
      const movementField = document.getElementById(`weeklyStrengthPartMovement-${index}-${setIndex}`);
      const percentField = document.getElementById(`weeklyStrengthPartPercent-${index}-${setIndex}`);
      const reps = repsField ? repsField.value.trim() : parsed.reps;
      const movement = movementField ? movementField.value.trim() : parsed.movement;
      return {
        movement,
        work: [reps, movement].filter(Boolean).join(" ").trim(),
        percent: percentField ? percentField.value.trim() : row.percent || "",
      };
    });
    return {
      interval: fieldValueOrExisting(`weeklyStrengthPartInterval-${index}`, fallback.interval),
      sets: rows.length,
      work: rows[0]?.work || "",
      percent: rows[0]?.percent || "",
      rows,
      notes: fallback.notes || "",
    };
  });
}

function toggleWeeklyStrengthMulti() {
  if (!requireAdmin()) return;
  if (app.ui.weeklyStrengthMultiMode) {
    app.ui.weeklyStrengthParts = readWeeklyStrengthParts();
  } else {
    // If changing to multi-part mode, keep legacy prescription intact until saved.
    app.ui.weeklyStrengthIntro = fieldValueOrExisting("weeklyStrengthIntro", app.ui.weeklyStrengthIntro);
    app.ui.weeklyStrengthRows = readWeeklyStrengthRows({ keepEmpty: true });
    if (!app.ui.weeklyStrengthParts?.length) {
      if (app.ui.weeklyStrengthRows.length > 30) return toast("Cada parte pode ter até 30 sets.");
      app.ui.weeklyStrengthParts = [{ interval: "", rows: app.ui.weeklyStrengthRows, notes: app.ui.weeklyStrengthIntro }];
    }
  }
  app.ui.weeklyStrengthMultiMode = !app.ui.weeklyStrengthMultiMode;
  if (app.ui.weeklyStrengthMultiMode) app.ui.weeklyStrengthMode = "load";
  render();
}

function addWeeklyStrengthPart() {
  if (!requireAdmin()) return;
  const parts = readWeeklyStrengthParts();
  if (parts.length >= 8) return toast("Máximo de 8 partes de força.");
  app.ui.weeklyStrengthParts = [...parts, { interval: "", sets: 1, rows: [{ work: "", percent: "" }], notes: "" }];
  render();
  document.getElementById(`catalog-weeklyStrengthPartMovement-${parts.length}-0`)?.focus();
}

function addWeeklyStrengthPartSet(index, newMovement = false) {
  if (!requireAdmin()) return;
  const parts = readWeeklyStrengthParts();
  if (!parts[index]) return;
  if (parts[index].rows.length >= 30) return toast("Máximo de 30 sets por parte.");
  const previous = parts[index].rows.at(-1) || { work: "", percent: "" };
  parts[index].rows.push(newMovement ? { work: "", percent: "" } : { ...previous });
  parts[index].sets = parts[index].rows.length;
  app.ui.weeklyStrengthParts = parts;
  render();
  if (newMovement) document.getElementById(`catalog-weeklyStrengthPartMovement-${index}-${parts[index].rows.length - 1}`)?.focus();
}

function removeWeeklyStrengthPartSet(index, setIndex) {
  if (!requireAdmin()) return;
  const parts = readWeeklyStrengthParts();
  if (!parts[index] || parts[index].rows.length <= 1) return;
  parts[index].rows.splice(setIndex, 1);
  parts[index].sets = parts[index].rows.length;
  app.ui.weeklyStrengthParts = parts;
  render();
}

function removeWeeklyStrengthPart(index) {
  if (!requireAdmin()) return;
  const parts = readWeeklyStrengthParts();
  if (parts.length <= 1) return;
  parts.splice(index, 1);
  app.ui.weeklyStrengthParts = parts;
  render();
}

function renderWeeklyStrengthParts() {
  const parts = app.ui.weeklyStrengthParts || [];
  return `<div class="weekly-strength-parts">
    ${parts.map((part, index) => {
      const rows = Array.isArray(part.rows) && part.rows.length ? part.rows :
        Array.from({ length: Math.max(1, Math.min(30, Number(part.sets) || 1)) }, () => ({ work: part.work || "", percent: part.percent || "" }));
      return `<section class="workout-block weekly-strength-part">
        <div class="section-heading compact"><h3>Parte ${String.fromCharCode(65 + index)} <small>· ${rows.length} ${rows.length === 1 ? "set" : "sets"}</small></h3>
          ${index ? `<button class="btn secondary" type="button" data-action="remove-weekly-strength-part" data-index="${index}" aria-label="Remover parte">Remover parte</button>` : ""}
        </div>
        <div class="builder-set-list">
          ${rows.map((row, setIndex) => {
            const parsed = splitWeeklyStrengthPartWork(row.work);
            return `<div class="builder-set-row weekly-strength-row">
              <span class="complex-set-number">${setIndex + 1}</span>
              <label class="field builder-reps-field"><span>Reps</span><input id="weeklyStrengthPartReps-${index}-${setIndex}" value="${escapeAttr(parsed.reps)}" placeholder="Ex: 3" /></label>
              ${renderStrengthMovementField(`weeklyStrengthPartMovement-${index}-${setIndex}`, parsed.movement)}
              <label class="field"><span>%</span><input id="weeklyStrengthPartPercent-${index}-${setIndex}" value="${escapeAttr(row.percent)}" placeholder="Ex: 65%" /></label>
              <button class="btn secondary builder-remove" type="button" data-action="remove-weekly-strength-part-set" data-index="${index}" data-set-index="${setIndex}" ${rows.length <= 1 ? "disabled" : ""}>Remover</button>
            </div>`;
          }).join("")}
        </div>
        <div class="action-row builder-actions">
          <button class="btn secondary weekly-add-strength-row-button" type="button" data-action="add-weekly-strength-part-set" data-index="${index}" ${rows.length >= 30 ? "disabled" : ""}>+ Set</button>
          <button class="btn secondary" type="button" data-action="add-weekly-part-movement" data-index="${index}" ${rows.length >= 30 ? "disabled" : ""}>+ Movimento</button>
        </div>
        ${part.notes ? `<p class="item-sub">${escapeHtml(part.notes)}</p>` : ""}
      </section>`;
    }).join("")}
    <button class="btn secondary" type="button" data-action="add-weekly-strength-part" ${parts.length >= 8 ? "disabled" : ""}>+ Adicionar parte</button>
  </div>`;
}

function openWeeklyStrengthEditor(date) {
  if (!requireAdmin()) return;
  const workout = getWorkout(date);
  if (!workout) return;
  app.ui.weeklyPlannerModal = { type: "strength", date: workout.date };
  app.ui.weeklyStrengthMode = getEffectiveStrengthScoreType(workout);
  app.ui.weeklyStrengthMainMovement = workout.movement || "";
  const parts = normalizeStrengthParts(workout.strengthParts);
  app.ui.weeklyStrengthParts = parts;
  app.ui.weeklyStrengthMultiMode = parts.length > 0;
  app.ui.weeklyStrengthIntro = parts.length ? "" : getComplexBuilderIntro(workout);
  app.ui.weeklyStrengthRows = parts.length ? parts.flatMap((part) => part.rows) : parseComplexBuilderRowsFromWorkout(workout);
  render();
}

function openWeeklyWodEditor(date) {
  if (!requireAdmin()) return;
  const workout = getWorkout(date);
  if (!workout) return;
  app.ui.weeklyPlannerModal = { type: "wod", date: workout.date };
  render();
}

function readWeeklyStrengthRows(options = {}) {
  const source = normalizeBuilderRows(app.ui.weeklyStrengthRows);
  const count = Math.max(source.length, 1);
  const rows = Array.from({ length: count }, (_, index) => {
    const fallback = source[index] || {};
    const reps = fieldValueOrExisting(`weeklyStrengthReps-${index}`, fallback.reps);
    const movement = fieldValueOrExisting(`weeklyStrengthMovementRow-${index}`, fallback.movement);
    return {
      reps,
      movement,
      work: buildComplexWork(reps, movement),
      percent: normalizePercentValue(fieldValueOrExisting(`weeklyStrengthPercent-${index}`, fallback.percent)),
    };
  });
  return options.keepEmpty ? rows : rows.filter((row) => row.reps || row.movement || row.work || row.percent);
}

function syncWeeklyStrengthRowsFromMainMovement(nextMovement) {
  const movement = String(nextMovement || "").trim();
  const previousMainMovement = app.ui.weeklyStrengthMainMovement || "";
  const rows = readWeeklyStrengthRows({ keepEmpty: true });
  const nextRows = rows.length ? rows : [{ reps: "", movement: "", work: "", percent: "" }];
  nextRows.forEach((row, index) => {
    const current = String(row.movement || "").trim();
    if (current && current !== previousMainMovement) return;
    row.movement = movement;
    row.work = buildComplexWork(row.reps, movement) || movement;
    const field = typeof document !== "undefined" ? document.getElementById(`weeklyStrengthMovementRow-${index}`) : null;
    if (field) setStrengthMovementFieldValue(field, movement);
  });
  app.ui.weeklyStrengthRows = nextRows;
  app.ui.weeklyStrengthMainMovement = movement;
}

function addWeeklyStrengthRow(newMovement = false) {
  if (!requireAdmin()) return;
  app.ui.weeklyStrengthMode = valueOf("weeklyStrengthScoreType") || app.ui.weeklyStrengthMode || getWeeklyStrengthModalMode();
  if (app.ui.weeklyStrengthMode === "quality") return;
  app.ui.weeklyStrengthIntro = fieldValueOrExisting("weeklyStrengthIntro", app.ui.weeklyStrengthIntro);
  const rows = readWeeklyStrengthRows({ keepEmpty: true });
  const movement =
    [...rows].reverse().map((row) => row.movement).find(Boolean) ||
    valueOf("weeklyStrengthMovement") ||
    "";
  const previous = rows.at(-1) || {};
  app.ui.weeklyStrengthRows = [...rows, newMovement ? { movement: "" } : { ...previous, movement: previous.movement || movement }];
  render();
  if (newMovement) document.getElementById(`catalog-weeklyStrengthMovementRow-${rows.length}`)?.focus();
}

function removeWeeklyStrengthRow(index) {
  if (!requireAdmin()) return;
  app.ui.weeklyStrengthMode = valueOf("weeklyStrengthScoreType") || app.ui.weeklyStrengthMode || getWeeklyStrengthModalMode();
  const rows = readWeeklyStrengthRows({ keepEmpty: true });
  if (rows.length <= 1) return;
  rows.splice(index, 1);
  app.ui.weeklyStrengthIntro = fieldValueOrExisting("weeklyStrengthIntro", app.ui.weeklyStrengthIntro);
  app.ui.weeklyStrengthRows = rows;
  render();
}

function applyWeeklyStrengthEditor(date) {
  if (!requireAdmin()) return;
  const modalDate = date || getWeeklyPlannerModal()?.date;
  const workout = getWorkout(modalDate);
  if (!workout) return;
  const strengthScoreType = valueOf("weeklyStrengthScoreType") || app.ui.weeklyStrengthMode || workout.strengthScoreType || "load";
  if (!strengthScoreTypes[strengthScoreType]) {
    toast("Escolhe um tipo de força válido.");
    return;
  }
  if (app.ui.weeklyStrengthMultiMode) {
    if (strengthScoreType !== "load") return toast("As partes com registo de cargas devem usar o tipo de resultado Carga.");
    const rawParts = readWeeklyStrengthParts();
    if (!rawParts.length || rawParts.some((part) => part.rows.some((row) => !row.movement))) {
      return toast("Indica o movimento de cada set.");
    }
    if (rawParts.some((part) => part.interval && !/^\d{1,2}:[0-5]\d$/.test(part.interval))) {
      return toast("Usa mm:ss no intervalo ou deixa o campo vazio.");
    }
    const parts = normalizeStrengthParts(rawParts);
    for (const name of new Set(rawParts.flatMap((part) => part.rows.map((row) => row.movement)))) {
      ensureMovementCatalogEntry(name);
    }
    const mainMovement = findMovementInCatalog(rawParts[0].rows[0].movement);
    const previousBlocks = normalizeWorkoutBlocks(workout);
    workout.blocks = previousBlocks;
    workout.strengthParts = parts;
    delete workout.strengthPlan;
    workout.blocks.strength = strengthPartsPrescription(parts);
    // Preserve Strength Descrição: it can contain an On Ramp and technical instructions
    // that are intentionally different from the per-set load-entry rows.
    workout.movement = mainMovement?.name || rawParts[0].rows[0].movement;
    workout.movementId = mainMovement?.id || "";
    workout.strengthScoreType = "load";
    workout.prType = "load";
    workout.updatedAt = new Date().toISOString();
    if (!commitState("Partes da força guardadas.")) return;
    app.ui.weeklyPlannerModal = null;
    app.ui.weeklyStrengthParts = null;
    app.ui.weeklyStrengthMultiMode = false;
    render();
    return;
  }
  if (strengthScoreType === "quality") {
    delete workout.strengthParts;
    delete workout.strengthPlan;
    workout.strengthScoreType = "quality";
    workout.prType = "load";
    workout.blocks = normalizeWorkoutBlocks(workout);
    workout.blocks.strength = "";
    workout.updatedAt = new Date().toISOString();
    if (!commitState("Força marcada como qualidade.")) return;
    app.ui.weeklyPlannerModal = null;
    app.ui.weeklyStrengthMode = "";
    app.ui.weeklyStrengthMainMovement = "";
    app.ui.weeklyStrengthIntro = "";
    app.ui.weeklyStrengthRows = [];
    render();
    return;
  }
  const rows = readWeeklyStrengthRows();
  const rawMovementName = fieldValueOrExisting("weeklyStrengthMovement", app.ui.weeklyStrengthMainMovement) || rows[0]?.movement || "";
  if (!rows.length && rawMovementName) rows.push({ movement: rawMovementName });
  if (!rows.length || rows.some((row) => !row.movement)) return toast("Indica o movimento de cada set.");
  for (const name of new Set(rows.map((row) => row.movement))) ensureMovementCatalogEntry(name);
  delete workout.strengthParts;
  const movementMigration = splitLegacyRepPrefixedMovement(rawMovementName);
  const movement = rawMovementName ? ensureMovementCatalogEntry(rawMovementName) : null;
  workout.strengthScoreType = strengthScoreType;
  workout.movement = movement?.name || movementMigration?.name || rawMovementName;
  workout.movementId = movement?.id || "";
  if (movementMigration) workout.strengthRepTarget = Number(workout.strengthRepTarget || movementMigration.reps);
  workout.prType = inferStrengthPrType(strengthScoreType);
  const intro = fieldValueOrExisting("weeklyStrengthIntro", app.ui.weeklyStrengthIntro);
  workout.blocks = normalizeWorkoutBlocks(workout);
  workout.strengthPlan = { intro, rows: rows.map(({ reps, movement, percent }) =>
    strengthScoreType === "reps" ? { movement } : { reps, movement, percent }) };
  workout.blocks.strength = simpleStrengthPrescription(workout, workout.strengthPlan);
  workout.strengthScoreType = getEffectiveStrengthScoreType(workout);
  workout.updatedAt = new Date().toISOString();
  if (!commitState("Sets e Reps guardados.")) return;
  app.ui.weeklyPlannerModal = null;
  app.ui.weeklyStrengthMode = "";
  app.ui.weeklyStrengthMainMovement = "";
  app.ui.weeklyStrengthIntro = "";
  app.ui.weeklyStrengthRows = [];
  render();
}

function buildWeeklyMaxRepsStrengthText(intro, fallbackMovement, rows = []) {
  const movements = normalizeBuilderRows(rows)
    .map((row) => row.movement || splitComplexWork(row.work).movement)
    .filter(Boolean);
  const uniqueMovements = [...new Set(movements.length ? movements : [fallbackMovement || "Movimento"])];
  return [
    intro,
    ...uniqueMovements.map((movement) => `Máximo de reps ${movement}`),
    "Score: total de reps",
  ].filter(Boolean).join("\n");
}

function toggleWeeklyStrengthRepsMode(value) {
  app.ui.weeklyStrengthMode = value || app.ui.weeklyStrengthMode || "load";
  if (app.ui.weeklyStrengthMultiMode && value !== "load") {
    const parts = readWeeklyStrengthParts();
    app.ui.weeklyStrengthRows = parts.flatMap(part => part.rows.map(row => ({
      ...splitWeeklyStrengthPartWork(row.work), work: row.work, percent: row.percent,
    })));
    app.ui.weeklyStrengthMultiMode = false;
    render();
    return;
  }
  const modal = document.querySelector?.(".weekly-strength-modal");
  if (!modal) return;
  modal.classList.toggle("weekly-strength-reps-mode", value === "reps");
  modal.classList.toggle("weekly-strength-quality-mode", value === "quality");
  modal.querySelectorAll("[id^='weeklyStrengthReps-'], [id^='weeklyStrengthPercent-']").forEach((field) => {
    field.disabled = value === "reps" || value === "quality";
  });
  modal.querySelectorAll("#weeklyStrengthMovement, #weeklyStrengthIntro, [id^='weeklyStrengthMovementRow-'], select[data-movement-field]").forEach((field) => {
    field.disabled = value === "quality";
  });
  const saveButton = modal.querySelector("[data-action='apply-weekly-strength-editor']");
  if (saveButton) saveButton.textContent = value === "quality" ? "Guardar Qualidade" : "Guardar Sets e Reps";
  modal.querySelector("[data-action='add-weekly-strength-row']")?.classList.toggle("hidden", value === "reps");
}

function renderWeeklyStrengthRow(row, index, totalRows) {
  const split = splitComplexWork(row.work);
  const reps = row.reps || split.reps;
  const movement = row.movement || split.movement;
  const strengthMode = getWeeklyStrengthModalMode();
  const isRepsMode = strengthMode === "reps";
  const isQualityMode = strengthMode === "quality";
  return `
    <div class="builder-set-row weekly-strength-row">
      <span class="complex-set-number">${index + 1}</span>
      <label class="field builder-reps-field">
        <span>Reps</span>
        <input id="weeklyStrengthReps-${index}" value="${escapeAttr(reps)}" inputmode="decimal" placeholder="Ex: 2" ${isRepsMode || isQualityMode ? "disabled" : ""} />
      </label>
      ${renderStrengthMovementField(`weeklyStrengthMovementRow-${index}`, movement, { disabled: isQualityMode })}
      <label class="field weekly-strength-percent-field">
        <span>%</span>
        <input id="weeklyStrengthPercent-${index}" value="${escapeAttr(row.percent)}" placeholder="Ex: 65%" ${isRepsMode || isQualityMode ? "disabled" : ""} />
      </label>
      <button class="btn secondary builder-remove" data-action="remove-weekly-strength-row" data-index="${index}" type="button" ${totalRows <= 1 ? "disabled" : ""}>Remover</button>
    </div>
  `;
}

function getWeeklyStrengthModalMode() {
  const modal = getWeeklyPlannerModal();
  const workout = modal?.type === "strength" ? getWorkout(modal.date) : null;
  return app.ui.weeklyStrengthMode || getEffectiveStrengthScoreType(workout);
}

function renderWeeklyPlannerModal() {
  const modal = getWeeklyPlannerModal();
  if (!modal || !canAdmin()) return "";
  const workout = getWorkout(modal.date);
  if (!workout) return "";
  if (modal.type === "strength") return renderWeeklyStrengthModal(workout);
  if (modal.type === "wod") return renderWeeklyWodModal(workout);
  return "";
}

function renderWeeklyStrengthModal(workout) {
  const rows = normalizeBuilderRows(app.ui.weeklyStrengthRows);
  const safeRows = rows.length ? rows : parseComplexBuilderRowsFromWorkout(workout);
  const strengthMode = app.ui.weeklyStrengthMultiMode ? "load" : getWeeklyStrengthModalMode();
  const repsModeClass = strengthMode === "reps" ? "weekly-strength-reps-mode" : "";
  const qualityModeClass = strengthMode === "quality" ? "weekly-strength-quality-mode" : "";
  const multi = Boolean(app.ui.weeklyStrengthMultiMode);
  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Editar Sets e Reps semanal">
      <div class="modal-panel complex-builder-modal weekly-planner-modal weekly-strength-modal ${repsModeClass} ${qualityModeClass}">
        <div class="modal-header">
          <div class="weekly-strength-heading">
            <h2>Sets e Reps</h2>
            <span class="weekly-strength-date">${escapeHtml(formatDateShort(workout.date))}</span>
            <select id="weeklyStrengthScoreType" aria-label="Tipo de resultado">
              ${getStrengthScoreTypeOptions(workout).map(([key, label]) => `<option value="${key}" ${strengthMode === key ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}
            </select>

          </div>
          <button class="icon-button" data-action="close-weekly-planner-modal" type="button" aria-label="Fechar">×</button>
        </div>
        <div class="weekly-strength-toolbar">
          <div class="weekly-strength-new-movement">
            <label for="weeklyStrengthNewMovement">Novo movimento</label>
            <input id="weeklyStrengthNewMovement" type="text" autocomplete="off" />
            <button class="btn secondary" data-action="add-weekly-strength-catalog-movement" type="button">Guardar</button>
          </div>
          <button class="btn secondary" data-action="toggle-weekly-strength-multi" type="button">${multi ? "Editor simples" : "Partes A / B / C"}</button>
        </div>
        ${multi ? "" : `<div class="form-grid weekly-planner-config-grid">
          ${renderStrengthMovementField("weeklyStrengthMovement", app.ui.weeklyStrengthMainMovement, {
            label: "Movimento principal", className: "weekly-strength-movement-field", disabled: strengthMode === "quality",
          })}</div>`}
        ${multi ? renderWeeklyStrengthParts() : `
        <div class="builder-set-list">
          ${safeRows.map((row, index) => renderWeeklyStrengthRow(row, index, safeRows.length)).join("")}
        </div>
        <div class="action-row builder-actions">
          <button class="btn secondary weekly-add-strength-row-button ${strengthMode === "reps" ? "hidden" : ""}" data-action="add-weekly-strength-row" type="button">Adicionar set</button>
          <button class="btn secondary weekly-add-strength-row-button" data-action="add-weekly-strength-movement" type="button">Adicionar movimento</button>
        </div>
        `}
        <div class="action-row builder-actions">
          <button class="btn secondary" data-action="close-weekly-planner-modal" type="button">Cancelar</button>
          <button class="btn" data-action="apply-weekly-strength-editor" data-date="${escapeAttr(workout.date)}" type="button">${strengthMode === "quality" ? "Guardar Qualidade" : "Guardar Sets e Reps"}</button>
        </div>
      </div>
    </div>
  `;
}

function renderWeeklyWodModal(workout) {
  const isBenchmark = isBenchmarkWorkout(workout);
  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Editar WOD semanal">
      <div class="modal-panel complex-builder-modal weekly-planner-modal">
        <div class="modal-header">
          <div>
            <span class="panel-kicker">Programação · ${escapeHtml(formatDateLong(workout.date))}</span>
            <h2>WOD</h2>
          </div>
          <button class="icon-button" data-action="close-weekly-planner-modal" type="button" aria-label="Fechar">×</button>
        </div>
        <div class="admin-wod-benchmark-config">
          <label class="field">
            <span>Categoria WOD</span>
            <select id="weeklyWodKind">
              <option value="normal" ${isBenchmark ? "" : "selected"}>Normal</option>
              <option value="benchmark" ${isBenchmark ? "selected" : ""}>Benchmark</option>
            </select>
          </label>
          <div id="weeklyBenchmarkFields" class="benchmark-programming-fields ${isBenchmark ? "" : "hidden"}">
            <label class="field">
              <span>Benchmark</span>
              <select id="weeklyBenchmarkSelect">
                ${renderBenchmarkOptions(workout)}
              </select>
            </label>
            <div class="field benchmark-name-field">
              <span>Nome do benchmark</span>
              <div class="benchmark-name-picker">
                <input id="weeklyBenchmarkName" value="${escapeAttr(workout.benchmarkName || "")}" placeholder="Escolher ou escrever novo benchmark" autocomplete="off" />
                <button class="btn secondary" data-action="add-weekly-wod-benchmark" data-date="${escapeAttr(workout.date)}" type="button">Guardar novo</button>
              </div>
            </div>
          </div>
        </div>
        <div class="form-grid weekly-planner-config-grid">
          <label class="field">
            <span>Tipo</span>
            <select id="weeklyScoreType">
              ${Object.entries(scoreTypes).filter(([key]) => !["complex", "quality"].includes(key)).map(([key, label]) => `<option value="${key}" ${workout.scoreType === key ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}
            </select>
          </label>
          <label class="field">
            <span>Formato</span>
            <select id="weeklyTeamMode">
              ${renderWorkoutTeamModeOptions(workout.teamMode)}
            </select>
          </label>
        </div>
        <label class="field wide">
          <span>Treino</span>
          <textarea id="weeklyMetcon" rows="12" placeholder="Escreve o WOD">${escapeHtml(normalizeWorkoutBlocks(workout).metcon || "")}</textarea>
        </label>
        <div class="action-row builder-actions">
          <button class="btn secondary" data-action="close-weekly-planner-modal" type="button">Cancelar</button>
          <button class="btn" data-action="apply-weekly-wod-editor" data-date="${escapeAttr(workout.date)}" type="button">Guardar WOD</button>
        </div>
      </div>
    </div>
  `;
}

function toggleWeeklyBenchmarkFields(value) {
  const fields = document.getElementById("weeklyBenchmarkFields");
  if (!fields) return;
  fields.classList.toggle("hidden", normalizeWodKind(value) !== "benchmark");
}

function applyWeeklyBenchmarkTemplateToForm(benchmarkId) {
  const benchmark = findBenchmarkInCatalog(benchmarkId, normalizeBenchmarkCatalog(app.state?.benchmarks || [], app.state?.workouts || []));
  if (!benchmark) return;
  const nameInput = document.getElementById("weeklyBenchmarkName");
  const scoreSelect = document.getElementById("weeklyScoreType");
  const teamSelect = document.getElementById("weeklyTeamMode");
  const metcon = document.getElementById("weeklyMetcon");
  if (nameInput) nameInput.value = benchmark.name;
  if (scoreSelect) scoreSelect.value = benchmark.scoreType;
  if (teamSelect) teamSelect.value = benchmark.teamMode;
  if (metcon) metcon.value = benchmark.description;
}

function applyWeeklyWodEditor(date) {
  if (!requireAdmin()) return;
  const workout = getWorkout(date || getWeeklyPlannerModal()?.date);
  if (!workout) return;
  const scoreType = valueOf("weeklyScoreType") || "time";
  if (!scoreTypes[scoreType] || ["complex", "quality"].includes(scoreType)) {
    toast("Escolhe um tipo de WOD válido.");
    return;
  }
  const teamMode = normalizeWorkoutTeamMode(valueOf("weeklyTeamMode") || workout.teamMode || "individual");
  const kind = normalizeWodKind(valueOf("weeklyWodKind") || workout.wodKind || "normal");
  workout.scoreType = scoreType;
  workout.teamMode = teamMode;
  workout.wodKind = kind;
  if (kind === "benchmark") {
    const selectedId = valueOf("weeklyBenchmarkSelect") || workout.benchmarkId || "";
    const typedName = valueOf("weeklyBenchmarkName") || workout.benchmarkName || "";
    if (!typedName && !selectedId) {
      toast("Escolhe ou escreve o nome do benchmark.");
      return;
    }
    const selectedBenchmark = findBenchmarkInCatalog(selectedId || typedName, normalizeBenchmarkCatalog(app.state.benchmarks || [], app.state.workouts || []));
    const benchmark = selectedBenchmark || ensureBenchmarkCatalogEntry({
      name: typedName,
      scoreType,
      teamMode,
      description: valueOf("weeklyMetcon"),
      category: "HPBOX",
    });
    workout.benchmarkId = benchmark?.id || selectedId || benchmarkSlug(typedName);
    workout.benchmarkName = benchmark?.name || typedName || workout.title || "Benchmark";
  } else {
    workout.benchmarkId = "";
    workout.benchmarkName = "";
  }
  workout.blocks = normalizeWorkoutBlocks(workout);
  workout.blocks.metcon = valueOf("weeklyMetcon");
  workout.updatedAt = new Date().toISOString();
  if (!commitState("WOD guardado.")) return;
  app.ui.weeklyPlannerModal = null;
  render();
}

function addWeeklyWodBenchmark(date) {
  if (!requireAdmin()) return;
  const workout = getWorkout(date || getWeeklyPlannerModal()?.date);
  if (!workout) return;
  const name = valueOf("weeklyBenchmarkName");
  const description = valueOf("weeklyMetcon");
  const scoreType = valueOf("weeklyScoreType") || "time";
  const teamMode = normalizeWorkoutTeamMode(valueOf("weeklyTeamMode") || "individual");
  if (!name) {
    toast("Escreve o nome do benchmark primeiro.");
    return;
  }
  if (!description) {
    toast("Escreve o WOD antes de guardar o benchmark.");
    return;
  }
  const existing = findBenchmarkInCatalog(name, normalizeBenchmarkCatalog(app.state.benchmarks || [], app.state.workouts || []));
  const benchmark = existing || ensureBenchmarkCatalogEntry({ name, description, scoreType, teamMode, category: "HPBOX" });
  workout.wodKind = "benchmark";
  workout.benchmarkId = benchmark?.id || "";
  workout.benchmarkName = benchmark?.name || name;
  workout.scoreType = scoreType;
  workout.teamMode = teamMode;
  workout.blocks = normalizeWorkoutBlocks(workout);
  workout.blocks.metcon = description;
  workout.updatedAt = new Date().toISOString();
  if (!saveState()) return;
  toast(existing ? "Benchmark já estava na biblioteca." : "Benchmark adicionado à biblioteca.");
  render();
}

function syncWorkoutDraftFromAdminFields(workout) {
  if (!workout) return;
  workout.title = fieldValueOrExisting("workoutTitle", workout.title);
  workout.strengthScoreType = valueOf("workoutStrengthScoreType") || workout.strengthScoreType || "load";
  workout.scoreType = valueOf("workoutScoreType") || workout.scoreType;
  workout.teamMode = normalizeWorkoutTeamMode(valueOf("workoutTeamMode") || workout.teamMode);
  syncBenchmarkDraftFromAdminFields(workout);
  const rawMovementName = fieldValueOrExisting("workoutMovement", workout.movement || "");
  const movementMigration = splitLegacyRepPrefixedMovement(rawMovementName);
  const movement = rawMovementName ? ensureMovementCatalogEntry(rawMovementName) : null;
  workout.movement = movement?.name || movementMigration?.name || rawMovementName;
  workout.movementId = movement?.id || "";
  if (movementMigration) workout.strengthRepTarget = Number(workout.strengthRepTarget || movementMigration.reps);
  workout.prType = inferStrengthPrType(workout.strengthScoreType);
  workout.unlockTime = valueOf("workoutUnlock") || workout.unlockTime || "20:00";
  workout.blocks = {
    warmup: fieldValueOrExisting("workoutWarmup", workout.blocks?.warmup || ""),
    warmupNotes: fieldValueOrExisting("workoutWarmupNotes", workout.blocks?.warmupNotes || ""),
    strength: readDailyStrengthText(workout),
    strengthPublicNotes: fieldValueOrExisting("workoutStrengthPublicNotes", workout.blocks?.strengthPublicNotes || ""),
    strengthNotes: fieldValueOrExisting("workoutStrengthNotes", workout.blocks?.strengthNotes || ""),
    metcon: fieldValueOrExisting("workoutMetcon", workout.blocks?.metcon || ""),
    notes: fieldValueOrExisting("workoutNotes", workout.blocks?.notes || ""),
  };
  workout.strengthScoreType = getEffectiveStrengthScoreType(workout);
  workout.updatedAt = new Date().toISOString();
}

function syncHyroxDraftFromAdminFields() {
  if (typeof document === "undefined" || !document.getElementById("hyroxTitle")) return;
  replaceHyroxWorkout(readHyroxWorkoutFromForm());
}

function fieldValueOrExisting(id, fallback = "") {
  const field = typeof document !== "undefined" ? document.getElementById(id) : null;
  return field ? String(field.value || "").trim() : fallback;
}

function readComplexBuilderRows(options = {}) {
  const source = normalizeBuilderRows(app.state.complexBuilderRows);
  const count = Math.max(source.length, 1);
  const rows = Array.from({ length: count }, (_, index) => {
    const fallback = source[index] || {};
    const legacyWork = valueOf(`builderWork-${index}`);
    const legacySplit = splitComplexWork(legacyWork);
    const reps = valueOf(`builderReps-${index}`) || legacySplit.reps || fallback.reps || "";
    const movement = valueOf(`builderMovement-${index}`) || legacySplit.movement || fallback.movement || "";
    const work = buildComplexWork(reps, movement) || legacyWork || fallback.work || "";
    return {
      reps,
      movement,
      work,
      percent: normalizePercentValue(valueOf(`builderPercent-${index}`) || fallback.percent || ""),
    };
  });
  return options.keepEmpty ? rows : rows.filter((row) => row.reps || row.movement || row.work || row.percent);
}

function normalizeBuilderRows(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => {
    const split = splitComplexWork(row.work || "");
    const reps = String(row.reps || split.reps || "").trim();
    const movement = String(row.movement || split.movement || "").trim();
    return {
      reps,
      movement,
      work: buildComplexWork(reps, movement) || String(row.work || "").trim(),
      percent: normalizePercentValue(row.percent),
    };
  });
}

function simpleStrengthPrescription(workout, plan) {
  return getEffectiveStrengthScoreType(workout) === "reps"
    ? buildWeeklyMaxRepsStrengthText(plan.intro, workout.movement, plan.rows)
    : buildComplexStrengthText(plan.intro, plan.rows);
}

function getSimpleStrengthPlan(workout) {
  const plan = workout?.strengthPlan;
  // Older clients can change the text while leaving these rows untouched.
  if (!Array.isArray(plan?.rows) || !plan.rows.length) return null;
  return simpleStrengthPrescription(workout, plan) === workout.blocks?.strength ? plan : null;
}

function getPlannedStrengthRows(workout) {
  const plan = getSimpleStrengthPlan(workout);
  return plan ? normalizeBuilderRows(plan.rows) : parseComplexRowsFromText(workout?.blocks?.strength, workout?.movement);
}

function readLegacyStrengthEditor(workout) {
  const text = String(workout?.blocks?.strength || "");
  const weeklyMaxReps = /^Score: total de reps$/im.test(text);
  const instructions = [];
  const rows = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || (weeklyMaxReps && /^Score: total de reps$/i.test(line))) continue;
    const maxReps = weeklyMaxReps && line.match(/^Máximo de reps (.+)$/i);
    if (maxReps) {
      rows.push({ movement: maxReps[1] });
      continue;
    }
    if (/^\d+\s*(?:min\b|minutos?\b|segundos?\b|minutes?\b|seconds?\b|tentativas?\b)/i.test(line)) {
      instructions.push(line);
      continue;
    }
    const percentageRows = parseComplexRowsFromText(line, workout?.movement);
    if (percentageRows.length) rows.push(...percentageRows);
    else if (!weeklyMaxReps && (line === workout?.movement || findMovementInCatalog(line) ||
      /^\d+(?:[.,]\d+)?\s+\S/.test(line) || /^Do a set every 2 minutes\.$/i.test(instructions[0]))) {
      rows.push(...expandComplexWorkRows(line, workout?.movement));
    } else instructions.push(line);
  }
  return { intro: instructions.join("\n"), rows };
}

function getComplexBuilderIntro(workout) {
  return getSimpleStrengthPlan(workout)?.intro ?? readLegacyStrengthEditor(workout).intro;
}

function parseComplexBuilderRowsFromWorkout(workout) {
  const plan = getSimpleStrengthPlan(workout);
  if (plan) return normalizeBuilderRows(plan.rows);
  const { intro, rows } = readLegacyStrengthEditor(workout);
  if (rows.length) return compactBuilderRowsForEditing(rows, intro);
  const movement = workout?.movement || "";
  const reps = workout?.strengthRepTarget ? String(workout.strengthRepTarget) : "";
  return [{ reps, movement, work: buildComplexWork(reps, movement) || movement, percent: "" }];
}

function buildComplexStrengthText(intro, rows) {
  const normalizedRows = normalizeBuilderRows(rows).filter((row) => row.reps || row.movement || row.work || row.percent);
  const lines = compactBuilderRowsForText(normalizedRows, intro);
  return [intro, ...lines].filter(Boolean).join("\n");
}

function compactBuilderRowsForEditing(rows, intro = "") {
  const normalizedRows = normalizeBuilderRows(rows).filter((row) => row.reps || row.movement || row.work || row.percent);
  if (!normalizedRows.length || !looksLikeEmomIntro(intro)) return normalizedRows;
  const firstKey = builderRowTextKey(normalizedRows[0]);
  return normalizedRows.every((row) => builderRowTextKey(row) === firstKey) ? [normalizedRows[0]] : normalizedRows;
}

function compactBuilderRowsForText(rows, intro = "") {
  const normalizedRows = normalizeBuilderRows(rows).filter((row) => row.reps || row.movement || row.work || row.percent);
  if (!normalizedRows.length) return [];
  if (looksLikeEmomIntro(intro)) {
    const firstKey = builderRowTextKey(normalizedRows[0]);
    if (normalizedRows.every((row) => builderRowTextKey(row) === firstKey)) {
      return [formatBuilderRowText(normalizedRows[0])];
    }
  }
  const lines = [];
  let current = null;
  normalizedRows.forEach((row) => {
    const key = builderRowTextKey(row);
    if (current && current.key === key) {
      current.count += 1;
      return;
    }
    current = { key, row, count: 1 };
    lines.push(current);
  });
  return lines.map((group) => formatBuilderRowText(group.row, group.count));
}

function looksLikeEmomIntro(value) {
  return /\bemom\b/i.test(String(value || ""));
}

function getEmomRepeatCount(value) {
  const match = String(value || "").match(/\bemom\s+(\d+)/i);
  if (!match) return 0;
  return Math.max(1, Math.min(60, Number(match[1]) || 0));
}

function builderRowTextKey(row) {
  return formatBuilderRowText(row).toLowerCase().replace(/\s+/g, " ").trim();
}

function formatBuilderRowText(row, repeatCount = 1) {
  const normalized = normalizeBuilderRows([row])[0] || {};
  const work = buildComplexWork(normalized.reps, normalized.movement) || normalized.work;
  const percent = normalized.percent ? ` @${formatPercentForDisplay(normalized.percent)}` : "";
  const line = `${work}${percent}`.trim();
  return repeatCount > 1 ? `${repeatCount} x ${line}` : line;
}


function getWeeklyConfirmDays(anchorDate) {
  const mondayDate = startOfWeek(new Date(`${anchorDate || isoDate(new Date())}T12:00:00`));
  return Array.from({ length: 6 }, (_, index) => {
    const date = isoDate(addDays(mondayDate, index));
    return {
      index,
      date,
      label: index === 5 ? "Sábado" : `${weekNames[index]} Feira`,
      workout: getWorkout(date),
    };
  });
}

function getWeeklyConfirmRows() {
  return [
    { key: "title", label: "Título", type: "workout", placeholder: "Sem título" },
    { key: "warmup", label: "Warm-up", type: "block", placeholder: "Sem warm-up" },
    { key: "warmupNotes", label: "Coach notes Warm-up", type: "block", placeholder: "Sem notas de warm-up" },
    { key: "strength", label: "Sets e Reps", type: "block", placeholder: "Sem sets/reps de força" },
    { key: "strengthPublicNotes", label: "Strength Descrição", type: "block", placeholder: "Sem descrição de strength" },
    { key: "strengthNotes", label: "Coach notes Strength", type: "block", placeholder: "Sem notas de strength" },
    { key: "metcon", label: "WOD", type: "block", placeholder: "Sem WOD" },
    { key: "notes", label: "Coach notes WOD", type: "block", placeholder: "Sem notas de WOD" },
  ];
}

function getWeeklyHyroxConfirmRows(days = []) {
  const maxBlocks = Math.max(
    1,
    ...days.map((day) => normalizeHyroxBlocks(getHyroxWorkoutForDate(day.date).blocks).length)
  );
  const blockRows = [];
  Array.from({ length: maxBlocks }, (_, index) => index).forEach((index) => {
    blockRows.push({
      key: `hyroxBlock-${index}`,
      label: `Bloco ${index + 1}`,
      type: "hyroxBlock",
      blockIndex: index,
      placeholder: "Sem bloco HYROX",
    });
    blockRows.push({
      key: `hyroxCoachNotes-${index}`,
      label: `Coach notes Bloco ${index + 1}`,
      type: "hyroxCoachNotes",
      blockIndex: index,
      placeholder: "Sem coach notes HYROX",
    });
  });
  return [
    { key: "hyroxTitle", label: "Título HYROX", type: "hyroxTitle", placeholder: "Sem título HYROX" },
    ...blockRows,
  ];
}

function getWeeklyConfirmRowsForMode(mode, days) {
  return normalizeWeeklyConfirmMode(mode) === "hyrox" ? getWeeklyHyroxConfirmRows(days) : buildWeeklyCrossRows(days);
}

function renderWeeklyConfirmModeSwitch(activeMode) {
  const modes = [
    ["cross", "Cross Training"],
    ["hyrox", "HYROX"],
  ];
  return `
    <div class="weekly-confirm-mode-switch" role="tablist" aria-label="Tipo de programação semanal">
      ${modes
        .map(
          ([mode, label]) => `
            <button class="weekly-mode-tab ${activeMode === mode ? "active" : ""}" data-action="set-weekly-confirm-mode" data-mode="${escapeAttr(mode)}" type="button">
              ${escapeHtml(label)}
            </button>
          `
        )
        .join("")}
    </div>
  `;
}

function renderWeeklyProgrammingConfirm(anchorDate) {
  const days = getWeeklyConfirmDays(anchorDate);
  const mode = getWeeklyConfirmMode();
  const rows = getWeeklyConfirmRowsForMode(mode, days);
  const weekStart = days[0]?.date || anchorDate;
  const weekEnd = days[days.length - 1]?.date || anchorDate;
  const missingDays = days.filter((day) => !day.workout).length;
  const adminEditable = canAdmin();
  const modeLabel = mode === "hyrox" ? "HYROX" : "Cross Training";
  return `
    <section class="result-section weekly-programming-tester weekly-confirm-view weekly-confirm-${escapeAttr(mode)} ${adminEditable ? "weekly-confirm-editable" : ""}">
      <div class="section-heading weekly-programming-heading">
        <div>
          <h3>Programação</h3>
          <p class="item-sub weekly-confirm-copy">${adminEditable ? "Podes editar aqui os mesmos treinos que aparecem em Programação." : "Consulta os treinos de segunda-feira a sábado."}</p>
        </div>
        <span class="chip blue">${escapeHtml(formatDateShort(weekStart))} - ${escapeHtml(formatDateShort(weekEnd))}</span>
      </div>
      ${renderWeeklyConfirmModeSwitch(mode)}
      ${missingDays ? `<div class="empty-state"><h3>Semana incompleta</h3><p>Cria primeiro esta semana nos botões de semana. Faltam ${missingDays} dia(s).</p></div>` : ""}
      ${adminEditable ? renderWeeklyViewSwitch() : ""}
      ${adminEditable && app.ui.weeklyOverview ? renderWeeklyOverview(days, mode) :
        mode === "cross" ? renderWeeklyCrossColumns(days, adminEditable) : renderWeeklyMatrixGrid(rows, days, adminEditable, mode)}
      <div class="weekly-programming-help">
        ${adminEditable ? '<span class="weekly-confirm-help-copy">O texto fica guardado quando sais da célula. Em Sets e Reps e WOD, usa o botão Guardar.</span>' : ""}
      </div>
    </section>
  `;
}

function renderWeeklyViewSwitch() {
  return `<div class="weekly-view-switch" aria-label="Vista semanal">
    <button class="btn ${app.ui.weeklyOverview ? "secondary" : ""}" data-action="set-weekly-overview" data-overview="false" type="button">Grelha semanal</button>
    <button class="btn ${app.ui.weeklyOverview ? "" : "secondary"}" data-action="set-weekly-overview" data-overview="true" type="button">Vista geral</button>
  </div>`;
}

function renderWeeklyOverview(days, mode) {
  return `<div class="weekly-overview-grid">${days.map(day => {
    const workout = day.workout;
    const blocks = normalizeWorkoutBlocks(workout || {});
    const hyrox = mode === "hyrox" ? getHyroxWorkoutForDate(day.date) : null;
    const title = hyrox?.title || workout?.title || "Sem título";
    const filled = [blocks.warmup, blocks.strength || blocks.strengthPublicNotes, blocks.metcon].filter(Boolean).length;
    const status = !workout ? "Sem treino" : mode === "hyrox" ? "HYROX" : `${filled} de 3 blocos preenchidos`;
    return `<article class="weekly-overview-card"><span>${escapeHtml(day.label)} · ${escapeHtml(formatDateShort(day.date))}</span>
      <h3>${escapeHtml(title)}</h3><p>${escapeHtml(status)}</p>
      <button class="btn secondary" data-action="open-weekly-day" data-date="${escapeAttr(day.date)}" type="button" ${workout ? "" : "disabled"}>Editar dia</button></article>`;
  }).join("")}</div>`;
}

function renderWeeklyConfirmRow(row, days) {
  const draggableGroup = canAdmin() && getWeeklyConfirmMode() === "cross" && ["strength", "wod"].includes(row.group);
  const weekStart = days[0]?.date || app.state.selectedDate || "";
  return `
    <div class="weekly-row-label weekly-row-label-${escapeAttr(row.key)} ${draggableGroup ? "weekly-block-group-draggable" : ""}" ${
      draggableGroup
        ? `draggable="true" data-weekly-block-group="${escapeAttr(row.group)}" data-weekly-week-start="${escapeAttr(weekStart)}" title="Arrastar grupo Strength/WOD"`
        : ""
    }>
      <span>${escapeHtml(row.label)}</span>
      ${draggableGroup ? `<em>Arrastar</em>` : ""}
    </div>
    ${days.map((day) => renderWeeklyConfirmCell(row, day)).join("")}
  `;
}

function renderWeeklyMatrixGrid(rows, days, adminEditable, mode) {
  if (mode === "hyrox") {
    return `<div class="weekly-programming-scroll weekly-cross-scroll" role="region" aria-label="Grelha semanal HYROX">
      <div class="weekly-cross-columns">${days.map(day => `<section class="weekly-cross-day-column">
        ${renderWeeklyDayHeader(day, adminEditable, mode)}
        <div class="weekly-cross-day-stack">${rows.map(row => `<div class="weekly-cross-day-row">
          ${renderWeeklyCollapsibleCell(row, day, renderWeeklyConfirmCell(row, day), mode)}
        </div>`).join("")}</div>
      </section>`).join("")}</div></div>`;
  }
  if (mode === "hyrox") {
    return `<div class="weekly-programming-scroll weekly-cross-scroll" role="region" aria-label="Grelha semanal HYROX">
      <div class="weekly-cross-columns">${days.map(day => `<section class="weekly-cross-day-column">
        ${renderWeeklyDayHeader(day, adminEditable, mode)}
        <div class="weekly-cross-day-stack">${rows.map(row => renderWeeklyCollapsibleCell(row, day, renderWeeklyConfirmCell(row, day), mode)).join("")}</div>
      </section>`).join("")}</div></div>`;
  }
  return `
    <div class="weekly-programming-scroll" role="region" aria-label="Grelha semanal de programação">
      <div class="weekly-programming-grid" style="--weekly-row-count:${rows.length}">
        <div class="weekly-corner-cell">Bloco</div>
        ${days.map((day) => renderWeeklyDayHeader(day, adminEditable, mode)).join("")}
        ${rows.map((row) => renderWeeklyConfirmRow(row, days)).join("")}
      </div>
    </div>
  `;
}

function renderWeeklyCrossColumns(days, adminEditable) {
  return `
    <div class="weekly-programming-scroll weekly-cross-scroll" role="region" aria-label="Grelha semanal de programação Cross Training">
      <div class="weekly-cross-columns">
        ${days.map((day) => renderWeeklyCrossDayColumn(day, adminEditable)).join("")}
      </div>
    </div>
  `;
}

function renderWeeklyCrossDayColumn(day, adminEditable) {
  const rows = getWeeklyCrossRowsForWorkout(day.workout);
  return `
    <section class="weekly-cross-day-column">
      ${renderWeeklyDayHeader(day, adminEditable, "cross")}
      <div class="weekly-cross-day-stack">
        ${rows.map((row) => renderWeeklyCrossDayRow(row, day)).join("")}
      </div>
    </section>
  `;
}

function renderWeeklyCrossDayRow(row, day) {
  const draggableGroup = canAdmin() && Boolean(day.workout) && ["strength", "wod"].includes(row.group);
  const titleRow = row.key === "title";
  return `
    <div class="weekly-cross-day-row ${titleRow ? "weekly-cross-day-row-title" : ""} ${draggableGroup ? "weekly-block-group-draggable" : ""}" ${
      draggableGroup
        ? `draggable="true" data-weekly-block-group="${escapeAttr(row.group)}" data-weekly-block-date="${escapeAttr(day.date)}" title="Arrastar grupo Strength/WOD deste dia"`
        : ""
    }>
      ${renderWeeklyCollapsibleCell(row, day, renderWeeklyConfirmCell(row, day), "cross", draggableGroup)}
    </div>
  `;
}

function renderWeeklyCollapsibleCell(row, day, content, mode, draggable = false) {
  const key = `${mode}:${day.date}:${row.key}`;
  const collapsed = app.ui.collapsedWeeklyCells?.has(key);
  return `<details class="weekly-collapsible-cell" data-weekly-cell="${escapeAttr(key)}" ${collapsed ? "" : "open"}>
    <summary class="weekly-cross-row-label weekly-row-label-${escapeAttr(row.key)}">
      <span>${escapeHtml(row.label)}</span>
      ${draggable ? "<em>Arrastar</em>" : ""}
    </summary>
    ${content}
  </details>`;
}

function renderWeeklyDayHeader(day, adminEditable, mode = "cross") {
  const draggable = adminEditable && Boolean(day.workout);
  const safeMode = normalizeWeeklyConfirmMode(mode);
  return `
    <div class="weekly-day-cell ${draggable ? "weekly-day-draggable" : ""}" ${draggable ? `draggable="true" data-weekly-day-date="${escapeAttr(day.date)}" data-weekly-mode="${escapeAttr(safeMode)}" title="Arrastar para reorganizar a programação da semana"` : ""}>
      <strong>${escapeHtml(day.label)}</strong>
      <span>${escapeHtml(formatDateShort(day.date))}</span>
      ${draggable ? `<em>Arrastar</em>` : ""}
    </div>
  `;
}

function renderWeeklyConfirmCell(row, day) {
  if (row.type === "hyroxTitle" || row.type === "hyroxBlock" || row.type === "hyroxCoachNotes") {
    return renderWeeklyHyroxConfirmCell(row, day);
  }
  const workout = day.workout || {};
  const blocks = normalizeWorkoutBlocks(workout);
  const value = row.type === "workout" ? String(workout[row.key] || "") : String(blocks[row.key] || "");
  const id = `weekly-${row.key}-${day.index}`;
  const compactRows = row.key === "title" ? 3 : ["warmupNotes", "strengthPublicNotes", "strengthNotes", "notes"].includes(row.key) ? 10 : 14;
  const adminEditable = canAdmin() && Boolean(day.workout);
  const structuredAction =
    row.key === "strength"
      ? "open-weekly-strength-editor"
      : row.key === "metcon"
      ? "open-weekly-wod-editor"
      : "";
  const editableTextField = adminEditable && !structuredAction;
  return `
    <label class="weekly-cell weekly-cell-${escapeAttr(row.key)} ${structuredAction ? "weekly-cell-structured" : ""} field">
      <span>${escapeHtml(row.label)} · ${escapeHtml(day.label)}</span>
      ${
        structuredAction && adminEditable
          ? `<button class="btn secondary weekly-structured-button" data-action="${escapeAttr(structuredAction)}" data-date="${escapeAttr(day.date)}" type="button">${row.key === "strength" ? "Editar Sets e Reps" : "Editar WOD"}</button>`
          : ""
      }
      <textarea class="weekly-compact-textarea" id="${escapeAttr(id)}" rows="${compactRows}" placeholder="${escapeAttr(row.placeholder)}" ${
        editableTextField
          ? `data-weekly-quick-field="1" data-weekly-date="${escapeAttr(day.date)}" data-weekly-key="${escapeAttr(row.key)}" data-weekly-type="${escapeAttr(row.type)}"`
          : day.workout
          ? "readonly"
          : "disabled"
      }>${escapeHtml(value)}</textarea>
    </label>
  `;
}

function renderWeeklyHyroxConfirmCell(row, day) {
  const hyroxWorkout = getHyroxWorkoutForDate(day.date);
  const blocks = normalizeHyroxBlocks(hyroxWorkout.blocks);
  const block = blocks[row.blockIndex];
  const value =
    row.type === "hyroxTitle"
      ? String(hyroxWorkout.title || "")
      : row.type === "hyroxCoachNotes"
      ? String(block?.coachNotes || "")
      : formatWeeklyHyroxBlock(block);
  const compactRows = row.type === "hyroxTitle" ? 3 : row.type === "hyroxCoachNotes" ? 10 : 13;
  const adminEditable = canAdmin() && Boolean(day.workout);
  const editableTextField =
    adminEditable && (row.type === "hyroxTitle" || Boolean(block));
  return `
    <label class="weekly-cell weekly-cell-${escapeAttr(row.key)} weekly-cell-hyrox field">
      <span>${escapeHtml(row.label)} · ${escapeHtml(day.label)}</span>
      <textarea class="weekly-compact-textarea" rows="${compactRows}" placeholder="${escapeAttr(row.placeholder)}" ${
        editableTextField
          ? `data-weekly-hyrox-field="1" data-weekly-date="${escapeAttr(day.date)}" data-weekly-hyrox-type="${escapeAttr(row.type === "hyroxTitle" ? "title" : row.type === "hyroxCoachNotes" ? "coachNotes" : "block")}" data-weekly-hyrox-block-index="${escapeAttr(row.blockIndex ?? "")}"`
          : day.workout
          ? "readonly"
          : "disabled"
      }>${escapeHtml(value)}</textarea>
    </label>
  `;
}

function formatWeeklyHyroxBlock(block) {
  if (!block) return "";
  return [
    block.title || getHyroxBlockTypeLabel(block.type),
    block.duration,
    block.content,
  ].filter(Boolean).join("\n");
}

function renderAdminProgrammingNavigation(activeTab) {
  if (!canAdmin() || !["weekly", "programming"].includes(activeTab)) return "";
  return `<div class="admin-programming-navigation" aria-label="Vistas da programação">
    <button class="btn ${activeTab === "weekly" ? "" : "secondary"}" data-action="select-admin-tab" data-tab="weekly" type="button" aria-pressed="${activeTab === "weekly"}">Programação</button>
    <button class="btn ${activeTab === "programming" ? "" : "secondary"}" data-action="select-admin-tab" data-tab="programming" type="button" aria-pressed="${activeTab === "programming"}">Programação · Dia a Dia</button>
  </div>`;
}

function renderAdminTabs(activeTab) {
  const tabs = [
    { id: "weekly", label: "Programação" },
    { id: "results", label: "Resultados" },
    ...(SHOW_STAFF_CLASS_TOOLS ? [{ id: "classes", label: "Aulas" }] : []),
    ...(SHOW_CLASS_FEATURES ? [{ id: "attendance", label: "Presenças" }] : []),
    { id: "athletes", label: "Pessoas" },
  ].filter((tab) => canAdmin() || !ADMIN_ONLY_ADMIN_TABS.has(tab.id));
  return `
    <div class="tabs admin-tabs" role="tablist" aria-label="Separadores do admin">
      ${tabs
        .map(
          (tab) => `
            <button class="tab ${(activeTab === tab.id || (activeTab === "programming" && tab.id === "weekly")) ? "active" : ""}" data-action="select-admin-tab" data-tab="${tab.id}" type="button">
              ${escapeHtml(tab.label)}
            </button>
          `
        )
        .join("")}
    </div>
  `;
}

function renderAdminResultsManager(workout) {
  const athletes = getAthletes();
  const selectedAthlete = getSelectedAdminResultAthlete(athletes);
  const selectedStrengthResult = selectedAthlete ? getUserStrengthResult(workout, selectedAthlete) : null;
  const selectedMetconResult = selectedAthlete ? getUserMetconResult(workout, selectedAthlete) : null;
  const registeredRows = athletes
    .map((athlete) => {
      const strengthResult = getUserStrengthResult(workout, athlete);
      const metconResult = getUserMetconResult(workout, athlete);
      const strengthScore = strengthResult ? getStrengthRankingScore(strengthResult, workout) : "";
      const metconScore = metconResult ? getMetconScore(metconResult) : "";
      return { athlete, strengthResult, metconResult, strengthScore, metconScore, hasAnyScore: Boolean(strengthScore || metconScore) };
    })
    .filter((row) => row.hasAnyScore);

  return `
    <div class="result-section admin-results-panel">
      <div class="section-heading">
        <div>
          <h3>Dia selecionado · ${escapeHtml(formatDateLong(workout.date))}</h3>
          <p class="item-sub">${registeredRows.length} atletas com resultado neste treino</p>
        </div>
      </div>

      <div class="admin-metcon-quick-card admin-results-quick-card">
        <div class="section-heading compact-heading">
          <div>
            <h3>Lançar / editar resultados</h3>
            <p class="item-sub">Escolhe um atleta e lança força ou WOD sem abrir uma lista gigante.</p>
          </div>
        </div>
        ${selectedAthlete ? renderAdminResultAthletePicker(selectedAthlete, athletes) : ""}
        ${selectedAthlete ? `<div class="admin-result-editors-grid">
          ${renderAdminStrengthEditor(workout, selectedAthlete, selectedStrengthResult)}
          ${renderAdminMetconEditor(workout, selectedAthlete, selectedMetconResult)}
        </div>` : `<div class="empty-state"><h3>Sem atletas</h3><p>Ainda não há atletas ativos.</p></div>`}
      </div>

      <div class="section-heading compact-heading results-registered-heading">
        <div>
          <h3>Resultados registados</h3>
          <p class="item-sub">Aparecem só atletas que já têm força ou WOD neste dia.</p>
        </div>
      </div>
      <div class="admin-results-list compact-results-list">
        ${
          registeredRows.length
            ? registeredRows.map((row) => renderAdminResultSummaryRow(workout, row.athlete, row.strengthResult, row.metconResult)).join("")
            : `<div class="empty-state"><h3>Sem resultados</h3><p>Ainda ninguém registou neste treino.</p></div>`
        }
      </div>
    </div>
  `;
}

function renderAdminResultAthletePicker(selectedAthlete, athletes = getAthletes()) {
  return `
    <label class="field admin-result-athlete-picker">
      <span>Atleta</span>
      <select id="adminResultAthleteSelect">
        ${athletes
          .map(
            (item) => `<option value="${escapeAttr(item.id)}" ${item.id === selectedAthlete.id ? "selected" : ""}>${escapeHtml(item.name)}</option>`
          )
          .join("")}
      </select>
    </label>
  `;
}

function getSelectedAdminResultAthlete(athletes = []) {
  if (!athletes.length) return null;
  const selected = athletes.find((athlete) => athlete.id === app.state.adminSelectedResultUserId);
  if (selected) return selected;
  app.state.adminSelectedResultUserId = athletes[0].id;
  return athletes[0];
}

function selectAdminResultAthlete(userId) {
  if (!requireManage()) return;
  const athlete = getAthletes().find((item) => item.id === userId);
  if (!athlete) return;
  app.state.adminSelectedResultUserId = athlete.id;
  persistLocalState();
  render();
}

function editAdminRegisteredResult(userId) {
  if (!requireManage()) return;
  const athlete = getAthletes().find((item) => item.id === userId);
  if (!athlete) return;
  app.state.adminSelectedResultUserId = athlete.id;
  persistLocalState();
  render();
  window.requestAnimationFrame(() => {
    const target = document.querySelector(".admin-results-quick-card, .staff-inline-result-panel, .admin-result-athlete-picker");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  toast(`A editar ${athlete.name}.`);
}

function renderAdminResultSummaryRow(workout, athlete, strengthResult, metconResult) {
  const strengthScore = strengthResult ? getStrengthRankingScore(strengthResult, workout) : "";
  const metconScore = metconResult ? getMetconScore(metconResult) : "";
  const strengthDetail = strengthResult && strengthScore ? getStrengthDetail(strengthResult, workout) : "";
  const metconDetail = metconResult && metconScore ? getMetconDetail(metconResult) : "";
  const hasAnyScore = Boolean(strengthScore || metconScore);
  return `
    <div class="admin-result-row ${hasAnyScore ? "" : "empty"}">
      <div>
        <strong>${escapeHtml(athlete.name)}</strong>
        <span>${escapeHtml(athlete.loginName || athlete.id)}</span>
      </div>
      <div>
        <span>Força</span>
        <strong>${strengthScore ? escapeHtml(strengthScore) : "Sem força"}</strong>
        ${strengthDetail ? `<em>${escapeHtml(strengthDetail)}</em>` : ""}
      </div>
      <div>
        <span>WOD</span>
        <strong>${metconScore ? escapeHtml(metconScore) : "Sem WOD"}</strong>
        ${metconResult && isTeamResult(metconResult) ? `<em>${escapeHtml(formatTeamResultName(metconResult, { compact: true }))}</em>` : metconDetail ? `<em>${escapeHtml(metconDetail)}</em>` : ""}
      </div>
      <div class="admin-result-row-actions">
        <span class="chip ${hasAnyScore ? "green" : ""}">${hasAnyScore ? "Registado" : "Sem score"}</span>
        <button class="btn secondary admin-result-edit-button" data-action="edit-admin-registered-result" data-user-id="${escapeAttr(athlete.id)}" type="button">Editar</button>
      </div>
    </div>
  `;
}

function renderAdminStrengthEditor(workout, athlete, result) {
  const safeId = domSafeId(athlete.id);
  const strengthType = getEffectiveStrengthScoreType(workout);
  const strengthInputConfig = getStrengthResultInputConfig(strengthType);
  const existingPrValue = result?.prRawValue || result?.strengthLoad || result?.load || "";
  const existingStrengthMovement = result?.strengthMovement || workout.movement;
  const setLoadEntry = usesStrengthSetLoadEntry(workout);

  return `
    <div class="admin-result-editor-card admin-strength-editor-card">
      <div class="admin-result-editor-title">
        <span>Editar força</span>
        <strong>${escapeHtml(getStrengthScoreTypeLabel(strengthType))}</strong>
      </div>
      ${renderStrengthPrStatsCard(workout, athlete)}
      ${
        setLoadEntry
          ? `${renderAdminStrengthComplexTable(workout, result)}
             <label class="field wide admin-strength-notes-field">
               <span>Notas da força</span>
               <textarea id="adminStrengthNotes-${safeId}" placeholder="Notas públicas da força">${escapeHtml(result?.strengthNotes || "")}</textarea>
             </label>`
          : strengthType === "quality"
            ? `<label class="checkbox-field admin-strength-quality-field">
                 <input id="adminStrengthComplete-${safeId}" type="checkbox" ${result?.strengthScore ? "checked" : ""} />
                 <span>Trabalho de qualidade concluído</span>
               </label>
               <label class="field wide admin-strength-notes-field">
                 <span>Notas da força</span>
                 <textarea id="adminStrengthNotes-${safeId}" placeholder="Notas públicas da força">${escapeHtml(result?.strengthNotes || "")}</textarea>
               </label>`
            : `<div class="admin-strength-simple-grid">
                 <label class="field admin-result-score-field">
                   <span>${escapeHtml(strengthInputConfig.label)}</span>
                   <input id="adminPrValue-${safeId}" value="${escapeAttr(existingPrValue)}" placeholder="${escapeAttr(strengthInputConfig.placeholder)}" />
                 </label>
                 <label class="field admin-result-score-field">
                   <span>Movimento</span>
                   <input id="adminStrengthMovement-${safeId}" value="${escapeAttr(existingStrengthMovement)}" />
                 </label>
                 <label class="field wide admin-strength-notes-field">
                   <span>Notas da força</span>
                   <textarea id="adminStrengthNotes-${safeId}" placeholder="Notas públicas da força">${escapeHtml(result?.strengthNotes || "")}</textarea>
                 </label>
               </div>`
      }
      <button class="btn admin-result-save" data-action="admin-save-strength-result" data-user-id="${escapeAttr(athlete.id)}" type="button">
        Guardar força
      </button>
    </div>
  `;
}

function renderAdminStrengthComplexTable(workout, existing) {
  const rows = getStrengthComplexRows(workout, existing);
  return `
    <div class="complex-table-wrap admin-complex-table-wrap">
      <div class="complex-set-list complex-score-table admin-complex-score-table">
        <div class="complex-score-header" aria-hidden="true">
          <span>Reps</span>
          <span>Movimento</span>
          <span>%</span>
          <span>Carga</span>
        </div>
        ${renderStrengthComplexScoreRowsGrouped(rows)}
      </div>
    </div>
  `;
}

function renderAdminMetconEditor(workout, athlete, result) {
  const safeId = domSafeId(athlete.id);
  const existingScore = result ? getMetconScore(result) : "";
  const existingLevel = result?.metconLevel || result?.level || "RX";
  const existingNotes = result?.metconNotes || result?.notes || "";
  const showForceControl = canAdmin() && isTeamMetconWorkout(workout);
  return `
    <div class="admin-result-editor-card admin-metcon-editor-card">
      <div class="admin-result-editor-title">
        <span>Editar WOD</span>
        <strong>${escapeHtml(scoreTypes[workout.scoreType] || "Score")}</strong>
      </div>
      ${renderMetconTeamPicker(workout, athlete, result, `adminMetconTeamUsers-${safeId}`, { admin: true })}
      ${renderAdminMetconScoreInput(workout, athlete.id, existingScore)}
      <label class="field admin-result-level-field">
        <span>Versão</span>
        <select id="adminMetconLevel-${safeId}">
          ${["RX", "Scaled", "Adaptado"].map(
            (level) => `<option value="${level}" ${existingLevel === level ? "selected" : ""}>${level}</option>`
          ).join("")}
        </select>
      </label>
      ${
        showForceControl
          ? `<label class="checkbox-field admin-metcon-force-field">
              <input id="adminMetconForce-${safeId}" type="checkbox" />
              <span>Forçar substituição se alguém da dupla/equipa já tiver WOD</span>
            </label>
            <p class="item-sub admin-force-warning">Uso com cuidado: substitui só o WOD antigo dos atletas escolhidos. A força fica quieta no canto dela.</p>`
          : ""
      }
      <label class="field wide admin-metcon-notes-field">
        <span>Notas do WOD</span>
        <textarea id="adminMetconNotes-${safeId}" placeholder="Notas públicas do WOD">${escapeHtml(existingNotes)}</textarea>
      </label>
      <button class="btn admin-result-save" data-action="admin-save-metcon-result" data-user-id="${escapeAttr(athlete.id)}" type="button">
        Guardar WOD
      </button>
    </div>
  `;
}

function renderAdminMetconScoreInput(workout, userId, existingScore = "") {
  const safeId = domSafeId(userId);
  const isDnf = isDnfScore(existingScore);
  const scoreForInputs = isDnf ? "" : existingScore;
  const dnfCheckbox = renderMetconDnfCheckbox(`adminMetconDnf-${safeId}`, existingScore);
  if (workout.scoreType === "rounds") {
    const parts = splitRoundsScore(scoreForInputs);
    return `
      <div class="field rounds-score-field admin-result-score-field">
        <span>Resultado do WOD</span>
        <div class="rounds-score-grid" role="group" aria-label="Resultado por rondas e reps">
          <label>
            <span>Rondas</span>
            <input id="adminMetconRounds-${safeId}" value="${escapeAttr(parts.rounds)}" inputmode="numeric" placeholder="5" />
          </label>
          <span class="rounds-score-separator">+</span>
          <label>
            <span>Reps</span>
            <input id="adminMetconReps-${safeId}" value="${escapeAttr(parts.reps)}" inputmode="numeric" placeholder="12" />
          </label>
        </div>
        ${dnfCheckbox}
      </div>
    `;
  }
  if (workout.scoreType === "time") {
    const parts = splitTimeScore(scoreForInputs);
    return `
      <div class="field time-score-field admin-result-score-field ${isDnf ? "is-dnf" : ""}">
        <span>Resultado do WOD</span>
        <div class="time-score-grid" role="group" aria-label="Resultado por tempo">
          <label>
            <span>Min</span>
            <input id="adminMetconMinutes-${safeId}" value="${escapeAttr(parts.minutes)}" inputmode="numeric" placeholder="17" />
          </label>
          <span class="time-score-separator">:</span>
          <label>
            <span>Seg</span>
            <input id="adminMetconSeconds-${safeId}" value="${escapeAttr(parts.seconds)}" inputmode="numeric" placeholder="00" />
          </label>
        </div>
        ${dnfCheckbox}
        ${renderDnfProgressFields(`adminMetconDnfRounds-${safeId}`, `adminMetconDnfReps-${safeId}`, existingScore)}
      </div>
    `;
  }
  return `
    <label class="field admin-result-score-field">
      <span>Resultado do WOD</span>
      <input id="adminMetconScore-${safeId}" value="${escapeAttr(scoreForInputs)}" placeholder="Ex: 140 reps" />
      ${dnfCheckbox}
    </label>
  `;
}

function renderAdminResultsHistory() {
  const results = [...app.state.results].sort((a, b) => {
    const leftDate = getResultWorkoutDate(a);
    const rightDate = getResultWorkoutDate(b);
    if (leftDate !== rightDate) return rightDate.localeCompare(leftDate);
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

  return `
    <div class="result-section admin-results-panel">
      <div class="section-heading">
        <div>
          <h3>Todos os registos guardados</h3>
          <p class="item-sub">${results.length} registos no histórico da box</p>
        </div>
      </div>
      <div class="admin-results-list">
        ${
          results.length
            ? results.map(renderAdminResultHistoryRow).join("")
            : `<div class="empty-state"><h3>Sem resultados</h3><p>Ainda não há registos guardados.</p></div>`
        }
      </div>
    </div>
  `;
}

function renderAdminResultHistoryRow(result) {
  const athlete = getUser(result.userId);
  const workout = getWorkoutForResult(result);
  const strengthScore = workout ? getStrengthRankingScore(result, workout) : result.strengthScore || result.strengthLoad || "";
  const metconScore = getMetconScore(result);
  const date = getResultWorkoutDate(result);
  return `
    <div class="admin-result-row history">
      <div>
        <strong>${escapeHtml(athlete?.name || "Atleta")}</strong>
        <span>${date ? escapeHtml(formatDateShort(date)) : "sem data"}</span>
      </div>
      <div>
        <span>Treino</span>
        <strong>${escapeHtml(workout?.title || "Treino")}</strong>
      </div>
      <div>
        <span>Força</span>
        <strong>${strengthScore ? escapeHtml(strengthScore) : "Sem força"}</strong>
      </div>
      <div>
        <span>WOD</span>
        <strong>${metconScore ? escapeHtml(metconScore) : "Sem WOD"}</strong>
      </div>
    </div>
  `;
}


function normalizeCollapsedProgrammingSections(value = {}) {
  return {
    cross: Boolean(value?.cross),
    hyrox: Boolean(value?.hyrox),
  };
}

function isProgrammingSectionCollapsed(section) {
  const normalized = normalizeCollapsedProgrammingSections(app.state?.collapsedProgrammingSections);
  return Boolean(normalized[section]);
}

function toggleProgrammingSection(section) {
  if (!requireAdmin()) return;
  const key = ["cross", "hyrox"].includes(section) ? section : "cross";
  const current = normalizeCollapsedProgrammingSections(app.state.collapsedProgrammingSections);
  const nextCollapsed = !current[key];
  app.state.collapsedProgrammingSections = { ...current, [key]: nextCollapsed };
  saveState();

  const panel = document.querySelector(`[data-programming-section="${key}"]`);
  if (!panel) return;
  panel.classList.toggle("is-collapsed", nextCollapsed);
  const body = panel.querySelector(".programming-collapsible-body");
  if (body) body.hidden = nextCollapsed;
  const button = panel.querySelector("[data-action='toggle-programming-section']");
  if (button) {
    button.setAttribute("aria-expanded", String(!nextCollapsed));
    button.setAttribute("aria-label", nextCollapsed ? `Abrir ${getProgrammingSectionLabel(key)}` : `Minimizar ${getProgrammingSectionLabel(key)}`);
  }
}

function getProgrammingSectionLabel(section) {
  return section === "hyrox" ? "Programação HYROX" : "Programação Crosstraining";
}

function renderProgrammingCollapsibleHeader(section, title, subtitle = "", chip = "") {
  const collapsed = isProgrammingSectionCollapsed(section);
  return `
    <div class="programming-collapsible-header">
      <div>
        <h3>${escapeHtml(title)}</h3>
        ${subtitle ? `<p class="item-sub">${escapeHtml(subtitle)}</p>` : ""}
      </div>
      <div class="programming-collapsible-header-actions">
        ${chip ? `<span class="chip blue">${escapeHtml(chip)}</span>` : ""}
        <button class="programming-collapsible-toggle" data-action="toggle-programming-section" data-section="${escapeAttr(section)}" type="button" aria-expanded="${collapsed ? "false" : "true"}" aria-label="${collapsed ? "Abrir" : "Minimizar"} ${escapeAttr(title)}">
          <span aria-hidden="true"></span>
        </button>
      </div>
    </div>
  `;
}

function getCollapsedProgrammingBlocks() {
  if (!(app.ui.collapsedProgrammingBlocks instanceof Set)) {
    app.ui.collapsedProgrammingBlocks = new Set(["cross-warmup", "cross-strength", "cross-wod"]);
  }
  return app.ui.collapsedProgrammingBlocks;
}

function isProgrammingBlockCollapsed(blockKey) {
  return getCollapsedProgrammingBlocks().has(String(blockKey || ""));
}

function findProgrammingBlockElement(blockKey) {
  const key = String(blockKey || "");
  return [...document.querySelectorAll("[data-programming-block-key]")]
    .find((element) => element.dataset.programmingBlockKey === key) || null;
}

function applyProgrammingBlockCollapsed(block, collapsed) {
  if (!block) return;
  const nextCollapsed = Boolean(collapsed);
  const label = block.dataset.programmingBlockLabel || "bloco";
  block.classList.toggle("is-collapsed", nextCollapsed);
  const body = [...block.children].find((child) => child.classList.contains("programming-block-body"));
  if (body) body.hidden = nextCollapsed;
  block.querySelectorAll("[data-action='toggle-programming-block']").forEach((button) => {
      button.setAttribute("aria-expanded", String(!nextCollapsed));
      button.setAttribute("aria-label", `${nextCollapsed ? "Abrir" : "Minimizar"} ${label}`);
  });
}

function toggleProgrammingBlock(blockKey) {
  if (!requireAdmin()) return;
  const key = String(blockKey || "");
  if (!key) return;
  const collapsedBlocks = getCollapsedProgrammingBlocks();
  const nextCollapsed = !collapsedBlocks.has(key);
  if (nextCollapsed) {
    collapsedBlocks.add(key);
  } else {
    if (key.indexOf("cross-") === 0) {
      ["cross-warmup", "cross-strength", "cross-wod"].forEach((otherKey) => {
        if (otherKey === key) return;
        collapsedBlocks.add(otherKey);
        applyProgrammingBlockCollapsed(findProgrammingBlockElement(otherKey), true);
      });
    }
    collapsedBlocks.delete(key);
  }
  applyProgrammingBlockCollapsed(findProgrammingBlockElement(key), nextCollapsed);
}

function setProgrammingBlocksCollapsed(group, collapsed) {
  if (!requireAdmin()) return;
  const key = ["cross", "hyrox"].includes(group) ? group : "cross";
  const nextCollapsed = Boolean(collapsed);
  const collapsedBlocks = getCollapsedProgrammingBlocks();
  document.querySelectorAll(`[data-programming-block-group="${key}"]`).forEach((block) => {
    const blockKey = block.dataset.programmingBlockKey;
    if (!blockKey) return;
    if (nextCollapsed) collapsedBlocks.add(blockKey);
    else collapsedBlocks.delete(blockKey);
    applyProgrammingBlockCollapsed(block, nextCollapsed);
  });
}

function renderProgrammingBlockToggle(blockKey, label, collapsed) {
  return `
    <button class="programming-block-toggle" data-action="toggle-programming-block" data-block-key="${escapeAttr(blockKey)}" type="button" aria-expanded="${collapsed ? "false" : "true"}" aria-label="${collapsed ? "Abrir" : "Minimizar"} ${escapeAttr(label)}">
      <span aria-hidden="true"></span>
    </button>
  `;
}

function renderProgrammingBlockControls(group) {
  return `
    <div class="programming-block-bulk-controls" aria-label="Controlos dos blocos">
      <button class="btn secondary programming-block-bulk-button" data-action="set-programming-blocks" data-block-group="${escapeAttr(group)}" data-collapsed="false" type="button">Expandir tudo</button>
      <button class="btn secondary programming-block-bulk-button" data-action="set-programming-blocks" data-block-group="${escapeAttr(group)}" data-collapsed="true" type="button">Minimizar tudo</button>
    </div>
  `;
}

function renderAdminCrossProgramming(workout) {
  const warmupCollapsed = isProgrammingBlockCollapsed("cross-warmup");
  const strengthCollapsed = isProgrammingBlockCollapsed("cross-strength");
  const wodCollapsed = isProgrammingBlockCollapsed("cross-wod");
  return `
    <section class="result-section programming-collapsible cross-programming-panel cross-programming-layout-v2" data-programming-section="cross">
      <div class="programming-collapsible-body cross-programming-layout-body">
        <div class="admin-cross-programming-fields admin-cross-programming-stack">
          <section class="admin-program-section admin-program-meta-section">
            <div class="admin-program-section-heading">
              <div>
                <span class="panel-kicker">Dados gerais</span>
                <h3>Configuração do treino</h3>
              </div>
            </div>
            <div class="form-grid admin-program-meta-grid">
              <label class="field admin-title-field">
                <span>Título</span>
                <input id="workoutTitle" value="${escapeAttr(workout.title)}" />
              </label>
              <label class="field">
                <span>Visível às</span>
                <input id="workoutUnlock" type="time" value="${escapeAttr(workout.unlockTime)}" />
              </label>
            </div>
          </section>

          <section class="admin-program-section admin-program-warmup-section ${warmupCollapsed ? "is-collapsed" : ""}" data-programming-block-key="cross-warmup" data-programming-block-group="cross" data-programming-block-label="Warm-up">
            <div class="admin-program-section-heading">
              <button class="programming-block-heading-button" data-action="toggle-programming-block" data-block-key="cross-warmup" type="button" aria-expanded="${warmupCollapsed ? "false" : "true"}" aria-label="${warmupCollapsed ? "Abrir" : "Minimizar"} Warm-up">
                <span class="panel-kicker">Aquecimento</span>
                <h3>Warm-up</h3>
              </button>
              ${renderProgrammingBlockToggle("cross-warmup", "Warm-up", warmupCollapsed)}
            </div>
            <div class="programming-block-body" ${warmupCollapsed ? "hidden" : ""}>
              <div class="admin-program-two-column-grid admin-warmup-notes-grid">
                <label class="field wide admin-workout-main-field">
                  <span>Warm-up</span>
                  <textarea id="workoutWarmup">${escapeHtml(workout.blocks.warmup)}</textarea>
                </label>
                <label class="field wide admin-workout-extra-field admin-warmup-coach-note-field">
                  <span>Notas coach — Warm-up</span>
                  <textarea id="workoutWarmupNotes" placeholder="Notas privadas para orientar o aquecimento. Não aparecem aos atletas nem na TV.">${escapeHtml(workout.blocks.warmupNotes || "")}</textarea>
                </label>
              </div>
            </div>
          </section>

          <section class="admin-program-section admin-program-strength-section ${strengthCollapsed ? "is-collapsed" : ""}" data-programming-block-key="cross-strength" data-programming-block-group="cross" data-programming-block-label="Strength">
            <div class="admin-program-section-heading">
              <button class="programming-block-heading-button" data-action="toggle-programming-block" data-block-key="cross-strength" type="button" aria-expanded="${strengthCollapsed ? "false" : "true"}" aria-label="${strengthCollapsed ? "Abrir" : "Minimizar"} Strength">
                <span class="panel-kicker">Força</span>
                <h3>Strength</h3>
              </button>
              ${renderProgrammingBlockToggle("cross-strength", "Strength", strengthCollapsed)}
            </div>
            <div class="programming-block-body" ${strengthCollapsed ? "hidden" : ""}>
              <div class="admin-strength-config-grid">
                <label class="field">
                  <span>Tipo de resultado</span>
                  <select id="workoutStrengthScoreType">
                    ${getStrengthScoreTypeOptions(workout)
                      .map(
                        ([key, label]) =>
                          `<option value="${key}" ${getEffectiveStrengthScoreType(workout) === key ? "selected" : ""}>${label}</option>`
                      )
                      .join("")}
                  </select>
                </label>
                ${renderStrengthMovementField("workoutMovement", workout.movement, { className: "strength-movement-field" })}
                ${renderComplexBuilderTrigger(workout)}
              </div>
              <div class="admin-strength-text-grid">
                <label class="field wide admin-workout-main-field">
                  <span>Sets e Reps</span>
                  <textarea id="workoutStrength" placeholder="Ex: 1 reps Squat Clean @65%">${escapeHtml(getEditableStrengthText(workout))}</textarea>
                </label>
                <label class="field wide admin-workout-extra-field">
                  <span>Strength Descrição</span>
                  <textarea id="workoutStrengthPublicNotes" placeholder="Descrição pública/extra que aparece ao atleta por baixo da força, sem título.">${escapeHtml(workout.blocks.strengthPublicNotes || "")}</textarea>
                </label>
                <label class="field wide admin-coach-note-wide-field admin-strength-coach-note-field">
                  <span>Notas coach — Strength</span>
                  <textarea id="workoutStrengthNotes" placeholder="Notas privadas para orientar a força/skill. Não aparecem aos atletas nem na TV.">${escapeHtml(workout.blocks.strengthNotes || "")}</textarea>
                </label>
              </div>
            </div>
          </section>

          <section class="admin-program-section admin-program-wod-section ${wodCollapsed ? "is-collapsed" : ""}" data-programming-block-key="cross-wod" data-programming-block-group="cross" data-programming-block-label="WOD">
            <div class="admin-program-section-heading">
              <button class="programming-block-heading-button" data-action="toggle-programming-block" data-block-key="cross-wod" type="button" aria-expanded="${wodCollapsed ? "false" : "true"}" aria-label="${wodCollapsed ? "Abrir" : "Minimizar"} WOD">
                <span class="panel-kicker">Condicionamento</span>
                <h3>WOD</h3>
              </button>
              <div class="programming-block-heading-actions">
                <span class="chip green">score + notas</span>
                ${renderProgrammingBlockToggle("cross-wod", "WOD", wodCollapsed)}
              </div>
            </div>
            <div class="programming-block-body" ${wodCollapsed ? "hidden" : ""}>
              ${renderWodBenchmarkProgramming(workout)}
              <div class="admin-program-two-column-grid admin-wod-settings-grid">
                <label class="field">
                  <span>Tipo WOD</span>
                  <select id="workoutScoreType">
                    ${Object.entries(scoreTypes)
                      .filter(([key]) => !["complex", "quality"].includes(key))
                      .map(
                        ([key, label]) =>
                          `<option value="${key}" ${workout.scoreType === key ? "selected" : ""}>${label}</option>`
                      )
                      .join("")}
                  </select>
                </label>
                <label class="field">
                  <span>Formato WOD</span>
                  <select id="workoutTeamMode">
                    ${renderWorkoutTeamModeOptions(workout.teamMode)}
                  </select>
                </label>
              </div>
              <div class="admin-program-two-column-grid admin-wod-notes-grid">
                <label class="field wide admin-workout-main-field">
                  <span>WOD</span>
                  <textarea id="workoutMetcon">${escapeHtml(workout.blocks.metcon)}</textarea>
                </label>
                <label class="field wide admin-workout-extra-field">
                  <span>Notas coach — WOD</span>
                  <textarea id="workoutNotes" placeholder="Notas privadas para orientar o WOD. Não aparecem aos atletas nem na TV.">${escapeHtml(workout.blocks.notes)}</textarea>
                </label>
              </div>
            </div>
          </section>
        </div>
        <div class="action-row programming-save-actions">
          <button class="btn secondary danger" data-action="reset-demo" type="button">Repor demo</button>
          <button class="btn" data-action="save-workout" type="button">Guardar treino Cross</button>
        </div>
      </div>
    </section>
  `;
}

function renderHyroxProgramming(workout) {
  const hyroxWorkout = getHyroxWorkoutForDate(workout.date);
  const blocks = normalizeHyroxBlocks(hyroxWorkout.blocks);
  const collapsed = isProgrammingSectionCollapsed("hyrox");
  return `
    <div class="result-section programming-collapsible hyrox-programming-panel ${collapsed ? "is-collapsed" : ""}" data-programming-section="hyrox">
      ${renderProgrammingCollapsibleHeader("hyrox", "Programação HYROX", "Cada bloco tem Coach Notes privadas. Só o conteúdo público aparece na TV.", "TV por horário")}
      <div class="programming-collapsible-body" ${collapsed ? "hidden" : ""}>
        <label class="field wide">
          <span>Título HYROX</span>
          <input id="hyroxTitle" value="${escapeAttr(hyroxWorkout.title)}" placeholder="Ex: 3 Power #A" />
        </label>
        ${renderProgrammingBlockControls("hyrox")}
        <div class="hyrox-block-editor-list">
          ${blocks.map((block, index) => renderHyroxBlockEditor(block, index, blocks.length)).join("")}
        </div>
        <div class="action-row hyrox-programming-actions">
          <button class="btn secondary" data-action="add-hyrox-block" type="button">Adicionar bloco</button>
          <button class="btn" data-action="save-hyrox-workout" type="button">Guardar HYROX</button>
        </div>
      </div>
    </div>
  `;
}

function renderHyroxBlockEditor(block, index, total) {
  const safeId = domSafeId(block.id || `hyrox-${index}`);
  const typeLabel = getHyroxBlockTypeLabel(block.type);
  const titleValue = block.title || getHyroxDefaultBlockTitle(block.type, index);
  const coachNotes = block.coachNotes || "";
  const blockKey = `hyrox-${block.id || safeId}`;
  const blockLabel = titleValue || typeLabel;
  const collapsed = isProgrammingBlockCollapsed(blockKey);
  return `
    <article class="hyrox-block-editor ${collapsed ? "is-collapsed" : ""}" data-hyrox-block-id="${escapeAttr(block.id)}" data-programming-block-key="${escapeAttr(blockKey)}" data-programming-block-group="hyrox" data-programming-block-label="${escapeAttr(blockLabel)}">
      <div class="hyrox-block-editor-head">
        <button class="programming-block-heading-button" data-action="toggle-programming-block" data-block-key="${escapeAttr(blockKey)}" type="button" aria-expanded="${collapsed ? "false" : "true"}" aria-label="${collapsed ? "Abrir" : "Minimizar"} ${escapeAttr(blockLabel)}">
          <span class="panel-kicker">Público TV</span>
          <h4>${escapeHtml(titleValue || typeLabel)}</h4>
        </button>
        <div class="programming-block-heading-actions">
          ${total > 1 ? `<button class="btn secondary" data-action="remove-hyrox-block" data-block-id="${escapeAttr(block.id)}" type="button">Remover</button>` : ""}
          ${renderProgrammingBlockToggle(blockKey, blockLabel, collapsed)}
        </div>
      </div>
      <div class="programming-block-body" ${collapsed ? "hidden" : ""}>
        <div class="form-grid hyrox-block-grid">
          <label class="field">
            <span>Tipo</span>
            <select id="hyroxBlockType-${safeId}">
              ${renderHyroxBlockTypeOptions(block.type)}
            </select>
          </label>
          <label class="field">
            <span>Título público</span>
            <input id="hyroxBlockTitle-${safeId}" value="${escapeAttr(titleValue)}" placeholder="Ex: Part 1" />
          </label>
          <label class="field">
            <span>Duração / esquema público</span>
            <input id="hyroxBlockDuration-${safeId}" value="${escapeAttr(block.duration)}" placeholder="Ex: 11:00 Work / 02:00 Rest — 2 Rounds" />
          </label>
          <label class="field wide">
            <span>Conteúdo público</span>
            <textarea id="hyroxBlockContent-${safeId}" placeholder="Exercícios, zonas e estrutura">${escapeHtml(block.content)}</textarea>
          </label>
          <label class="field wide hyrox-coach-notes-field">
            <span>Coach Notes deste bloco</span>
            <textarea id="hyroxBlockCoachNotes-${safeId}" placeholder="Notas privadas para o coach. Não aparecem na TV nem aos atletas.">${escapeHtml(coachNotes)}</textarea>
          </label>
        </div>
      </div>
    </article>
  `;
}

function renderClassTypeOptions(selectedType = "cross") {
  const selected = normalizeClassType(selectedType);
  return Object.entries(classTypes)
    .map(([key, label]) => `<option value="${key}" ${selected === key ? "selected" : ""}>${escapeHtml(label)}</option>`)
    .join("");
}

function renderHyroxBlockTypeOptions(selectedType = "part") {
  const selected = normalizeHyroxBlockType(selectedType);
  return Object.entries(hyroxBlockTypes)
    .map(([key, label]) => `<option value="${key}" ${selected === key ? "selected" : ""}>${escapeHtml(label)}</option>`)
    .join("");
}

function getClassTypeLabel(type) {
  return classTypes[normalizeClassType(type)] || classTypes.cross;
}

function getHyroxBlockTypeLabel(type) {
  const normalized = normalizeHyroxBlockType(type);
  return hyroxBlockTypes[normalized] || privateHyroxBlockTypes[normalized] || hyroxBlockTypes.part;
}

function getHyroxDefaultBlockTitle(type, index = 0) {
  const normalized = normalizeHyroxBlockType(type);
  if (normalized === "part") return `Part ${index + 1}`;
  return getHyroxBlockTypeLabel(normalized);
}

function normalizeTodayTrainingView(value = "cross") {
  return String(value || "cross").toLowerCase() === "hyrox" ? "hyrox" : "cross";
}

function setTodayTrainingView(view = "cross") {
  if (!requireManage()) return;
  app.state.todayTrainingView = normalizeTodayTrainingView(view);
  saveState();
  render();
}

function normalizeClassType(value) {
  const raw = String(value || "cross").trim().toLowerCase();
  if (["hyrox", "h", "hyrox365"].includes(raw)) return "hyrox";
  return "cross";
}

function normalizeHyroxBlockType(value) {
  const raw = String(value || "part").trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (["coach_notes", "coachnotes", "notes", "nota", "notas", "private", "privado"].includes(raw)) return "coach_notes";
  if (["warmup", "warm_up", "aquecimento"].includes(raw)) return "warmup";
  if (["finisher", "final"].includes(raw)) return "finisher";
  if (["cooldown", "cool_down", "retorno", "alongamentos"].includes(raw)) return "cooldown";
  return "part";
}

function isPrivateHyroxBlockType(type) {
  return Object.prototype.hasOwnProperty.call(privateHyroxBlockTypes, normalizeHyroxBlockType(type));
}


function createDefaultHyroxWorkout(date) {
  return {
    id: `hyrox-${date}`,
    date,
    title: "HYROX Session",
    blocks: [
      createHyroxBlock("warmup", "Warmup", "", "", "", `hb-${date}-warmup`),
      createHyroxBlock("part", "Part 1", "", "", "", `hb-${date}-part-1`),
      createHyroxBlock("part", "Part 2", "", "", "", `hb-${date}-part-2`),
    ],
  };
}

function createHyroxBlock(type = "part", title = "Part", duration = "", content = "", coachNotes = "", id = "") {
  return {
    id: String(id || uniqueId("hb")),
    type: normalizeHyroxBlockType(type),
    title: String(title || getHyroxBlockTypeLabel(type)).trim(),
    duration: String(duration || "").trim(),
    content: String(content || "").trim(),
    coachNotes: String(coachNotes || "").replace(/\r\n/g, "\n").trim(),
  };
}

function normalizeHyroxBlock(block = {}, index = 0) {
  const type = normalizeHyroxBlockType(block.type);
  const fallbackTitle = getHyroxDefaultBlockTitle(type, index);
  return {
    id: String(block.id || uniqueId("hb")),
    type,
    title: String(block.title || fallbackTitle).trim(),
    duration: String(block.duration || block.scheme || "").trim(),
    content: String(block.content || block.body || block.text || "").replace(/\r\n/g, "\n").trim(),
    coachNotes: String(block.coachNotes || block.coach_notes || block.notes || "").replace(/\r\n/g, "\n").trim(),
  };
}

function getHyroxLegacyCoachNotesContent(block = {}) {
  return String(block.content || block.body || block.text || block.notes || block.coachNotes || "").replace(/\r\n/g, "\n").trim();
}

function joinHyroxCoachNotes(current = "", next = "") {
  const left = String(current || "").trim();
  const right = String(next || "").trim();
  if (!left) return right;
  if (!right) return left;
  return `${left}\n\n${right}`;
}

function normalizeHyroxBlocks(blocks = []) {
  const source = Array.isArray(blocks) ? blocks : [];
  const normalized = [];
  source.forEach((block) => {
    const type = normalizeHyroxBlockType(block?.type);
    if (type === "coach_notes") {
      const note = getHyroxLegacyCoachNotesContent(block);
      if (note && normalized.length) {
        normalized[normalized.length - 1].coachNotes = joinHyroxCoachNotes(normalized[normalized.length - 1].coachNotes, note);
      }
      return;
    }
    normalized.push(normalizeHyroxBlock(block, normalized.length));
  });
  return normalized.length ? normalized : createDefaultHyroxWorkout(app.state?.selectedDate || isoDate(new Date())).blocks;
}

function hasPublicHyroxWorkoutContent(workout) {
  return normalizeHyroxBlocks(workout?.blocks || []).some(
    (block) => !isPrivateHyroxBlockType(block.type) && String(block.content || block.duration || "").trim()
  );
}

function normalizeHyroxWorkouts(records = [], workouts = []) {
  const byDate = new Map();
  (Array.isArray(records) ? records : []).forEach((record) => {
    const date = String(record?.date || "").trim();
    if (!isValidIsoDate(date)) return;
    const normalized = {
      id: String(record.id || `hyrox-${date}`),
      date,
      title: String(record.title || "HYROX Session").trim() || "HYROX Session",
      blocks: normalizeHyroxBlocks(record.blocks),
      createdAt: String(record.createdAt || ""),
      updatedAt: String(record.updatedAt || ""),
    };
    if (hasPublicHyroxWorkoutContent(normalized) || normalized.blocks.some((block) => String(block.coachNotes || "").trim())) {
      byDate.set(date, normalized);
    }
  });
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function getHyroxWorkoutForDate(date) {
  const targetDate = String(date || app.state?.selectedDate || isoDate(new Date())).trim();
  const existing = (app.state.hyroxWorkouts || []).find((item) => item.date === targetDate);
  const hyroxWorkout = existing || createDefaultHyroxWorkout(targetDate);
  hyroxWorkout.blocks = normalizeHyroxBlocks(hyroxWorkout.blocks);
  return hyroxWorkout;
}

function readHyroxWorkoutFromForm() {
  const date = app.state.selectedDate || getTodayWorkout().date;
  const current = getHyroxWorkoutForDate(date);
  const blocks = normalizeHyroxBlocks(current.blocks)
    .map((block, index) => {
      const safeId = domSafeId(block.id || `hyrox-${index}`);
      const nextType = valueOf(`hyroxBlockType-${safeId}`) || block.type;
      return normalizeHyroxBlock({
        id: block.id,
        type: nextType,
        title: valueOf(`hyroxBlockTitle-${safeId}`) || getHyroxDefaultBlockTitle(nextType, index),
        duration: valueOf(`hyroxBlockDuration-${safeId}`),
        content: valueOf(`hyroxBlockContent-${safeId}`),
        coachNotes: valueOf(`hyroxBlockCoachNotes-${safeId}`),
      }, index);
    })
    .filter((block) => block.title || block.duration || block.content || block.coachNotes);
  return {
    ...current,
    title: valueOf("hyroxTitle") || current.title || "HYROX Session",
    blocks: blocks.length ? blocks : createDefaultHyroxWorkout(date).blocks,
  };
}

function replaceHyroxWorkout(record) {
  const now = new Date().toISOString();
  const normalized = {
    ...record,
    id: String(record?.id || `hyrox-${record?.date || app.state.selectedDate}`),
    date: String(record?.date || app.state.selectedDate || isoDate(new Date())),
    createdAt: record?.createdAt || now,
    updatedAt: now,
    blocks: normalizeHyroxBlocks(record?.blocks || []),
  };
  const keepRecord = hasPublicHyroxWorkoutContent(normalized) || normalized.blocks.some((block) => String(block.coachNotes || "").trim());
  app.state.hyroxWorkouts = [
    ...(app.state.hyroxWorkouts || []).filter((item) => item.date !== normalized.date),
    ...(keepRecord ? [normalized] : []),
  ].sort((a, b) => a.date.localeCompare(b.date));
}

function saveHyroxWorkout() {
  if (!requireAdmin()) return;
  replaceHyroxWorkout(readHyroxWorkoutFromForm());
  if (!commitState("Treino HYROX guardado.")) return;
  render();
}

function addHyroxBlock() {
  if (!requireAdmin()) return;
  const current = readHyroxWorkoutFromForm();
  current.blocks.push(createHyroxBlock("part", `Part ${current.blocks.filter((block) => block.type === "part").length + 1}`, "", ""));
  replaceHyroxWorkout(current);
  saveState();
  render();
}

function removeHyroxBlock(blockId) {
  if (!requireAdmin()) return;
  const current = readHyroxWorkoutFromForm();
  current.blocks = normalizeHyroxBlocks(current.blocks).filter((block) => block.id !== blockId);
  if (!current.blocks.length) current.blocks = createDefaultHyroxWorkout(current.date).blocks;
  replaceHyroxWorkout(current);
  saveState();
  render();
}



function normalizeWodKind(value = "normal") {
  return String(value || "normal").trim().toLowerCase() === "benchmark" ? "benchmark" : "normal";
}

function benchmarkNameKey(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function benchmarkSlug(value) {
  return benchmarkNameKey(value).replace(/\s+/g, "-") || uniqueId("benchmark");
}

function normalizeBenchmarkCatalog(rawBenchmarks = [], workouts = []) {
  const byKey = new Map();
  const usedIds = new Set();

  const addBenchmark = (candidate = {}, inferred = false) => {
    const name = String(candidate.name || candidate.benchmarkName || "").trim();
    const key = benchmarkNameKey(name);
    if (!key) return;
    const existing = byKey.get(key);
    let id = String(candidate.id || candidate.benchmarkId || existing?.id || benchmarkSlug(name)).trim();
    if (!existing && usedIds.has(id)) {
      let suffix = 2;
      while (usedIds.has(`${id}-${suffix}`)) suffix += 1;
      id = `${id}-${suffix}`;
    }
    const normalized = {
      id,
      name,
      category: String(candidate.category || existing?.category || "HPBOX").trim() || "HPBOX",
      scoreType: scoreTypes[candidate.scoreType] && !["complex", "quality"].includes(candidate.scoreType)
        ? candidate.scoreType
        : existing?.scoreType || "time",
      teamMode: normalizeWorkoutTeamMode(candidate.teamMode || existing?.teamMode || "individual"),
      description: String(candidate.description || candidate.metcon || existing?.description || "").trim(),
      active: candidate.active !== undefined ? candidate.active !== false : existing?.active !== false,
      custom: candidate.custom !== undefined ? Boolean(candidate.custom) : existing ? Boolean(existing.custom) : inferred,
      createdAt: String(candidate.createdAt || existing?.createdAt || ""),
      updatedAt: String(candidate.updatedAt || existing?.updatedAt || ""),
    };
    byKey.set(key, existing ? { ...existing, ...normalized, id: existing.id || normalized.id } : normalized);
    usedIds.add(existing?.id || normalized.id);
  };

  DEFAULT_WOD_BENCHMARKS.forEach((benchmark) => addBenchmark(benchmark, false));
  (rawBenchmarks || []).forEach((benchmark) => addBenchmark(benchmark, Boolean(benchmark?.custom)));
  (workouts || []).forEach((workout) => {
    if (!isBenchmarkWorkout(workout)) return;
    addBenchmark({
      id: workout.benchmarkId,
      name: workout.benchmarkName || workout.title,
      category: "HPBOX",
      scoreType: workout.scoreType,
      teamMode: workout.teamMode,
      description: workout.blocks?.metcon,
      custom: true,
    }, true);
  });

  return [...byKey.values()].sort((a, b) => {
    const categoryCompare = String(a.category).localeCompare(String(b.category), "pt");
    return categoryCompare || String(a.name).localeCompare(String(b.name), "pt");
  });
}

function findBenchmarkInCatalog(value, benchmarks = app.state?.benchmarks || []) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const key = benchmarkNameKey(raw);
  return (benchmarks || []).find((benchmark) => benchmark.id === raw || benchmarkNameKey(benchmark.name) === key) || null;
}

function ensureBenchmarkCatalogEntry(candidate = {}) {
  if (!app.state) return null;
  const name = String(candidate.name || candidate.benchmarkName || "").trim();
  if (!name) return null;
  app.state.benchmarks = normalizeBenchmarkCatalog(app.state.benchmarks || [], app.state.workouts || []);
  const existing = findBenchmarkInCatalog(candidate.id || name, app.state.benchmarks);
  if (existing) return existing;
  const now = new Date().toISOString();
  const benchmark = {
    id: benchmarkSlug(name),
    name,
    category: String(candidate.category || "HPBOX"),
    scoreType: scoreTypes[candidate.scoreType] && !["complex", "quality"].includes(candidate.scoreType) ? candidate.scoreType : "time",
    teamMode: normalizeWorkoutTeamMode(candidate.teamMode || "individual"),
    description: String(candidate.description || "").trim(),
    active: true,
    custom: true,
    createdAt: now,
    updatedAt: now,
  };
  app.state.benchmarks = normalizeBenchmarkCatalog([...(app.state.benchmarks || []), benchmark], app.state.workouts || []);
  return findBenchmarkInCatalog(benchmark.id, app.state.benchmarks);
}

function attachBenchmarkIds(workouts = [], benchmarks = []) {
  (workouts || []).forEach((workout) => {
    if (!isBenchmarkWorkout(workout)) {
      workout.wodKind = "normal";
      workout.benchmarkId = "";
      workout.benchmarkName = "";
      return;
    }
    const benchmark = findBenchmarkInCatalog(workout.benchmarkId || workout.benchmarkName, benchmarks);
    workout.wodKind = "benchmark";
    workout.benchmarkId = benchmark?.id || workout.benchmarkId || benchmarkSlug(workout.benchmarkName || workout.title || workout.date);
    workout.benchmarkName = benchmark?.name || workout.benchmarkName || workout.title || "Benchmark";
  });
}

function attachBenchmarkResultIds(results = [], workouts = []) {
  const byId = new Map((workouts || []).map((workout) => [String(workout.id || ""), workout]));
  const byDate = new Map((workouts || []).map((workout) => [String(workout.date || ""), workout]));
  (results || []).forEach((result) => {
    if (result.benchmarkId) return;
    const workout = byId.get(String(result.workoutId || "")) || byDate.get(String(result.workoutDate || ""));
    if (!workout || !isBenchmarkWorkout(workout)) return;
    result.benchmarkId = workout.benchmarkId || "";
    result.benchmarkName = workout.benchmarkName || "";
  });
}

function isBenchmarkWorkout(workout) {
  return normalizeWodKind(workout?.wodKind || (workout?.isBenchmark || workout?.benchmarkId ? "benchmark" : "normal")) === "benchmark";
}

function renderBenchmarkOptions(workout) {
  const catalog = normalizeBenchmarkCatalog(app.state?.benchmarks || [], app.state?.workouts || []);
  const selectedId = String(workout?.benchmarkId || "");
  return [
    `<option value="">Escolher benchmark</option>`,
    ...catalog
      .filter((benchmark) => benchmark.active !== false)
      .map((benchmark) => `<option value="${escapeAttr(benchmark.id)}" ${selectedId === benchmark.id ? "selected" : ""}>${escapeHtml(benchmark.category)} · ${escapeHtml(benchmark.name)}</option>`),
  ].join("");
}

function renderWodBenchmarkProgramming(workout) {
  const isBenchmark = isBenchmarkWorkout(workout);
  return `
    <div class="admin-wod-benchmark-config">
      <label class="field">
        <span>Categoria WOD</span>
        <select id="workoutWodKind">
          <option value="normal" ${isBenchmark ? "" : "selected"}>Normal</option>
          <option value="benchmark" ${isBenchmark ? "selected" : ""}>Benchmark</option>
        </select>
      </label>
      <div id="workoutBenchmarkFields" class="benchmark-programming-fields ${isBenchmark ? "" : "hidden"}">
        <label class="field">
          <span>Benchmark</span>
          <select id="workoutBenchmarkSelect">
            ${renderBenchmarkOptions(workout)}
          </select>
        </label>
        <div class="field benchmark-name-field">
          <span>Nome do benchmark</span>
          <div class="benchmark-name-picker">
            <input id="workoutBenchmarkName" value="${escapeAttr(workout?.benchmarkName || "")}" placeholder="Escolher ou escrever novo benchmark" autocomplete="off" />
            <button class="btn secondary" data-action="add-wod-benchmark" type="button">Guardar novo</button>
          </div>
          <small class="field-help">Ao escolher um benchmark, o WOD e o tipo de score são preenchidos. Continuam editáveis.</small>
        </div>
      </div>
    </div>
  `;
}

function toggleBenchmarkProgrammingFields(value) {
  const fields = document.getElementById("workoutBenchmarkFields");
  if (!fields) return;
  fields.classList.toggle("hidden", normalizeWodKind(value) !== "benchmark");
}

function applyBenchmarkTemplateToForm(benchmarkId) {
  const benchmark = findBenchmarkInCatalog(benchmarkId, normalizeBenchmarkCatalog(app.state?.benchmarks || [], app.state?.workouts || []));
  if (!benchmark) return;
  const nameInput = document.getElementById("workoutBenchmarkName");
  const scoreSelect = document.getElementById("workoutScoreType");
  const teamSelect = document.getElementById("workoutTeamMode");
  const metcon = document.getElementById("workoutMetcon");
  if (nameInput) nameInput.value = benchmark.name;
  if (scoreSelect) scoreSelect.value = benchmark.scoreType;
  if (teamSelect) teamSelect.value = benchmark.teamMode;
  if (metcon) metcon.value = benchmark.description;
}

function syncBenchmarkDraftFromAdminFields(workout) {
  if (!workout) return;
  const kind = normalizeWodKind(valueOf("workoutWodKind") || workout.wodKind || (workout.benchmarkId ? "benchmark" : "normal"));
  workout.wodKind = kind;
  if (kind !== "benchmark") {
    workout.benchmarkId = "";
    workout.benchmarkName = "";
    return;
  }
  const selectedId = valueOf("workoutBenchmarkSelect") || workout.benchmarkId || "";
  const typedName = valueOf("workoutBenchmarkName") || workout.benchmarkName || "";
  const benchmark = findBenchmarkInCatalog(selectedId || typedName, normalizeBenchmarkCatalog(app.state?.benchmarks || [], app.state?.workouts || []));
  workout.benchmarkId = benchmark?.id || selectedId || benchmarkSlug(typedName || workout.title || workout.date);
  workout.benchmarkName = benchmark?.name || typedName || workout.title || "Benchmark";
}

function addWodBenchmark() {
  if (!requireAdmin()) return;
  const workout = getWorkout(app.state.selectedDate);
  if (!workout) return;
  const name = valueOf("workoutBenchmarkName");
  const description = valueOf("workoutMetcon");
  const scoreType = valueOf("workoutScoreType") || "time";
  const teamMode = normalizeWorkoutTeamMode(valueOf("workoutTeamMode") || "individual");
  if (!name) {
    toast("Escreve o nome do benchmark primeiro.");
    return;
  }
  if (!description) {
    toast("Escreve o WOD antes de guardar o benchmark.");
    return;
  }
  const existing = findBenchmarkInCatalog(name, normalizeBenchmarkCatalog(app.state.benchmarks || [], app.state.workouts || []));
  syncWorkoutDraftFromAdminFields(workout);
  const benchmark = existing || ensureBenchmarkCatalogEntry({ name, description, scoreType, teamMode, category: "HPBOX" });
  workout.wodKind = "benchmark";
  workout.benchmarkId = benchmark?.id || "";
  workout.benchmarkName = benchmark?.name || name;
  workout.updatedAt = new Date().toISOString();
  saveState();
  clearAdminProgrammingDraftDirty();
  toast(existing ? "Benchmark já estava na biblioteca." : "Benchmark adicionado à biblioteca.");
  render();
}

function normalizeBenchmarkLevel(value) {
  const raw = String(value || "RX").trim().toLowerCase();
  if (raw.startsWith("adapt")) return "Adaptado";
  if (["scaled", "scale", "sc"].includes(raw)) return "Scaled";
  return "RX";
}

function benchmarkLevelLabel(value) {
  const level = normalizeBenchmarkLevel(value);
  return level === "Scaled" ? "Scale" : level;
}

function getResultBenchmarkId(result) {
  if (result?.benchmarkId) return String(result.benchmarkId);
  const workout = (app.state?.workouts || []).find((item) =>
    String(item.id || "") === String(result?.workoutId || "") || String(item.date || "") === String(result?.workoutDate || "")
  );
  return isBenchmarkWorkout(workout) ? String(workout.benchmarkId || "") : "";
}

function getBenchmarkResultTimestamp(result) {
  const raw = result?.updatedAt || result?.createdAt || `${result?.workoutDate || ""}T12:00:00`;
  const parsed = new Date(raw || 0).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

function getBenchmarkResultDate(result) {
  const workout = (app.state?.workouts || []).find((item) =>
    String(item.id || "") === String(result?.workoutId || "") || String(item.date || "") === String(result?.workoutDate || "")
  );
  const date = String(result?.workoutDate || workout?.date || result?.createdAt || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? formatDateShort(date) : "";
}

function benchmarkScoreParts(value, scoreType) {
  const raw = String(value || "").trim();
  if (!raw || isDnfScore(raw)) return null;
  if (scoreType === "time") {
    const parts = raw.split(":").map(Number);
    if (parts.some((part) => !Number.isFinite(part))) return null;
    if (parts.length === 2) return { primary: parts[0] * 60 + parts[1], secondary: 0, direction: "lower" };
    if (parts.length === 3) return { primary: parts[0] * 3600 + parts[1] * 60 + parts[2], secondary: 0, direction: "lower" };
    return null;
  }
  if (scoreType === "rounds") {
    const match = raw.match(/^(\d+)\s*\+\s*(\d+)$/);
    if (!match) return null;
    return { primary: Number(match[1]), secondary: Number(match[2]), direction: "higher" };
  }
  const number = Number(raw.replace(/[^0-9,.-]/g, "").replace(",", "."));
  if (!Number.isFinite(number)) return null;
  return { primary: number, secondary: 0, direction: "higher" };
}

function compareBenchmarkResults(first, second, scoreType) {
  const a = benchmarkScoreParts(getMetconScore(first), scoreType);
  const b = benchmarkScoreParts(getMetconScore(second), scoreType);
  if (!a && !b) return getBenchmarkResultTimestamp(second) - getBenchmarkResultTimestamp(first);
  if (!a) return 1;
  if (!b) return -1;
  if (a.primary !== b.primary) return a.direction === "lower" ? a.primary - b.primary : b.primary - a.primary;
  if (a.secondary !== b.secondary) return b.secondary - a.secondary;
  return getBenchmarkResultTimestamp(second) - getBenchmarkResultTimestamp(first);
}

function getBenchmarkHistory(workout, user) {
  if (!isBenchmarkWorkout(workout) || !user || !workout.benchmarkId) return null;
  const results = (app.state?.results || []).filter((result) =>
    hasMetconResult(result) &&
    getResultBenchmarkId(result) === workout.benchmarkId &&
    (String(result.userId || "") === String(user.id) || getResultTeamUserIds(result).includes(user.id))
  );
  if (!results.length) return null;
  const level = ["RX", "Scaled", "Adaptado"].find((candidate) =>
    results.some((result) => normalizeBenchmarkLevel(result.metconLevel || result.level) === candidate)
  );
  if (!level) return null;
  const sameLevel = results.filter((result) => normalizeBenchmarkLevel(result.metconLevel || result.level) === level);
  const latest = [...sameLevel].sort((a, b) => getBenchmarkResultTimestamp(b) - getBenchmarkResultTimestamp(a))[0];
  const best = [...sameLevel].sort((a, b) => compareBenchmarkResults(a, b, workout.scoreType))[0];
  return { level, latest, best };
}

function renderBenchmarkHistoryEntry(title, result, level) {
  if (!result) return "";
  const score = getMetconScore(result);
  const date = getBenchmarkResultDate(result);
  const comment = String(result.metconNotes || result.notes || "").trim();
  return `
    <div class="benchmark-history-entry">
      <span>${escapeHtml(title)}</span>
      ${date ? `<em>${escapeHtml(date)}</em>` : ""}
      <strong>${escapeHtml(benchmarkLevelLabel(level))} — ${escapeHtml(score)}</strong>
      ${comment ? `<p>Comentário: ${escapeHtml(comment)}</p>` : ""}
    </div>
  `;
}

function renderBenchmarkHistoryCard(workout, user) {
  const history = getBenchmarkHistory(workout, user);
  if (!history) return "";
  const sameResult = history.latest?.id && history.latest.id === history.best?.id;
  return `
    <section class="benchmark-history-card">
      <div class="benchmark-history-head">
        <span>Benchmark</span>
        <strong>${escapeHtml(workout.benchmarkName || "Benchmark")}</strong>
      </div>
      <div class="benchmark-history-grid ${sameResult ? "single" : ""}">
        ${renderBenchmarkHistoryEntry(sameResult ? `Último resultado · Melhor ${benchmarkLevelLabel(history.level)}` : "Último resultado", history.latest, history.level)}
        ${sameResult ? "" : renderBenchmarkHistoryEntry(`Melhor ${benchmarkLevelLabel(history.level)}`, history.best, history.level)}
      </div>
    </section>
  `;
}

function renderStrengthMovementField(id, value, { label = "Movimento", className = "", disabled = false } = {}) {
  const daily = id === "workoutMovement";
  const weekly = id.startsWith("weeklyStrength");
  return `
    <div class="field ${className}">
      <label for="catalog-${id}"><span>${label}</span></label>
      <select id="catalog-${id}" data-movement-field="${id}" aria-controls="${id}" ${disabled ? "disabled" : ""}>
        <option value="">Escolher movimento</option>
        ${weekly ? "" : '<option value="" data-new-movement>Novo movimento…</option>'}
      </select>
      <div class="hidden${daily ? " strength-movement-picker" : ""}">
        <input id="${id}" value="${escapeAttr(value || "")}" aria-label="Nome do novo movimento" placeholder="Nome do novo movimento" autocomplete="off" ${disabled ? "disabled" : ""} />
        ${daily ? '<button class="btn secondary" data-action="add-strength-movement" type="button">Guardar novo</button>' : ""}
      </div>
    </div>
  `;
}

function populateStrengthMovementPickers(root) {
  const pickers = root.querySelectorAll("select[data-movement-field]");
  if (!pickers.length) return;
  const movements = normalizeMovementCatalog(app.state.movements, app.state.workouts, app.state.prs, app.state.results);
  const options = document.createDocumentFragment();
  for (const movement of movements.filter(item => item.active !== false).sort((a, b) => a.name.localeCompare(b.name, "pt"))) {
    options.append(new Option(movement.name, movement.name));
  }
  for (const select of pickers) {
    const field = document.getElementById(select.dataset.movementField);
    select.append(options.cloneNode(true));
    const current = findMovementInCatalog(field.value, movements);
    if (current?.active === false) select.add(new Option(current.name, current.name));
    setStrengthMovementFieldValue(field, current?.name || field.value);
  }
}

function setStrengthMovementFieldValue(field, value) {
  field.value = value;
  const select = document.getElementById(`catalog-${field.id}`);
  select.value = value;
  const isNew = select.selectedIndex < 0;
  if (isNew) {
    const newOption = select.querySelector("[data-new-movement]");
    if (newOption) newOption.selected = true;
    else {
      select.add(new Option(value, value));
      select.value = value;
    }
  }
  field.parentElement.classList.toggle("hidden", !isNew);
}

function applyStrengthMovementChoice(select) {
  const field = document.getElementById(select.dataset.movementField);
  const isNew = select.selectedOptions[0].hasAttribute("data-new-movement");
  field.value = select.value;
  field.parentElement.classList.toggle("hidden", !isNew);
  field.dispatchEvent(new Event("input", { bubbles: true }));
  if (isNew) field.focus();
}

function addWeeklyStrengthCatalogMovement() {
  if (!requireAdmin()) return;
  const input = document.getElementById("weeklyStrengthNewMovement");
  const name = input?.value.trim();
  if (!name) {
    toast("Escreve o nome do movimento primeiro.");
    input?.focus();
    return;
  }
  const existing = findMovementInCatalog(name, app.state.movements || []);
  const movement = ensureMovementCatalogEntry(name);
  if (!movement || !saveState()) return;
  const modal = input.closest(".weekly-strength-modal");
  modal?.querySelectorAll("select[data-movement-field]").forEach(select => {
    if (movement.active !== false && !Array.from(select.options).some(option => option.value === movement.name)) {
      select.add(new Option(movement.name, movement.name));
    }
  });
  input.value = "";
  input.focus();
  toast(existing ? "Movimento já estava na biblioteca." : "Movimento adicionado à biblioteca.");
}

function addStrengthMovement() {
  if (!requireAdmin()) return;
  const workout = getWorkout(app.state.selectedDate) || getTodayWorkout();
  if (!workout) return;
  const rawName = valueOf("workoutMovement");
  if (!rawName) {
    toast("Escreve o nome do movimento primeiro.");
    return;
  }
  const existing = findMovementInCatalog(rawName, app.state.movements || []);
  syncWorkoutDraftFromAdminFields(workout);
  const migration = splitLegacyRepPrefixedMovement(rawName);
  const movement = ensureMovementCatalogEntry(rawName);
  if (!movement) return;
  workout.movement = movement.name;
  workout.movementId = movement.id;
  if (migration) workout.strengthRepTarget = Number(workout.strengthRepTarget || migration.reps);
  workout.updatedAt = new Date().toISOString();
  saveState();
  clearAdminProgrammingDraftDirty();
  toast(existing ? "Movimento já estava na biblioteca." : "Movimento adicionado à biblioteca.");
  render();
}

function renderClassManager(classes) {
  const orderedWorkouts = [...app.state.workouts].sort((a, b) => a.date.localeCompare(b.date));
  const defaultDate = app.state.selectedDate || getTodayWorkout().date;
  return `
    <div class="class-manager">
      <div class="result-section">
        <div class="form-grid">
          <label class="field">
            <span>Dia</span>
            <select id="newClassDate">
              ${orderedWorkouts
                .map(
                  (workout) =>
                    `<option value="${workout.date}" ${workout.date === defaultDate ? "selected" : ""}>${escapeHtml(
                      formatDateLong(workout.date)
                    )}</option>`
                )
                .join("")}
            </select>
          </label>
          <label class="field">
            <span>Hora início</span>
            <input id="newClassTime" type="time" value="" required />
          </label>
          <label class="field">
            <span>Duração</span>
            <input id="newClassDuration" type="number" min="15" step="15" value="60" />
          </label>
          <label class="field">
            <span>Tipo de aula</span>
            <select id="newClassType">
              ${renderClassTypeOptions("cross")}
            </select>
          </label>
          <label class="checkbox-field">
            <input id="newClassRepeatFuture" type="checkbox" checked />
            <span>Repetir nas semanas seguintes</span>
          </label>
          <div class="field add-athlete-action">
            <span>&nbsp;</span>
            <button class="btn" data-action="add-class" type="button">Adicionar aula</button>
          </div>
        </div>
      </div>

      <div class="class-grid class-code-list">
        ${
          classes.length
            ? classes.map(renderClassCard).join("")
            : `<div class="empty-state"><h3>Sem aulas neste dia</h3><p>Adiciona uma aula para este dia.</p></div>`
        }
      </div>
    </div>
  `;
}

function renderClassCard(item, options = {}) {
  const status = getClassAccessStatus(item);
  const code = getClassAccessCode(item);
  const statusLabel = item.ended ? "Terminada" : status.label;
  return `
    <div class="class-box class-code-card class-code-card-compact ${item.ended ? "done" : ""}">
      <div class="compact-class-code-row">
        <div class="compact-class-cell class-time-cell">
          <span>Aula</span>
          <strong class="class-mobile-type">${escapeHtml(getClassTypeLabel(item.classType))}</strong>
          <strong class="class-time-value">${escapeHtml(item.time)}-${escapeHtml(item.endTime)}</strong>
        </div>
        <div class="compact-class-cell class-type-cell">
          <span>Tipo</span>
          <strong>${escapeHtml(getClassTypeLabel(item.classType))}</strong>
        </div>
        <div class="compact-class-cell class-pin-cell">
          <span>PIN</span>
          <strong>${escapeHtml(code)}</strong>
        </div>
        <div class="compact-class-cell class-valid-cell">
          <span>Validade</span>
          <strong>${escapeHtml(statusLabel)}</strong>
        </div>
        <div class="compact-class-actions">
          <button class="btn secondary" data-action="toggle-class-time-editor" data-class-id="${escapeAttr(item.id)}" type="button">Alterar horário</button>
          <button class="btn secondary" data-action="toggle-class-type" data-class-id="${escapeAttr(item.id)}" type="button">
            ${normalizeClassType(item.classType) === "hyrox" ? "Marcar Cross" : "Marcar HYROX"}
          </button>
          ${
            item.ended
              ? `<button class="btn secondary" data-action="undo-class" data-class-id="${item.id}" type="button">Reabrir</button>`
              : `<button class="btn" data-action="end-class" data-class-id="${item.id}" type="button">Terminar</button>`
          }
          ${options.canDelete === false ? "" : `<button class="btn secondary" data-action="delete-class" data-class-id="${item.id}" type="button">Remover</button>`}
        </div>
      </div>
      <div class="class-time-editor" data-class-time-editor="${escapeAttr(item.id)}" hidden style="padding:12px 14px; border-top:1px solid rgba(160,160,160,.25)">
        <div class="form-grid">
          <label class="field">
            <span>Nova hora de início</span>
            <input type="time" data-class-time-input="${escapeAttr(item.id)}" value="${escapeAttr(item.time)}" />
          </label>
          <label class="field">
            <span>Duração (min)</span>
            <input type="number" min="1" max="1440" step="1" data-class-duration-input="${escapeAttr(item.id)}" value="${escapeAttr(getClassDuration(item))}" />
          </label>
          <div class="field add-athlete-action">
            <span>&nbsp;</span>
            <button class="btn" data-action="save-class-time" data-class-id="${escapeAttr(item.id)}" type="button">Guardar horário</button>
          </div>
        </div>
        <small class="field-help">Mantém inscrições e presenças. O PIN será atualizado se a hora mudar.</small>
      </div>
    </div>
  `;
}

function renderAttendanceManager(classes) {
  return `
    <div class="attendance-grid">
      ${classes
        .map((classEntry) => {
          return `
            <div class="class-box">
              <div class="section-heading">
                <h3>${escapeHtml(classEntry.time)}-${escapeHtml(classEntry.endTime)}</h3>
                <span class="chip blue">${escapeHtml(getClassTypeLabel(classEntry.classType))}</span>
                <span class="chip ${classEntry.ended ? "green" : "gold"}">${classEntry.ended ? "terminada" : "por fechar"}</span>
              </div>
              <p class="item-sub">${escapeHtml(formatAttendanceSummary(classEntry))}</p>
              ${renderClassRoster(classEntry)}
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderAthleteManager() {
  const allAthletes = getAllAthletes();
  const allStaff = getAllStaffUsers();
  return `
    <div class="athlete-manager">
      <div class="result-section">
        <div class="form-grid">
          <label class="field">
            <span>Tipo</span>
            <select id="newUserRole">
              <option value="athlete">Atleta</option>
              <option value="coach">Coach</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <label class="field">
            <span>Nome</span>
            <input id="newUserName" placeholder="Nome" />
          </label>
          <label class="field">
            <span>Nome de login</span>
            <input id="newUserLoginName" placeholder="Ex: ana.silva" />
          </label>
          <label class="field">
            <span>Password</span>
            <input id="newUserPassword" type="password" placeholder="Password inicial" />
          </label>
          <label class="field">
            <span>Email</span>
            <input id="newUserEmail" type="email" placeholder="email@exemplo.com" />
          </label>
          <label class="field">
            <span>Telefone</span>
            <input id="newUserPhone" type="tel" placeholder="Contacto" />
          </label>
          <label class="field">
            <span>Género</span>
            <select id="newUserGender">
              ${renderGenderOptions("F")}
            </select>
          </label>
          <div class="field add-athlete-action">
            <span>&nbsp;</span>
            <button class="btn" data-action="add-user" type="button">Adicionar pessoa</button>
          </div>
        </div>
      </div>

      <div class="person-sections">
        <section class="person-section">
          <div class="section-heading">
            <h3>Atletas</h3>
            <span class="chip">${getAthletes().length}/${allAthletes.length} ativos</span>
          </div>
          <div class="person-list">
            ${allAthletes.map(renderPersonRow).join("")}
          </div>
        </section>

        <section class="person-section">
          <div class="section-heading">
            <h3>Staff</h3>
            <span class="chip">${getStaffUsers().length}/${allStaff.length} ativos</span>
          </div>
          <div class="person-list">
            ${allStaff.map(renderPersonRow).join("")}
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderPersonRow(user) {
  const expanded = app.state.expandedPersonId === user.id;
  const active = isUserActive(user);
  const details = [roleLabel(user.role), active ? "ativo" : "desativado", user.role === "athlete" ? genderLabel(user.gender) : "", `login ${user.loginName || user.id}`, user.email, user.phone]
    .filter(Boolean)
    .join(" · ");
  const dataSummary = user.role === "athlete" && canManage() ? renderAthleteDataSummary(user) : "";
  const rowContent = `
    <div>
      <strong>${escapeHtml(user.name)}</strong>
      <span>${escapeHtml(details)}</span>
      ${dataSummary}
    </div>
    <span class="tag ${active ? "" : "inactive"}">${canAdmin() ? (expanded ? "A editar" : "Editar") : roleLabel(user.role)}</span>
  `;

  return `
    <article class="person-row-wrap ${expanded ? "open" : ""} ${active ? "" : "inactive"}">
      ${
        canAdmin()
          ? `<button class="person-row" data-action="toggle-person-editor" data-user-id="${user.id}" type="button">${rowContent}</button>`
          : `<div class="person-row">${rowContent}</div>`
      }
      ${expanded ? renderPersonEditor(user) : ""}
    </article>
  `;
}

function renderPersonEditor(user) {
  const safeId = domSafeId(user.id);
  return `
    <div class="person-editor">
      <div class="form-grid">
        <label class="field">
          <span>Acesso</span>
          <select id="personRole-${safeId}">
            <option value="athlete" ${user.role === "athlete" ? "selected" : ""}>Atleta</option>
            <option value="coach" ${user.role === "coach" ? "selected" : ""}>Coach</option>
            <option value="admin" ${user.role === "admin" ? "selected" : ""}>Admin</option>
          </select>
        </label>
        <label class="field">
          <span>Estado</span>
          <select id="personActive-${safeId}">
            <option value="active" ${isUserActive(user) ? "selected" : ""}>Ativo</option>
            <option value="inactive" ${!isUserActive(user) ? "selected" : ""}>Desativado</option>
          </select>
        </label>
        <label class="field">
          <span>Nome</span>
          <input id="personName-${safeId}" value="${escapeAttr(user.name)}" />
        </label>
        <label class="field">
          <span>Nome de login</span>
          <input id="personLogin-${safeId}" value="${escapeAttr(user.loginName || user.id)}" />
        </label>
        <label class="field">
          <span>Nova password</span>
          <input id="personPassword-${safeId}" type="password" placeholder="Deixar vazio para manter" />
        </label>
        <label class="field">
          <span>Email</span>
          <input id="personEmail-${safeId}" type="email" value="${escapeAttr(user.email || "")}" />
        </label>
        <label class="field">
          <span>Telefone</span>
          <input id="personPhone-${safeId}" type="tel" value="${escapeAttr(user.phone || "")}" />
        </label>
        ${
          user.role === "athlete"
            ? `<label class="field">
                <span>Género</span>
                <select id="personGender-${safeId}">
                  ${renderGenderOptions(user.gender)}
                </select>
              </label>`
            : ""
        }
      </div>
      <div class="action-row">
        <button class="btn" data-action="save-person" data-user-id="${user.id}" type="button">Guardar alterações</button>
        <button class="btn secondary danger-action" data-action="delete-person" data-user-id="${user.id}" type="button">Apagar conta</button>
      </div>
    </div>
  `;
}

function renderDateTabs() {
  const selectedWorkout = getWorkout(app.state.selectedDate) || getTodayWorkout();
  const weekStart = startOfWeek(new Date(`${selectedWorkout.date}T12:00:00`));
  const weekStartIso = isoDate(weekStart);
  const immediatePrevWeek = isoDate(addDays(weekStart, -7));
  const immediateNextWeek = isoDate(addDays(weekStart, 7));
  const prevWeek = getAvailableWeekStart(weekStartIso, "previous");
  const nextWeek = getAvailableWeekStart(weekStartIso, "next");
  const weekWorkouts = getWeekWorkouts(weekStartIso);
  const hasPrev = Boolean(prevWeek);
  const hasNext = Boolean(nextWeek);
  const todayIso = isoDate(new Date());
  const hideRestDay = app.state.currentRole === "athlete" || (canManage() && app.state.activeView === "today");
  const canDeleteWeek =
    canAdmin() &&
    app.state.activeView === "admin" &&
    (app.state.activeAdminTab || "programming") === "programming";
  const visibleWeekWorkouts = hideRestDay
    ? weekWorkouts.filter((workout) => getDayIndexInWeek(workout.date, weekStartIso) !== 6)
    : weekWorkouts;
  return `
    <div class="week-tools">
      <button class="btn secondary" data-action="select-week" data-week-start="${prevWeek || immediatePrevWeek}" type="button" ${hasPrev ? "" : "disabled"}>
        Semana anterior
      </button>
      <div class="week-label">
        <strong>${escapeHtml(formatWeekRange(weekStartIso))}</strong>
        ${hideRestDay ? "" : `<span>${weekWorkouts.length} treinos</span>`}
      </div>
      <button class="btn secondary" data-action="select-week" data-week-start="${nextWeek || immediateNextWeek}" type="button" ${hasNext ? "" : "disabled"}>
        Próxima semana
      </button>
      ${
        canAdmin() && !hasWeek(immediatePrevWeek)
          ? `<button class="btn ghost" data-action="add-week" data-offset="-1" type="button">Criar semana anterior</button>`
          : ""
      }
      ${
        canAdmin() && !hasWeek(immediateNextWeek)
          ? `<button class="btn ghost" data-action="add-week" data-offset="1" type="button">Criar próxima semana</button>`
          : canAdmin() && hasWeek(immediateNextWeek) && hasMissingClassesFromSourceWeek(immediateNextWeek, weekStartIso)
            ? `<button class="btn ghost" data-action="add-week" data-offset="1" type="button">Copiar aulas para próxima semana</button>`
            : ""
      }
      ${
        canDeleteWeek && isWeekProgrammingPlaceholder(immediateNextWeek) &&
        hasWeek(isoDate(addDays(weekStart, 14))) && hasWeek(isoDate(addDays(weekStart, 21)))
          ? `<button class="btn secondary" data-action="shift-two-weeks-earlier" data-week-start="${escapeAttr(weekStartIso)}" type="button">Antecipar as 2 semanas seguintes (7 dias)</button>`
          : ""
      }
      ${
        canDeleteWeek
          ? `<button class="btn secondary danger-action" data-action="delete-week" data-week-start="${escapeAttr(weekStartIso)}" type="button">Apagar esta semana</button>`
          : ""
      }
    </div>
    <div class="tabs" role="tablist" aria-label="Dias da semana">
      ${visibleWeekWorkouts
        .map((workout, index) => {
          const active = workout.date === app.state.selectedDate;
          const dayIndex = getDayIndexInWeek(workout.date, weekStartIso);
          const dayLabel = workout.date === todayIso ? "Hoje" : weekNames[dayIndex] || weekNames[index] || formatDateShort(workout.date);
          return `<button class="tab ${active ? "active" : ""}" data-action="select-date" data-date="${workout.date}" type="button">
            ${dayLabel}
          </button>`;
        })
        .join("")}
    </div>
  `;
}

function selectDate(date) {
  if (!isValidIsoDate(date) || !getWorkout(date)) {
    toast("Data inválida.");
    return;
  }
  if (date !== app.state.selectedDate && !persistAdminProgrammingDraft()) return;
  if (date !== app.state.selectedDate) clearAdminProgrammingDraftDirty();
  app.ui.focusWorkoutZone = "";
  app.state.selectedDate = date;
  saveState();
  render();
}

function selectWeek(weekStart) {
  const weekWorkouts = getWeekWorkouts(weekStart);
  if (!weekWorkouts.length) return;
  if (weekWorkouts[0].date !== app.state.selectedDate && !persistAdminProgrammingDraft()) return;
  if (weekWorkouts[0].date !== app.state.selectedDate) clearAdminProgrammingDraftDirty();
  app.ui.focusWorkoutZone = "";
  app.state.selectedDate = weekWorkouts[0].date;
  saveState();
  render();
}

function addWeek(offset) {
  if (!requireAdmin("Apenas Admin pode criar semanas.")) return;
  if (!persistAdminProgrammingDraft()) return;
  const selectedWorkout = getWorkout(app.state.selectedDate) || getTodayWorkout();
  const currentStart = startOfWeek(new Date(`${selectedWorkout.date}T12:00:00`));
  const targetStart = addDays(currentStart, offset * 7);
  const targetStartIso = isoDate(targetStart);
  const weekAlreadyExists = hasWeek(targetStartIso);
  if (!weekAlreadyExists) {
    restoreDeletedWeek(targetStartIso);
    app.state.workouts.push(...createBlankWeekWorkouts(targetStart));
  }
  const sourceStartIso = isoDate(currentStart);
  // Recreating a week restores the slots explicitly copied from the selected week.
  // Existing weeks retain their individual class deletions.
  if (!weekAlreadyExists) {
    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const sourceDate = isoDate(addDays(currentStart, dayIndex));
      const targetDate = isoDate(addDays(targetStart, dayIndex));
      getClassesForDate(sourceDate).forEach((entry) => clearDeletedClassMarker(targetDate, entry.time));
    }
  }
  const slots = getClassSlotsToCopyForWeek(targetStartIso, sourceStartIso);
  const newClasses = slots.map((slot) =>
    createClassEntry(slot.date, slot.time, slot.duration, { recurring: true, classType: slot.classType })
  );
  app.state.classes.push(...newClasses);
  app.state.selectedDate = targetStartIso;
  if (!saveState()) return;
  toast(weekAlreadyExists
    ? newClasses.length ? `${newClasses.length} aula(s) copiadas para a semana.` : "Esta semana já tem os horários da semana anterior."
    : offset < 0 ? "Semana anterior criada com os horários disponíveis." : "Próxima semana criada com os horários disponíveis.");
  render();
}

// Uma semana ausente ou apenas com os textos padrão é um destino seguro para antecipação.
function isWeekProgrammingPlaceholder(weekStartIso) {
  const workouts = getWeekWorkouts(weekStartIso);
  if (!workouts.length) return true;
  if ((app.state.hyroxWorkouts || []).some((h) => h.date >= weekStartIso &&
    h.date <= isoDate(addDays(new Date(`${weekStartIso}T12:00:00`), 6)))) return false;
  return workouts.every((w) => {
    const defaults = createBlankWeekWorkouts(startOfWeek(new Date(`${w.date}T12:00:00`)))
      .find((candidate) => candidate.date === w.date);
    if (!defaults) return false;
    const blocks = normalizeWorkoutBlocks(w);
    return !w.strengthParts?.length && !w.benchmarkId && !w.isBenchmark && !w.forceUnlocked &&
      (!w.movement || w.movement === "Movimento principal") &&
      (!w.title || w.title === defaults.title) &&
      Object.keys(defaults.blocks).every((key) =>
        String(blocks[key] || "") === String(defaults.blocks[key] || ""));
  });
}

// Antecipar duas semanas já programadas para preencher uma semana em falta.
// Mantém os IDs dos registos existentes, evitando que o merge remoto os ressuscite.
function shiftTwoWeeksEarlier(weekBeforeGapValue) {
  if (!requireAdmin("Apenas Admin pode reorganizar semanas.")) return;
  if (app.state.activeView !== "admin" || (app.state.activeAdminTab || "programming") !== "programming") return;
  if (!persistAdminProgrammingDraft()) return;
  const anchor = String(weekBeforeGapValue || "");
  if (!isValidIsoDate(anchor)) return;
  const base = startOfWeek(new Date(`${anchor}T12:00:00`));
  const week = (offset) => isoDate(addDays(base, offset * 7));
  const destination = week(1);
  const firstSource = week(2);
  const secondSource = week(3);
  const end = isoDate(addDays(base, 27));
  const inRange = (date) => String(date || "") >= destination && String(date || "") <= end;
  const inDestination = (date) => String(date || "") >= destination && String(date || "") < firstSource;

  if (!hasWeek(firstSource) || !hasWeek(secondSource)) {
    toast("São necessárias duas semanas programadas consecutivas para antecipar.");
    return;
  }
  const expectedWorkouts = [...getWeekWorkouts(firstSource), ...getWeekWorkouts(secondSource)];
  if (expectedWorkouts.length !== 14) {
    toast("Uma das semanas não tem os sete dias completos; operação cancelada.", 6500);
    return;
  }
  const resultExists = (app.state.results || []).some((result) => inRange(getResultWorkoutDate(result)));
  const occupiedClass = (app.state.classes || []).some((entry) => inRange(entry.date) &&
    [entry.attendees, entry.present, entry.absent].some((users) => Array.isArray(users) && users.length));
  const usedAccess = (app.state.workoutUnlocks || []).some((item) => inRange(getWorkoutUnlockDate(item)));
  const activePin = (app.state.masterPins || []).some((pin) => inRange(pin.date || getWorkoutDateFromId(pin.workoutId)));
  if (resultExists || occupiedClass || usedAccess || activePin) {
    toast("Operação bloqueada: existem resultados, presenças, inscrições ou acessos nestas semanas.", 7500);
    return;
  }
  const hasWrittenContent = !isWeekProgrammingPlaceholder(destination);
  if (hasWrittenContent || (app.state.hyroxWorkouts || []).some((h) => inDestination(h.date))) {
    toast("A semana de destino contém programação. Não foi substituída automaticamente.", 7200);
    return;
  }

  const originalClasses = (app.state.classes || []).filter((c) => inRange(c.date));
  const originalWorkouts = (app.state.workouts || []).filter((w) => inRange(w.date));
  const originalHyrox = (app.state.hyroxWorkouts || []).filter((h) => inRange(h.date));
  const sources = [firstSource, secondSource];
  const moved = (record, date) => ({ ...record, date });
  const targetDate = (date) => isoDate(addDays(new Date(`${date}T12:00:00`), -7));
  const desiredWorkouts = expectedWorkouts.map((w) => moved(w, targetDate(w.date)));
  const desiredHyrox = originalHyrox.filter((h) => sources.some((start) => h.date >= start && h.date < isoDate(addDays(new Date(`${start}T12:00:00`), 7))))
    .map((h) => moved(h, targetDate(h.date)));
  const desiredClasses = originalClasses.filter((c) => c.date >= firstSource)
    .map((c) => moved(c, targetDate(c.date)));
  // An existing deletion marker for a destination class would suppress it after sync.
  if (desiredClasses.some((c) => isClassDeletedForDate(c.date, c.time))) {
    toast("Há horários eliminados na semana de destino. Corrige-os antes de antecipar as semanas.", 7200);
    return;
  }
  const confirmed = window.confirm(
    `Antecipar a programação e as aulas das duas semanas?\n\n` +
    `${formatWeekRange(firstSource)}  →  ${formatWeekRange(destination)}\n` +
    `${formatWeekRange(secondSource)}  →  ${formatWeekRange(firstSource)}\n\n` +
    `A semana de ${formatWeekRange(secondSource)} deixa de existir.\n` +
    `Aulas sem inscrições serão transferidas, não copiadas. Esta operação não tem botão Anular.\n\n` +
    `Confirma apenas depois de teres uma cópia de segurança dos dados.`
  );
  if (!confirmed) return;

  const snapshot = cloneStateForRollback();
  const now = new Date().toISOString();
  // Reutiliza IDs conhecidos; todos os IDs do período são atualizados ou
  // enviados para a semana eliminada, para que o merge remoto não restaure horários antigos.
  function reassignRecords(allRecords, existing, desired, updateRecord) {
    const free = [...existing];
    const assigned = desired.map((record) => {
      let index = free.findIndex((candidate) => candidate.date === record.date &&
        (!record.time || candidate.time === record.time));
      if (index < 0) index = free.findIndex((candidate) => candidate.date === record.date);
      if (index < 0) index = 0;
      const slot = free.splice(index, 1)[0];
      return updateRecord({ ...record, id: slot?.id || record.id, updatedAt: now });
    });
    // Unused identifiers become records in the deleted last week; prevents
    // stale versions being revived in a later Supabase merge.
    const retired = free.map((record) => ({ ...record, date: secondSource, updatedAt: now }));
    return [...allRecords.filter((record) => !inRange(record.date)), ...assigned, ...retired];
  }
  app.state.workouts = reassignRecords(app.state.workouts, originalWorkouts, desiredWorkouts, (w) => ({
    ...w, accessCode: createWorkoutAccessCode(w.date), forceUnlocked: false, classesUnlocked: false,
  }));
  app.state.hyroxWorkouts = reassignRecords(app.state.hyroxWorkouts || [], originalHyrox, desiredHyrox, (h) => h);
  app.state.classes = reassignRecords(app.state.classes || [], originalClasses, desiredClasses, (c) => ({
    ...c, ended: false, attendees: [], present: [], absent: [],
    endTime: addMinutesToTime(c.time, getClassDuration(c)),
    accessCode: createClassAccessCode({ date: c.date, time: c.time, endTime: addMinutesToTime(c.time, getClassDuration(c)) }),
  }));
  restoreDeletedWeek(destination);
  markWeekDeleted(secondSource);
  app.state.workouts = filterDeletedWeekRecords(app.state.workouts, app.state.deletedWeeks);
  app.state.hyroxWorkouts = filterDeletedWeekRecords(app.state.hyroxWorkouts, app.state.deletedWeeks);
  app.state.classes = filterDeletedWeekRecords(app.state.classes, app.state.deletedWeeks);
  app.state.selectedDate = destination;
  clearAdminProgrammingDraftDirty();
  if (!saveState()) {
    restoreStateAfterFailedAccountSave(snapshot);
    return;
  }
  toast("Duas semanas antecipadas 7 dias, com programação e horários preservados.", 6000);
  render();
}

function deleteWeek(weekStartValue) {
  if (!requireAdmin("Apenas Admin pode apagar semanas.")) return;
  if (app.state.activeView !== "admin" || (app.state.activeAdminTab || "programming") !== "programming") return;

  const parsedStart = new Date(`${String(weekStartValue || "")}T12:00:00`);
  if (Number.isNaN(parsedStart.getTime())) {
    toast("Semana inválida.");
    return;
  }
  const weekStartIso = isoDate(startOfWeek(parsedStart));
  const weekEndIso = isoDate(addDays(startOfWeek(parsedStart), 6));
  const remainingWeeks = getAllWeekStarts().filter((weekStart) => weekStart !== weekStartIso);
  if (!remainingWeeks.length) {
    toast("Não podes apagar a única semana existente.");
    return;
  }

  const hasResults = (app.state.results || []).some((result) => {
    const resultDate = getResultWorkoutDate(result);
    return resultDate >= weekStartIso && resultDate <= weekEndIso;
  });
  if (hasResults) {
    toast("Esta semana tem resultados registados. Não foi apagada para não perder o histórico dos atletas.", 6200);
    return;
  }

  const hasBookingsOrAttendance = (app.state.classes || []).some(
    (classEntry) =>
      classEntry.date >= weekStartIso &&
      classEntry.date <= weekEndIso &&
      [classEntry.attendees, classEntry.present, classEntry.absent].some((entries) => Array.isArray(entries) && entries.length)
  );
  if (hasBookingsOrAttendance) {
    toast("Esta semana tem inscrições ou presenças. Não foi apagada para não perder esses registos.", 6200);
    return;
  }

  const ok = window.confirm(
    `Apagar a semana de ${formatWeekRange(weekStartIso)}?\n\nSerão removidas a programação Cross/HYROX e as aulas dessa semana.`
  );
  if (!ok) return;

  const previousWeek = remainingWeeks.filter((weekStart) => weekStart < weekStartIso).pop();
  const fallbackWeek = previousWeek || remainingWeeks.find((weekStart) => weekStart > weekStartIso) || remainingWeeks[0];
  markWeekDeleted(weekStartIso);
  app.state.workouts = filterDeletedWeekRecords(app.state.workouts, app.state.deletedWeeks);
  app.state.hyroxWorkouts = filterDeletedWeekRecords(app.state.hyroxWorkouts, app.state.deletedWeeks);
  app.state.classes = filterDeletedWeekRecords(app.state.classes, app.state.deletedWeeks);
  app.state.workoutUnlocks = filterDeletedWeekRecords(
    app.state.workoutUnlocks,
    app.state.deletedWeeks,
    (unlock) => unlock.workoutDate || unlock.date || getWorkoutDateFromId(unlock.workoutId)
  );
  app.state.masterPins = filterDeletedWeekRecords(
    app.state.masterPins,
    app.state.deletedWeeks,
    (pin) => pin.date || getWorkoutDateFromId(pin.workoutId)
  );
  clearAdminProgrammingDraftDirty();
  app.ui.focusWorkoutZone = "";
  app.state.selectedDate = fallbackWeek;
  if (!saveState()) return;
  toast(`Semana de ${formatWeekRange(weekStartIso)} apagada.`);
  render();
}

function getWeekWorkouts(weekStartIso) {
  const weekStart = new Date(`${weekStartIso}T12:00:00`);
  const weekEndIso = isoDate(addDays(weekStart, 6));
  return app.state.workouts
    .filter((workout) => workout.date >= weekStartIso && workout.date <= weekEndIso)
    .sort((a, b) => a.date.localeCompare(b.date));
}

function hasWeek(weekStartIso) {
  return getWeekWorkouts(weekStartIso).length > 0;
}

function getAvailableWeekStart(currentWeekStartIso, direction) {
  // Navegar sempre por semanas consecutivas; nunca saltar semanas apagadas.
  // As semanas em falta podem ser repostas pelos botões de criação adjacentes.
  if (!isValidIsoDate(currentWeekStartIso)) return "";
  const weekStart = startOfWeek(new Date(`${currentWeekStartIso}T12:00:00`));
  const targetWeek = isoDate(addDays(weekStart, direction === "previous" ? -7 : 7));
  return hasWeek(targetWeek) ? targetWeek : "";
}

function getAllWeekStarts() {
  return [
    ...new Set(
      app.state.workouts.map((workout) =>
        isoDate(startOfWeek(new Date(`${workout.date}T12:00:00`)))
      )
    ),
  ].sort();
}

function formatWeekRange(weekStartIso) {
  const start = new Date(`${weekStartIso}T12:00:00`);
  const end = addDays(start, 6);
  return `${formatDateShort(weekStartIso)} a ${formatDateShort(isoDate(end))}`;
}

function getDayIndexInWeek(date, weekStartIso) {
  const current = new Date(`${date}T12:00:00`);
  const start = new Date(`${weekStartIso}T12:00:00`);
  return Math.max(0, Math.min(6, Math.round((current - start) / (1000 * 60 * 60 * 24))));
}

function createBlankWeekWorkouts(weekStartDate) {
  return dayNames.map((dayName, index) => {
    const date = isoDate(addDays(weekStartDate, index));
    return {
      id: `w-${date}`,
      date,
      published: true,
      forceUnlocked: false,
      classesUnlocked: false,
      unlockTime: "20:00",
      accessCode: createWorkoutAccessCode(date),
      title: `Treino de ${dayName}`,
      strengthScoreType: "load",
      prType: "load",
      scoreType: "time",
      movement: "",
      blocks: {
        warmup: "",
        warmupNotes: "",
        strength: "",
        strengthPublicNotes: "",
        strengthNotes: "",
        metcon: "",
        notes: "",
      },
    };
  });
}

function getClassSlotsToCopyForWeek(targetWeekStartIso, sourceWeekStartIso) {
  const targetStart = new Date(`${targetWeekStartIso}T12:00:00`);
  const sourceStart = new Date(`${sourceWeekStartIso}T12:00:00`);
  const pending = [];
  for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
    const targetDate = isoDate(addDays(targetStart, dayIndex));
    const sourceDate = isoDate(addDays(sourceStart, dayIndex));
    // Copy every active class in the corresponding weekday, including manually created ones.
    // Never carry over bookings, attendance, class PINs or finished flags.
    getClassesForDate(sourceDate).forEach((entry) => {
      if (isClassDeletedForDate(targetDate, entry.time) || classExists(targetDate, entry.time)) return;
      pending.push({
        date: targetDate,
        time: entry.time,
        duration: getClassDuration(entry),
        classType: normalizeClassType(entry.classType),
      });
    });
  }
  return pending;
}

function hasMissingClassesFromSourceWeek(targetWeekStartIso, sourceWeekStartIso) {
  return getClassSlotsToCopyForWeek(targetWeekStartIso, sourceWeekStartIso).length > 0;
}

function createClassesForNewWeek(newWorkouts, sourceWeekStartDate) {
  if (!newWorkouts.length) return [];
  const targetWeekStartIso = isoDate(startOfWeek(new Date(`${newWorkouts[0].date}T12:00:00`)));
  const sourceWeekStartIso = isoDate(sourceWeekStartDate);
  return getClassSlotsToCopyForWeek(targetWeekStartIso, sourceWeekStartIso).map((slot) =>
    createClassEntry(slot.date, slot.time, slot.duration, { recurring: true, classType: slot.classType })
  );
}
function createClassesForWorkout(workout) {
  const schedule = getClassScheduleForDate(workout.date);
  const slots = schedule.length ? schedule : defaultClassSchedule;
  return slots
    .filter((slot) => !isClassDeletedForDate(workout.date, slot.time))
    .map((slot) => createClassEntry(workout.date, slot.time, slot.duration, { recurring: true, classType: slot.classType }));
}

function createClassEntry(date, time, duration = 60, options = {}) {
  const endTime = addMinutesToTime(time, duration);
  const classEntry = {
    id: options.custom ? `c-${date}-${time}-${uniqueId("slot")}` : `c-${date}-${time}`,
    date,
    time,
    endTime,
    duration,
    classType: normalizeClassType(options.classType),
    accessCode: createClassAccessCode({ date, time, endTime }),
    ended: false,
    attendees: [],
    present: [],
    absent: [],
  };
  if (options.custom) classEntry.custom = true;
  if ("recurring" in options) classEntry.recurring = options.recurring;
  return classEntry;
}

function selectAdminTab(tab) {
  if (!requireManage()) return;
  const requestedTab = tab || (canAdmin() ? "programming" : "results");
  if (!canAdmin() && ADMIN_ONLY_ADMIN_TABS.has(requestedTab)) {
    toast("Esta área está reservada ao Admin.");
    return;
  }
  if (requestedTab !== "programming" && !persistAdminProgrammingDraft()) return;
  if (requestedTab !== "programming") clearAdminProgrammingDraftDirty();
  app.state.activeAdminTab = requestedTab;
  saveState();
  render();
}

function togglePrHistory(key) {
  app.state.expandedPrKey = app.state.expandedPrKey === key ? "" : key;
  saveState();
  render();
}

function viewFeedWorkout(feedId) {
  const item = app.state.feed.find((entry) => entry.id === feedId);
  const workout = item && app.state.workouts.find((entry) => entry.id === item.workoutId);
  if (!item || !workout) {
    toast("Nao encontrei o treino desta publicacao.");
    return;
  }
  if (app.state.currentRole === "athlete" && !getAccess(workout).unlocked) {
    toast("Este treino ainda nao esta disponivel para consulta.");
    return;
  }

  clearAdminProgrammingDraftDirty();
  app.state.selectedDate = workout.date;
  app.state.activeView = "today";
  app.state.expandedResultWorkoutId = "";
  app.state.expandedResultMode = "";
  app.ui.focusWorkoutZone = item.type === "pr" ? "strength" : "";
  saveState();
  render();

  if (app.ui.focusWorkoutZone && typeof document !== "undefined") {
    document.getElementById(`workout-zone-${app.ui.focusWorkoutZone}`)?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }
}

function toggleResultForm(workoutId, mode = "strength") {
  const isSamePanel = app.state.expandedResultWorkoutId === workoutId && app.state.expandedResultMode === mode;
  app.state.expandedResultWorkoutId = isSamePanel ? "" : workoutId;
  app.state.expandedResultMode = isSamePanel ? "" : mode;
  saveState();
  render();
}

function toggleResultComments(resultId, mode = "metcon") {
  const key = getResultCommentKey(resultId, mode);
  app.state.expandedResultCommentsKey = app.state.expandedResultCommentsKey === key ? "" : key;
  saveState();
  render();
}

function toggleClassRoster(classId) {
  if (!requireManage()) return;
  app.state.expandedClassRosterId = app.state.expandedClassRosterId === classId ? "" : classId;
  saveState();
  render();
}

function saveWorkout() {
  if (!requireAdmin()) return;
  const workout = getWorkout(app.state.selectedDate);
  if (!workout) return;
  const unlockTime = valueOf("workoutUnlock") || "20:00";
  const scoreType = valueOf("workoutScoreType") || "time";
  const strengthScoreType = valueOf("workoutStrengthScoreType") || "load";
  const teamMode = normalizeWorkoutTeamMode(valueOf("workoutTeamMode") || "individual");
  if (!isValidTimeOfDay(unlockTime)) {
    toast("Define uma hora de desbloqueio valida.");
    return;
  }
  if (!scoreTypes[scoreType] || scoreType === "quality") {
    toast("Escolhe um tipo de Metcon valido.");
    return;
  }
  if (!strengthScoreTypes[strengthScoreType]) {
    toast("Escolhe um tipo de forca valido.");
    return;
  }
  workout.title = valueOf("workoutTitle");
  workout.strengthScoreType = strengthScoreType;
  workout.scoreType = scoreType;
  workout.teamMode = teamMode;
  syncBenchmarkDraftFromAdminFields(workout);
  if (workout.wodKind === "benchmark") {
    const benchmarkName = workout.benchmarkName || valueOf("workoutBenchmarkName");
    if (!benchmarkName) {
      toast("Escolhe ou escreve o nome do benchmark.");
      return;
    }
    const selectedBenchmark = findBenchmarkInCatalog(workout.benchmarkId || benchmarkName, normalizeBenchmarkCatalog(app.state.benchmarks || [], app.state.workouts || []));
    const benchmark = selectedBenchmark || ensureBenchmarkCatalogEntry({
      name: benchmarkName,
      scoreType,
      teamMode,
      description: valueOf("workoutMetcon"),
      category: "HPBOX",
    });
    workout.benchmarkId = benchmark?.id || workout.benchmarkId || benchmarkSlug(benchmarkName);
    workout.benchmarkName = benchmark?.name || benchmarkName;
  }
  const rawMovementName = valueOf("workoutMovement");
  const movementMigration = splitLegacyRepPrefixedMovement(rawMovementName);
  const movement = rawMovementName ? ensureMovementCatalogEntry(rawMovementName) : null;
  workout.movement = movement?.name || movementMigration?.name || rawMovementName;
  workout.movementId = movement?.id || "";
  if (movementMigration) workout.strengthRepTarget = Number(workout.strengthRepTarget || movementMigration.reps);
  workout.prType = inferStrengthPrType(strengthScoreType);
  workout.unlockTime = unlockTime;
  workout.blocks = {
    warmup: valueOf("workoutWarmup"),
    warmupNotes: valueOf("workoutWarmupNotes"),
    strength: readDailyStrengthText(workout),
    strengthPublicNotes: valueOf("workoutStrengthPublicNotes"),
    strengthNotes: valueOf("workoutStrengthNotes"),
    metcon: valueOf("workoutMetcon"),
    notes: valueOf("workoutNotes"),
  };
  workout.strengthScoreType = getEffectiveStrengthScoreType(workout);
  workout.updatedAt = new Date().toISOString();
  if (!commitState("Treino guardado.")) return;
  clearAdminProgrammingDraftDirty();
  render();
}

function saveResult() {
  const workout = getWorkout(app.state.selectedDate) || getTodayWorkout();
  const user = getSessionUser();
  if (!user) {
    toast("Inicia sessao para registar resultados.");
    return;
  }
  if (user.role !== "athlete") {
    toast("Apenas atletas podem registar resultados.");
    return;
  }
  const access = getAccess(workout);
  const mode = app.state.expandedResultMode || "strength";
  const strengthType = getEffectiveStrengthScoreType(workout);
  if (!access.unlocked) {
    toast("O treino ainda está fechado para atletas.");
    return;
  }

  const strengthScore = valueOf("strengthScoreInput");
  const prRawValue = valueOf("prValueInput");
  const metconScoreResult = readMetconScoreInput(workout);
  if (mode === "metcon" && metconScoreResult.error) {
    toast(metconScoreResult.error);
    return;
  }
  const metconScore = metconScoreResult.score;
  const existing = mode === "strength" ? getUserStrengthResult(workout, user) : getUserMetconResult(workout, user);
  const teamUserIds = mode === "metcon" ? readMetconTeamUserIds(workout, user.id, "metconTeamUsersInput") : getResultTeamUserIds(existing);
  const teamError = mode === "metcon" ? validateMetconTeamSelection(workout, teamUserIds, user.id) : "";
  if (teamError) {
    toast(teamError);
    return;
  }
  const teamConflict = mode === "metcon" ? findMetconTeamConflict(workout, teamUserIds, existing?.id) : null;
  if (teamConflict) {
    toast(`${formatResultDisplayName(teamConflict, "metcon")} ja tem WOD registado neste treino.`);
    return;
  }
  const isTeamMetcon = mode === "metcon" && isTeamMetconWorkout(workout);
  const isQualityStrength = mode === "strength" && strengthType === "quality";
  const strengthPrType = inferStrengthPrType(strengthType);
  const setLoadEntry = usesStrengthSetLoadEntry(workout);
  const strengthSets =
    mode === "strength" && setLoadEntry ? readStrengthComplexSets() : isQualityStrength ? [] : existing?.strengthSets || [];
  const bestComplexLoad = mode === "strength" && setLoadEntry ? getBestCompletedComplexLoad(strengthSets) : "";
  const finalStrengthScore =
    isQualityStrength
      ? isChecked("strengthCompleteInput")
        ? "Qualidade concluída"
        : ""
      : mode === "strength" && setLoadEntry
      ? strengthScore || formatComplexStrengthScore(strengthSets, bestComplexLoad)
      : strengthScore;
  const finalPrRawValue = isQualityStrength ? "" : mode === "strength" && setLoadEntry ? prRawValue || bestComplexLoad : prRawValue;
  const hasStrengthResult = isQualityStrength
    ? Boolean(finalStrengthScore)
    : mode === "strength" && setLoadEntry
    ? Boolean(bestComplexLoad)
    : Boolean(finalStrengthScore || finalPrRawValue);
  if (mode === "strength" && setLoadEntry && finalPrRawValue && !bestComplexLoad) {
    const manualLoadError = validateStrengthLoadInputs(finalPrRawValue, [], strengthType, strengthPrType);
    if (manualLoadError) {
      toast(manualLoadError);
      return;
    }
    toast("Regista pelo menos um peso usado nas séries.");
    return;
  }
  if (mode === "strength" && !hasStrengthResult) {
    toast(
      isQualityStrength
        ? "Confirma que concluíste o trabalho de qualidade."
        : setLoadEntry
          ? "Regista pelo menos um peso usado nas séries."
          : "Regista a força antes de submeter."
    );
    return;
  }
  const strengthLoadError =
    mode === "strength"
      ? validateStrengthLoadInputs(finalPrRawValue, strengthSets, strengthType, strengthPrType)
      : "";
  if (strengthLoadError) {
    toast(strengthLoadError);
    return;
  }
  if (mode === "metcon" && !metconScore) {
    toast("Regista o WOD antes de submeter.");
    return;
  }
  const now = new Date().toISOString();
  const actor = getCurrentAuditActor(user.id);
  const beforeSnapshot = resultAuditSnapshot(existing);
  const payload = {
    workoutId: workout.id,
    workoutDate: workout.date,
    userId: isTeamMetcon ? (existing?.userId || user.id) : user.id,
    teamMode: mode === "metcon" ? normalizeWorkoutTeamMode(workout.teamMode) : normalizeResultTeamMode(existing?.teamMode, existing?.teamUserIds),
    teamUserIds: mode === "metcon" ? teamUserIds : getResultTeamUserIds(existing, user.id),
    createdBy: existing?.createdBy || user.id,
    createdByRole: existing?.createdByRole || getUser(existing?.createdBy)?.role || user.role || "athlete",
    updatedBy: actor.actorId || user.id,
    updatedByRole: actor.actorRole || user.role || "athlete",
    adminForced: Boolean(existing?.adminForced),
    replacedResultIds: Array.isArray(existing?.replacedResultIds) ? existing.replacedResultIds : [],
    strengthScore: mode === "strength" ? finalStrengthScore : isTeamMetcon ? "" : existing?.strengthScore || "",
    strengthLoad:
      mode === "strength"
        ? !isQualityStrength && (prTypes[strengthPrType]?.unit === "kg" || strengthType === "complex")
          ? finalPrRawValue
          : ""
        : isTeamMetcon
          ? ""
          : existing?.strengthLoad || existing?.load || "",
    prType: strengthPrType,
    prRawValue: mode === "strength" ? finalPrRawValue : isTeamMetcon ? "" : existing?.prRawValue || existing?.strengthLoad || existing?.load || "",
    strengthMovement: mode === "strength" ? (setLoadEntry ? workout.movement : valueOf("strengthMovementInput") || workout.movement) : isTeamMetcon ? "" : existing?.strengthMovement || workout.movement,
    strengthMovementId: mode === "strength" ? workout.movementId || "" : isTeamMetcon ? "" : existing?.strengthMovementId || workout.movementId || "",
    strengthNotes: mode === "strength" ? valueOf("strengthNotesInput") : isTeamMetcon ? "" : existing?.strengthNotes || "",
    strengthSets: mode === "strength" ? strengthSets : isTeamMetcon ? [] : existing?.strengthSets || [],
    metconScore: mode === "metcon" ? metconScore : existing?.metconScore || existing?.score || "",
    metconLevel: mode === "metcon" ? valueOf("metconLevelInput") : existing?.metconLevel || existing?.level || "RX",
    metconNotes: mode === "metcon" ? valueOf("metconNotesInput") : existing?.metconNotes || existing?.notes || "",
    benchmarkId: mode === "metcon" && isBenchmarkWorkout(workout) ? workout.benchmarkId || "" : existing?.benchmarkId || "",
    benchmarkName: mode === "metcon" && isBenchmarkWorkout(workout) ? workout.benchmarkName || "" : existing?.benchmarkName || "",
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  let savedResult;
  if (existing) {
    Object.assign(existing, payload);
    savedResult = existing;
  } else {
    savedResult = { id: uniqueId("r"), reactionsByMode: createEmptyResultReactionModes(), comments: [], ...payload };
    app.state.results.push(savedResult);
  }

  appendResultEvent({
    action: existing ? "edit" : "create",
    mode,
    result: savedResult,
    before: beforeSnapshot,
    after: resultAuditSnapshot(savedResult),
    actor,
    createdAt: now,
  });
  upsertResultFeedEntry(savedResult, workout, mode, now);

  if (mode === "strength" && strengthType !== "quality" && !normalizeStrengthParts(workout.strengthParts).length) {
    const prCandidate = getStrengthPrCandidate(payload, workout);
    maybeUpdatePr(user.id, prCandidate.movement, prCandidate.rawValue, workout, savedResult.id, prCandidate);
  }

  app.state.expandedResultWorkoutId = "";
  app.state.expandedResultMode = "";
  app.state.selectedDate = workout.date;
  dedupeStoredResults();
  if (!commitState(`Resultado registado em ${formatDateShort(workout.date)}.`)) return;
  flushSharedStateNow();
  render();
}

function adminSaveStrengthResult(userId) {
  if (!requireManage()) return;
  const workout = getWorkout(app.state.selectedDate);
  const athlete = app.state.users.find((user) => user.id === userId && user.role === "athlete");
  if (!workout || !athlete) {
    toast("Nao encontrei o treino ou atleta.");
    return;
  }

  const strengthType = getEffectiveStrengthScoreType(workout);
  const safeId = domSafeId(athlete.id);
  const existing = getUserStrengthResult(workout, athlete);
  const now = new Date().toISOString();
  const actor = getCurrentAuditActor(athlete.id);
  const beforeSnapshot = resultAuditSnapshot(existing);
  const isQualityStrength = strengthType === "quality";
  const strengthPrType = inferStrengthPrType(strengthType);
  const setLoadEntry = usesStrengthSetLoadEntry(workout);
  const strengthSets = setLoadEntry ? readStrengthComplexSets() : [];
  const bestComplexLoad = setLoadEntry ? getBestCompletedComplexLoad(strengthSets) : "";
  const rawStrengthScore = valueOf(`adminStrengthScore-${safeId}`);
  const rawPrValue = valueOf(`adminPrValue-${safeId}`);
  const finalStrengthScore = isQualityStrength
    ? isChecked(`adminStrengthComplete-${safeId}`)
      ? "Qualidade concluída"
      : ""
    : setLoadEntry
      ? formatComplexStrengthScore(strengthSets, bestComplexLoad)
      : rawStrengthScore;
  const finalPrRawValue = isQualityStrength ? "" : setLoadEntry ? bestComplexLoad : rawPrValue;
  const hasStrengthResult = isQualityStrength
    ? Boolean(finalStrengthScore)
    : setLoadEntry
      ? Boolean(bestComplexLoad)
      : Boolean(finalStrengthScore || finalPrRawValue);

  if (!hasStrengthResult) {
    toast(
      isQualityStrength
        ? "Confirma que o trabalho de qualidade foi concluido."
        : setLoadEntry
          ? "Regista pelo menos um peso usado nas series."
          : "Preenche o resultado da forca."
    );
    return;
  }

  const strengthLoadError = validateStrengthLoadInputs(
    finalPrRawValue,
    strengthSets,
    strengthType,
    strengthPrType
  );
  if (strengthLoadError) {
    toast(strengthLoadError);
    return;
  }

  const payload = {
    workoutId: workout.id,
    workoutDate: workout.date,
    userId: athlete.id,
    teamMode: "individual",
    teamUserIds: [athlete.id],
    createdBy: existing?.createdBy || actor.actorId || athlete.id,
    createdByRole: existing?.createdByRole || getUser(existing?.createdBy)?.role || actor.actorRole || "",
    updatedBy: actor.actorId || "",
    updatedByRole: actor.actorRole || "",
    adminForced: Boolean(existing?.adminForced),
    replacedResultIds: Array.isArray(existing?.replacedResultIds) ? existing.replacedResultIds : [],
    strengthScore: finalStrengthScore,
    strengthLoad:
      !isQualityStrength && (prTypes[strengthPrType]?.unit === "kg" || strengthType === "complex")
        ? finalPrRawValue
        : "",
    prType: strengthPrType,
    prRawValue: finalPrRawValue,
    strengthMovement: setLoadEntry ? workout.movement : valueOf(`adminStrengthMovement-${safeId}`) || workout.movement,
    strengthMovementId: workout.movementId || existing?.strengthMovementId || "",
    strengthNotes: valueOf(`adminStrengthNotes-${safeId}`),
    strengthSets: setLoadEntry ? strengthSets : [],
    metconScore: existing?.metconScore || existing?.score || "",
    metconLevel: existing?.metconLevel || existing?.level || "RX",
    metconNotes: existing?.metconNotes || existing?.notes || "",
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  let savedResult;
  if (existing) {
    Object.assign(existing, payload);
    savedResult = existing;
  } else {
    savedResult = { id: uniqueId("r"), reactionsByMode: createEmptyResultReactionModes(), comments: [], ...payload };
    app.state.results.push(savedResult);
  }

  appendResultEvent({
    action: existing ? "edit" : "create",
    mode: "strength",
    result: savedResult,
    before: beforeSnapshot,
    after: resultAuditSnapshot(savedResult),
    actor,
    createdAt: now,
  });
  upsertResultFeedEntry(savedResult, workout, "strength", now);

  if (!isQualityStrength && !normalizeStrengthParts(workout.strengthParts).length) {
    const prCandidate = getStrengthPrCandidate(payload, workout);
    maybeUpdatePr(athlete.id, prCandidate.movement, prCandidate.rawValue, workout, savedResult.id, prCandidate);
  }

  app.state.selectedDate = workout.date;
  dedupeStoredResults();
  if (!commitState(`Forca de ${athlete.name} guardada.`)) return;
  flushSharedStateNow();
  render();
}

function adminSaveMetconResult(userId) {
  if (!requireManage()) return;
  const workout = getWorkout(app.state.selectedDate);
  const athlete = app.state.users.find((user) => user.id === userId && user.role === "athlete");
  if (!workout || !athlete) {
    toast("Nao encontrei o treino ou atleta.");
    return;
  }

  const scoreResult = readAdminMetconScoreInput(workout, athlete.id);
  if (scoreResult.error) {
    toast(scoreResult.error);
    return;
  }
  const metconScore = scoreResult.score;
  if (!metconScore) {
    toast("Preenche o resultado do WOD.");
    return;
  }

  const safeId = domSafeId(athlete.id);
  const now = new Date().toISOString();
  const actor = getCurrentAuditActor(athlete.id);
  const existing = getUserMetconResult(workout, athlete);
  const beforeSnapshot = resultAuditSnapshot(existing);
  const teamInputId = `adminMetconTeamUsers-${safeId}`;
  const teamUserIds = readMetconTeamUserIds(workout, athlete.id, teamInputId);
  const teamError = validateMetconTeamSelection(workout, teamUserIds, athlete.id);
  if (teamError) {
    toast(teamError);
    return;
  }
  const teamConflicts = findMetconTeamConflicts(workout, teamUserIds, existing?.id);
  const canForceTeamWod = canAdmin() && isTeamMetconWorkout(workout) && isChecked(`adminMetconForce-${safeId}`);
  let forceResult = { removed: 0, changes: [], replacedResultIds: [] };
  if (teamConflicts.length && !canForceTeamWod) {
    const conflictNames = formatMetconConflictList(teamConflicts);
    toast(`${conflictNames || "Essa dupla/equipa"} ja tem WOD registado neste treino. O Admin pode marcar "Forçar substituição" para trocar.`);
    return;
  }
  if (teamConflicts.length && canForceTeamWod) {
    const conflictNames = formatMetconConflictList(teamConflicts);
    const ok = !window.confirm || window.confirm(`Substituir o WOD existente de ${conflictNames || "esta dupla/equipa"}?`);
    if (!ok) return;
    forceResult = clearMetconTeamConflicts(workout, teamConflicts, now);
  }
  const isTeamMetcon = isTeamMetconWorkout(workout);
  const adminForced = Boolean(teamConflicts.length && canForceTeamWod);
  const payload = {
    workoutId: workout.id,
    workoutDate: workout.date,
    userId: isTeamMetcon ? (existing?.userId || athlete.id) : athlete.id,
    teamMode: normalizeWorkoutTeamMode(workout.teamMode),
    teamUserIds,
    createdBy: existing?.createdBy || actor.actorId || athlete.id,
    createdByRole: existing?.createdByRole || getUser(existing?.createdBy)?.role || actor.actorRole || "",
    updatedBy: actor.actorId || "",
    updatedByRole: actor.actorRole || "",
    adminForced,
    replacedResultIds: adminForced ? forceResult.replacedResultIds : Array.isArray(existing?.replacedResultIds) ? existing.replacedResultIds : [],
    strengthScore: isTeamMetcon ? "" : existing?.strengthScore || "",
    strengthLoad: isTeamMetcon ? "" : existing?.strengthLoad || existing?.load || "",
    prType: existing?.prType || workout.prType || "load",
    prRawValue: isTeamMetcon ? "" : existing?.prRawValue || existing?.strengthLoad || existing?.load || "",
    strengthMovement: isTeamMetcon ? "" : existing?.strengthMovement || workout.movement,
    strengthNotes: isTeamMetcon ? "" : existing?.strengthNotes || "",
    strengthSets: isTeamMetcon ? [] : existing?.strengthSets || [],
    metconScore,
    metconLevel: valueOf(`adminMetconLevel-${safeId}`) || existing?.metconLevel || existing?.level || "RX",
    metconNotes: valueOf(`adminMetconNotes-${safeId}`),
    benchmarkId: isBenchmarkWorkout(workout) ? workout.benchmarkId || "" : existing?.benchmarkId || "",
    benchmarkName: isBenchmarkWorkout(workout) ? workout.benchmarkName || "" : existing?.benchmarkName || "",
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  let savedResult;
  if (existing) {
    Object.assign(existing, payload);
    savedResult = existing;
  } else {
    savedResult = { id: uniqueId("r"), reactionsByMode: createEmptyResultReactionModes(), comments: [], ...payload };
    app.state.results.push(savedResult);
  }

  (forceResult.changes || []).forEach((change) => {
    appendResultEvent({
      action: change.action,
      mode: change.mode,
      result: change.result || { id: change.resultId, userId: athlete.id, workoutId: workout.id, workoutDate: workout.date },
      before: change.before,
      after: change.after,
      actor,
      adminForced: true,
      replacedResultIds: forceResult.replacedResultIds,
      createdAt: now,
    });
  });
  appendResultEvent({
    action: adminForced ? "force_replace" : existing ? "edit" : "create",
    mode: "metcon",
    result: savedResult,
    before: beforeSnapshot,
    after: resultAuditSnapshot(savedResult),
    actor,
    adminForced,
    replacedResultIds: forceResult.replacedResultIds,
    createdAt: now,
  });
  upsertResultFeedEntry(savedResult, workout, "metcon", now);

  app.state.selectedDate = workout.date;
  dedupeStoredResults();
  if (!commitState(`WOD de ${athlete.name} guardado.`)) return;
  flushSharedStateNow();
  render();
}

function readAdminMetconScoreInput(workout, userId) {
  const safeId = domSafeId(userId);
  if (isChecked(`adminMetconDnf-${safeId}`)) {
    if (workout.scoreType !== "time") return { score: "DNF", error: "" };
    return readDnfProgressInput(`adminMetconDnfRounds-${safeId}`, `adminMetconDnfReps-${safeId}`);
  }
  if (workout.scoreType === "rounds") {
    const roundsRaw = valueOf(`adminMetconRounds-${safeId}`);
    const repsRaw = valueOf(`adminMetconReps-${safeId}`);
    if (!roundsRaw && !repsRaw) return { score: "", error: "" };
    const rounds = Number(roundsRaw || 0);
    const reps = Number(repsRaw || 0);
    if (!Number.isInteger(rounds) || rounds < 0) return { score: "", error: "Rondas devem ser um numero valido." };
    if (!Number.isInteger(reps) || reps < 0) return { score: "", error: "Reps devem ser um numero valido." };
    return { score: `${rounds}+${reps}`, error: "" };
  }

  if (workout.scoreType === "time") {
    const minutesRaw = valueOf(`adminMetconMinutes-${safeId}`);
    const secondsRaw = valueOf(`adminMetconSeconds-${safeId}`);
    if (!minutesRaw && !secondsRaw) return { score: "", error: "" };
    const minutes = Number(minutesRaw || 0);
    const seconds = Number(secondsRaw || 0);
    if (!Number.isInteger(minutes) || minutes < 0) return { score: "", error: "Minutos devem ser um numero valido." };
    if (!Number.isInteger(seconds) || seconds < 0 || seconds > 59) return { score: "", error: "Segundos devem estar entre 0 e 59." };
    return { score: `${minutes}:${String(seconds).padStart(2, "0")}`, error: "" };
  }

  return { score: valueOf(`adminMetconScore-${safeId}`), error: "" };
}

function formatResultFeedText(result, workout) {
  const parts = [];
  if (result.strengthScore || result.prRawValue) {
    const strengthValue = result.strengthScore || `${prTypes[result.prType || workout.prType || "load"]?.label}: ${result.prRawValue}`;
    parts.push(`força ${strengthValue}`);
  }
  if (result.metconScore) {
    parts.push(`metcon ${result.metconScore}`);
  }
  const subject = isTeamResult(result) ? `${formatTeamResultName(result, { compact: true })} registou` : "registou";
  return `${subject} ${parts.join(" e ")} em ${workout.title}`;
}

function getStrengthPrCandidate(result, workout, movements = app.state?.movements || []) {
  const fallbackMovement = result.strengthMovement || workout.movement;
  const selectedPrType = result.prType || workout.prType || "load";
  const selectedPrConfig = prTypes[selectedPrType] || prTypes.load;
  const movementEntry = findMovementInCatalog(fallbackMovement, movements);
  if (selectedPrConfig.unit !== "kg") {
    const rawValue = String(result.prRawValue || "").trim();
    return {
      movement: movementEntry?.name || fallbackMovement,
      movementId: movementEntry?.id || result.strengthMovementId || workout.movementId || "",
      rawValue,
      sourceLoad: "",
      sourceReps: selectedPrType === "max_reps" ? parseRepCount(rawValue) : 1,
      estimated: false,
    };
  }
  if (usesStrengthSetLoadEntry(workout)) {
    const bestSet = getBestCompletedComplexSet(result.strengthSets);
    if (bestSet) {
      const reps = parseRepCount(bestSet.reps) || 1;
      const movementName = bestSet.movement || fallbackMovement;
      const movementEntry = findMovementInCatalog(movementName, movements);
      return {
        movement: movementEntry?.name || movementName,
        movementId: movementEntry?.id || result.strengthMovementId || workout.movementId || "",
        rawValue: formatPrNumber(estimateOneRepMax(numericLoad(bestSet.load), reps)),
        sourceLoad: bestSet.load,
        sourceReps: reps,
        estimated: reps > 1,
      };
    }
  }
  const load = result.prRawValue || result.strengthLoad || result.load || "";
  const reps =
    parseRepCount(result.strengthScore) ||
    getProgrammedStrengthRepCount(workout) ||
    repsFromPrType(result.prType || workout.prType || "load");
  return {
    movement: movementEntry?.name || fallbackMovement,
    movementId: movementEntry?.id || result.strengthMovementId || workout.movementId || "",
    rawValue: formatPrNumber(estimateOneRepMax(numericLoad(load), reps)),
    sourceLoad: load,
    sourceReps: reps,
    estimated: reps > 1,
  };
}

function parseRepCount(value) {
  const match = String(value || "").match(/(\d+(?:[.,]\d+)?)/);
  return match ? Number(match[1].replace(",", ".")) : 0;
}

function parseStrengthWorkRepCount(value) {
  const raw = String(value || "").trim();
  if (!raw) return 0;
  const explicitReps = raw.match(/(\d+(?:[.,]\d+)?)\s*(?:reps?|repeti[cç][oõ]es)/i);
  if (explicitReps) return Number(explicitReps[1].replace(",", "."));
  const setRepPattern = raw.match(/\d+(?:[.,]\d+)?\s*(?:x|sets?|s[eé]ries?)\s*(?:de\s*)?(\d+(?:[.,]\d+)?)/i);
  if (setRepPattern) return Number(setRepPattern[1].replace(",", "."));
  const split = splitComplexWork(raw);
  return parseRepCount(split.reps);
}

function getProgrammedStrengthRepCount(workout) {
  const lines = String(workout?.blocks?.strength || "")
    .split(/\r?\n/)
    .map((line) => line.split("@")[0].trim())
    .filter(Boolean);
  const repCounts = lines
    .map((line) => parseStrengthWorkRepCount(line))
    .filter((count) => Number.isFinite(count) && count > 0);
  const uniqueRepCounts = [...new Set(repCounts)];
  if (uniqueRepCounts.length === 1) return uniqueRepCounts[0];
  if (repCounts.length === 1) return repCounts[0];
  const target = Number(workout?.strengthRepTarget);
  return Number.isFinite(target) && target > 0 ? target : 0;
}

function repsFromPrType(prType) {
  if (prType === "three_rm") return 3;
  if (prType === "five_rm") return 5;
  return 1;
}

function estimateOneRepMax(load, reps = 1) {
  if (!Number.isFinite(load) || load <= 0) return NaN;
  const safeReps = Number.isFinite(Number(reps)) && Number(reps) > 0 ? Number(reps) : 1;
  if (safeReps === 1) return load;
  return Math.round(load * (1 + safeReps / 30) * 10) / 10;
}

function formatPrNumber(value) {
  if (!Number.isFinite(value)) return "";
  return Number.isInteger(value) ? String(value) : String(value).replace(".", ",");
}

function getPrSourceLoad(pr) {
  return pr?.sourceLoad || (prTypes[pr?.prType || "load"]?.unit === "kg" ? pr?.rawValue || pr?.value : "");
}

function getPrSourceReps(pr) {
  return pr?.sourceReps || 1;
}

function getPrComparableValue(pr, prType) {
  const config = prTypes[prType] || prTypes.load;
  if (config.unit === "kg") {
    const load = numericLoad(getPrSourceLoad(pr));
    if (Number.isFinite(load)) return load;
  }
  return Number(pr?.value);
}

function comparePrRecords(a, b, prType) {
  const config = prTypes[prType] || prTypes.load;
  const aComparable = getPrComparableValue(a, prType);
  const bComparable = getPrComparableValue(b, prType);
  if (Number.isFinite(aComparable) && Number.isFinite(bComparable) && aComparable !== bComparable) {
    return config.direction === "lower" ? aComparable - bComparable : bComparable - aComparable;
  }
  const aValue = Number(a?.value);
  const bValue = Number(b?.value);
  return config.direction === "lower" ? aValue - bValue : bValue - aValue;
}

function isBetterPrRecord(candidate, existing, prType) {
  return comparePrRecords(candidate, existing, prType) < 0;
}

function recalculateStoredPrsFromResults() {
  if (!app.state) return;
  app.state.prs = recalculatePrRecordsFromResults(
    app.state.prs || [],
    app.state.results || [],
    app.state.workouts || [],
    app.state.movements || []
  );
}

function recalculatePrRecordsFromResults(existingPrs = [], results = [], workouts = [], movements = []) {
  const normalizedExisting = normalizePrRecords(existingPrs || []);
  const usedExistingIds = new Set();
  const derivedRecords = [];

  (results || []).forEach((result) => {
    const workout = findWorkoutForResultInList(result, workouts);
    const prRecord = buildPrRecordFromStrengthResult(result, workout, movements, normalizedExisting, usedExistingIds);
    if (prRecord) derivedRecords.push(prRecord);
  });

  if (!derivedRecords.length) {
    return normalizedExisting.filter(shouldPreservePrWithoutResult);
  }

  const derivedGroups = groupPrRecordsForRecalculation(derivedRecords);
  const recalculated = [];
  derivedGroups.forEach((items) => {
    const sorted = [...items].sort(comparePrRecordChronology);
    let best = null;
    sorted.forEach((record) => {
      const prType = record.prType || "load";
      if (!best || isBetterPrRecord(record, best, prType)) {
        recalculated.push(record);
        best = record;
      }
    });
  });

  const preserved = normalizedExisting.filter(
    (pr) => shouldPreservePrWithoutResult(pr) && !derivedRecords.some((record) => isSamePrGroup(pr, record))
  );
  return [...preserved, ...recalculated].sort(comparePrRecordChronology);
}

function findWorkoutForResultInList(result, workouts = []) {
  if (!result) return null;
  const resultDate = getResultWorkoutDateFromList(result, workouts);
  return (workouts || []).find(
    (workout) => workout.id === result.workoutId || (resultDate && workout.date === resultDate)
  ) || null;
}

function getResultWorkoutDateFromList(result, workouts = []) {
  if (!result) return "";
  const workout = (workouts || []).find((entry) => entry.id === result.workoutId);
  const idDate = workout?.date || getWorkoutDateFromId(result.workoutId);
  return idDate || result.workoutDate || result.date || "";
}

function buildPrRecordFromStrengthResult(result, workout, movements = [], existingPrs = [], usedExistingIds = new Set()) {
  if (!result || !workout || !hasStrengthResult(result)) return null;
  if (getEffectiveStrengthScoreType(workout) === "quality") return null;
  const sourcePrType = result.prType || workout.prType || "load";
  const sourceConfig = prTypes[sourcePrType] || prTypes.load;
  const prType = sourceConfig.unit === "kg" ? "one_rm" : sourcePrType;
  const config = prTypes[prType] || prTypes.load;
  const candidate = getStrengthPrCandidate(result, workout, movements);
  const value = parsePrValue(candidate.rawValue, prType);
  if (!candidate.movement || !candidate.rawValue || !Number.isFinite(value) || value <= 0) return null;

  const movementEntry = findMovementInCatalog(candidate.movement, movements);
  const canonicalMovement = movementEntry?.name || String(candidate.movement || "").trim();
  const movementId = String(candidate.movementId || movementEntry?.id || result.strengthMovementId || workout.movementId || "");
  const date = getResultWorkoutDateFromList(result, [workout]);
  const reusablePr = findReusablePrForResult(existingPrs, usedExistingIds, {
    userId: result.userId,
    movement: canonicalMovement,
    movementId,
    prType,
    sourceResultId: result.id || "",
    workoutId: result.workoutId || workout.id || "",
    date: date || workout.date || "",
  });
  if (reusablePr?.id) usedExistingIds.add(reusablePr.id);

  return {
    id: reusablePr?.id || uniqueId("pr"),
    userId: result.userId,
    movement: canonicalMovement,
    movementId,
    prType,
    value,
    rawValue: candidate.rawValue,
    unit: config.unit,
    estimated: Boolean(candidate.estimated),
    sourceLoad: candidate.sourceLoad || candidate.rawValue,
    sourceReps: candidate.sourceReps || repsFromPrType(sourcePrType),
    date: date || workout.date || "",
    workoutId: result.workoutId || workout.id || "",
    sourceResultId: result.id || "",
  };
}

function findReusablePrForResult(existingPrs = [], usedExistingIds = new Set(), target = {}) {
  const available = (existingPrs || []).filter((pr) => !usedExistingIds.has(pr.id) && isSamePrGroup(pr, target));
  return (
    available.find((pr) => target.sourceResultId && pr.sourceResultId === target.sourceResultId) ||
    available.find((pr) => target.workoutId && pr.workoutId === target.workoutId && pr.date === target.date) ||
    available.find((pr) => pr.date === target.date) ||
    null
  );
}

function groupPrRecordsForRecalculation(prs = []) {
  const groups = new Map();
  prs.forEach((pr) => {
    const key = buildPrRecalculationGroupKey(pr);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(pr);
  });
  return groups;
}

function buildPrRecalculationGroupKey(pr = {}) {
  return [
    pr.userId || "",
    movementNameKey(pr.movement) || String(pr.movementId || ""),
    pr.prType || "load",
  ].join("|");
}

function isSamePrGroup(first = {}, second = {}) {
  if (first.userId !== second.userId) return false;
  if ((first.prType || "load") !== (second.prType || "load")) return false;
  const firstMovementId = String(first.movementId || "");
  const secondMovementId = String(second.movementId || "");
  if (firstMovementId && secondMovementId && firstMovementId === secondMovementId) return true;
  return movementNameKey(first.movement) === movementNameKey(second.movement);
}

function shouldPreservePrWithoutResult(pr = {}) {
  return !pr.sourceResultId && !pr.workoutId;
}

function comparePrRecordChronology(a, b) {
  const aTime = new Date(a?.date || a?.createdAt || 0).getTime();
  const bTime = new Date(b?.date || b?.createdAt || 0).getTime();
  if (Number.isFinite(aTime) && Number.isFinite(bTime) && aTime !== bTime) return aTime - bTime;
  return String(a?.id || "").localeCompare(String(b?.id || ""));
}

function maybeUpdatePr(userId, movement, rawValue, workout, sourceResultId = "", candidate = {}) {
  const originalPrType = workout.prType || "load";
  const originalConfig = prTypes[originalPrType] || prTypes.load;
  const prType = originalConfig.unit === "kg" ? "one_rm" : originalPrType;
  const config = prTypes[prType] || prTypes.load;
  const value = parsePrValue(rawValue, prType);
  const movementEntry = movement ? ensureMovementCatalogEntry(movement) : null;
  const canonicalMovement = movementEntry?.name || String(movement || "").trim();
  const movementKey = movementNameKey(canonicalMovement);
  const movementId = String(candidate.movementId || movementEntry?.id || workout.movementId || "");
  const legacyLinkedPrs = sourceResultId
    ? app.state.prs.filter(
        (pr) =>
          !pr.sourceResultId &&
          pr.userId === userId &&
          pr.date === workout.date &&
          ((movementId && pr.movementId === movementId) || movementNameKey(pr.movement) === movementKey) &&
          (pr.prType || "load") === prType
      )
    : [];
  const linkedPr = (sourceResultId ? app.state.prs.find((pr) => pr.sourceResultId === sourceResultId) : null) || legacyLinkedPrs[0];
  const linkedPrIds = new Set([linkedPr?.id, ...legacyLinkedPrs.map((pr) => pr.id)].filter(Boolean));
  if (!movement || !rawValue || !Number.isFinite(value) || value <= 0) {
    if (linkedPr) removePr(linkedPr.id);
    legacyLinkedPrs.forEach((pr) => removePr(pr.id));
    return;
  }
  const existing = getBestPr(userId, canonicalMovement, prType, {
    movementId,
    excludeSourceResultId: sourceResultId,
    excludePrIds: linkedPrIds,
  });

  const nextPr = {
      id: linkedPr?.id || uniqueId("pr"),
      userId,
      movement: canonicalMovement,
      movementId,
      prType,
      value,
      rawValue,
      unit: config.unit,
      estimated: Boolean(candidate.estimated),
      sourceLoad: candidate.sourceLoad || rawValue,
      sourceReps: candidate.sourceReps || repsFromPrType(originalPrType),
      date: workout.date,
      workoutId: workout.id,
      sourceResultId,
    };
  if (!existing || isBetterPrRecord(nextPr, existing, prType)) {
    if (linkedPr) {
      Object.assign(linkedPr, nextPr);
    } else {
      app.state.prs.push(nextPr);
    }
    const now = new Date().toISOString();
    upsertFeedEntry({
      id: uniqueId("f"),
      type: "pr",
      mode: "pr",
      resultId: sourceResultId,
      sourceResultId,
      prId: nextPr.id,
      userId,
      workoutId: workout.id,
      text: `novo PR ${candidate.estimated ? "1RM estimado" : config.label} no ${canonicalMovement}: ${formatPrValue({
        value,
        rawValue,
        unit: config.unit,
        prType,
      })}`,
      createdAt: now,
      updatedAt: now,
      reactions: createEmptyReactions(),
    });
    legacyLinkedPrs
      .filter((pr) => pr.id !== linkedPr?.id)
      .forEach((pr) => removePr(pr.id));
  } else if (linkedPr) {
    removePr(linkedPr.id);
    legacyLinkedPrs.forEach((pr) => removePr(pr.id));
  }
  dedupePrsForUserDate(userId, workout.date);
}

function getBestPr(userId, movement, prType, options = {}) {
  const movementId = String(options.movementId || "");
  const movementKey = movementNameKey(movement);
  const prs = app.state.prs.filter(
    (pr) =>
      pr.userId === userId &&
      ((movementId && pr.movementId === movementId) || movementNameKey(pr.movement) === movementKey) &&
      (pr.prType || "load") === prType &&
      (!options.excludeSourceResultId || pr.sourceResultId !== options.excludeSourceResultId) &&
      (!options.excludePrIds || !options.excludePrIds.has(pr.id))
  );
  return prs.sort((a, b) => comparePrRecords(a, b, prType))[0];
}

function removePr(prId) {
  app.state.prs = app.state.prs.filter((pr) => pr.id !== prId);
}

function dedupePrsForUserDate(userId, date) {
  const groups = new Map();
  app.state.prs.forEach((pr) => {
    if (pr.userId !== userId || pr.date !== date) return;
    const key = `${pr.userId}|${pr.date}|${pr.movementId || movementNameKey(pr.movement)}|${pr.prType || "load"}`;
    const current = groups.get(key);
    if (!current || isBetterPrRecord(pr, current, pr.prType || "load")) {
      groups.set(key, pr);
    }
  });
  const keepIds = new Set([...groups.values()].map((pr) => pr.id));
  app.state.prs = app.state.prs.filter((pr) => {
    if (pr.userId !== userId || pr.date !== date) return true;
    const key = `${pr.userId}|${pr.date}|${pr.movementId || movementNameKey(pr.movement)}|${pr.prType || "load"}`;
    return keepIds.has(pr.id) || !groups.has(key);
  });
}

function isBetterPr(value, existingValue, prType) {
  const config = prTypes[prType] || prTypes.load;
  return config.direction === "lower" ? value < Number(existingValue) : value > Number(existingValue);
}

function parsePrValue(rawValue, prType) {
  if (!rawValue) return NaN;
  if (prType === "benchmark_time") return parseTimeScore(rawValue);
  return numericLoad(rawValue);
}

function formatPrValue(pr) {
  const prType = pr.prType || "load";
  const config = prTypes[prType] || prTypes.load;
  if (pr.rawValue) {
    return `${pr.rawValue}${config.unit && config.unit !== "tempo" && config.unit !== "score" ? ` ${config.unit}` : ""}`;
  }
  if (config.unit === "tempo") return secondsToTime(pr.value);
  return `${pr.value}${config.unit && config.unit !== "score" ? ` ${config.unit}` : ""}`;
}

function formatPrSourceValue(pr) {
  const prType = pr?.prType || "load";
  const config = prTypes[prType] || prTypes.load;
  if (config.unit !== "kg") return "";
  const sourceLoad = numericLoad(getPrSourceLoad(pr));
  if (!Number.isFinite(sourceLoad)) return "";
  const reps = Number(getPrSourceReps(pr)) || 1;
  const repLabel = reps === 1 ? "Rep" : "Reps";
  return `${formatPrNumber(reps)} ${repLabel} @ ${formatLoadNumber(sourceLoad)} kg`;
}

function formatLoadNumber(value) {
  const load = Number(value);
  if (!Number.isFinite(load)) return "";
  return load.toLocaleString("pt-PT", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

function toggleClass(classId, ended) {
  if (!requireManage()) return;
  const classEntry = app.state.classes.find((item) => item.id === classId);
  if (!classEntry) return;
  const workout = getWorkout(classEntry.date);
  classEntry.ended = ended;
  let message = ended ? "Aula marcada como terminada." : "Aula reaberta.";
  if (ended) {
    classEntry.endedAt = new Date().toISOString();
    app.state.feed.unshift({
      id: uniqueId("f"),
      type: "class",
      userId: getCurrentUser()?.id || "coach",
      workoutId: workout?.id,
      text: `terminou a aula das ${classEntry.time}`,
      createdAt: new Date().toISOString(),
      reactions: createEmptyReactions(),
    });
    if (areAllWorkoutClassesEnded(workout)) {
      if (workout) workout.classesUnlocked = true;
      message = "Todas as aulas terminaram. Treino desbloqueado para todos.";
    }
  } else {
    classEntry.endedAt = "";
    if (workout?.classesUnlocked) {
      workout.classesUnlocked = false;
      message = "Aula reaberta. Treino voltou a seguir a hora/PIN de desbloqueio.";
    }
  }
  if (!commitState(message)) return;
  flushSharedStateNow();
  render();
}

async function login() {
  if (shouldUseSupabaseAuth()) {
    await loginWithSupabaseAuth();
    return;
  }
  loginWithLocalPassword();
}

function loginWithLocalPassword() {
  if (isOnlineSyncPending()) {
    toast("Ainda estou a carregar as contas online. Espera uns segundos e tenta outra vez.");
    return;
  }
  const loginName = normalizeLoginName(valueOf("loginName"));
  const password = valueOf("loginPassword");
  const user = getUserByLoginName(loginName);
  if (!user && hasOnlineSyncFailed()) {
    toast("Nao consegui carregar as contas online neste dispositivo.");
    return;
  }
  if (!user || String(user.password || "") !== password) {
    toast("Dados de login incorretos.");
    return;
  }
  if (!isUserActive(user)) {
    toast("Conta desativada. Fala com o Admin.");
    return;
  }
  startSessionForUser(user);
}

async function loginWithSupabaseAuth() {
  if (isOnlineSyncPending()) {
    toast("Ainda estou a carregar as contas online. Espera uns segundos e tenta outra vez.");
    return;
  }
  const loginName = normalizeLoginName(valueOf("loginName"));
  const password = valueOf("loginPassword");
  if (!loginName || !password) {
    toast("Escreve o login e a password.");
    return;
  }
  const client = getSupabaseAuthClient();
  if (!client) {
    toast("Supabase Auth não está disponível neste dispositivo.");
    return;
  }
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: getAuthEmailForLogin(loginName),
      password,
    });
    if (error) throw error;
    const authUser = data?.user;
    if (!authUser) throw new Error("auth-user-missing");
    const profile = await fetchAuthProfile(authUser);
    const user = upsertLocalUserFromAuthProfile(profile, authUser, loginName);
    if (!isUserActive(user)) {
      await client.auth.signOut?.();
      toast("Conta desativada. Fala com o Admin.");
      return;
    }
    startSessionForUser(user);
  } catch (error) {
    toast("Dados de login incorretos.");
  }
}

function getSupabaseAuthClient() {
  if (!shouldUseSupabaseAuth()) return null;
  if (app.online.client) return app.online.client;
  if (typeof window === "undefined" || !window.supabase?.createClient) return null;
  if (!APP_CONFIG.supabaseUrl || !APP_CONFIG.supabaseAnonKey) return null;
  app.online.client = window.supabase.createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseAnonKey);
  return app.online.client;
}

function getAuthEmailForLogin(loginName) {
  const user = getUserByLoginName(loginName);
  if (user?.email) return user.email;
  if (String(loginName || "").includes("@")) return loginName;
  return `${loginName}@hpbox.local`;
}

async function fetchAuthProfile(authUser) {
  const client = getSupabaseAuthClient();
  if (!client?.from) return authProfileFromMetadata(authUser);
  const { data, error } = await client
    .from("profiles")
    .select("id, login_name, display_name, role, gender, email, phone, active, deleted_at")
    .eq("id", authUser.id)
    .maybeSingle();
  if (error) throw error;
  if (data) return data;
  const fallbackProfile = authProfileFromMetadata(authUser);
  await upsertOwnAuthProfile(fallbackProfile);
  return fallbackProfile;
}

function authProfileFromMetadata(authUser) {
  const metadata = authUser?.user_metadata || {};
  return {
    id: authUser?.id || "",
    login_name: normalizeLoginName(metadata.login_name || authUser?.email?.split("@")[0] || ""),
    display_name: metadata.display_name || metadata.name || authUser?.email || "Atleta",
    role: "athlete",
    gender: normalizeGender(metadata.gender || "-"),
    email: authUser?.email || "",
    phone: metadata.phone || "",
    active: true,
    deleted_at: "",
  };
}

async function upsertOwnAuthProfile(profile) {
  const client = getSupabaseAuthClient();
  if (!client?.from || !profile?.id) return false;
  const { error } = await client
    .from("profiles")
    .upsert(
      {
        id: profile.id,
        login_name: normalizeLoginName(profile.login_name || profile.email?.split("@")[0] || profile.id),
        display_name: profile.display_name || profile.email || "Atleta",
        role: "athlete",
        gender: normalizeGender(profile.gender || "F"),
        email: profile.email || "",
        phone: profile.phone || "",
        active: true,
      },
      { onConflict: "id", ignoreDuplicates: true }
    );
  if (error) throw error;
  return true;
}

function upsertLocalUserFromAuthProfile(profile, authUser, fallbackLoginName = "") {
  const role = isValidUserRole(profile?.role) ? profile.role : "athlete";
  const id = profile?.id || authUser?.id || uniqueAthleteId(profile?.display_name || fallbackLoginName || "atleta");
  const loginName = normalizeLoginName(profile?.login_name || fallbackLoginName || authUser?.email?.split("@")[0] || id);
  const nextUser = {
    id,
    name: profile?.display_name || authUser?.user_metadata?.display_name || authUser?.email || "Atleta",
    loginName,
    role,
    gender: role === "athlete" ? normalizeGender(profile?.gender || authUser?.user_metadata?.gender || "-") : "-",
    classTime: "-",
    email: profile?.email || authUser?.email || "",
    phone: profile?.phone || authUser?.user_metadata?.phone || "",
    active: profile?.active !== false && !profile?.deleted_at,
    authUserId: authUser?.id || id,
  };
  const existingIndex = app.state.users.findIndex(
    (user) => user.id === id || normalizeLoginName(user.loginName || user.id) === loginName
  );
  if (existingIndex >= 0) {
    app.state.users[existingIndex] = { ...app.state.users[existingIndex], ...nextUser };
    return app.state.users[existingIndex];
  }
  app.state.users.push(nextUser);
  return nextUser;
}

function resetEntryNavigationToToday() {
  if (!app.state || !getSessionUser()) return false;
  const today = isoDate(new Date());
  let changed = false;
  if (app.state.selectedDate !== today) {
    app.state.selectedDate = today;
    changed = true;
  }
  if (app.state.activeView !== "today") {
    app.state.activeView = "today";
    changed = true;
  }
  return changed;
}

function startSessionForUser(user) {
  app.state.sessionUserId = user.id;
  app.state.currentRole = user.role;
  if (user.role === "athlete") {
    app.state.currentUserId = user.id;
  } else {
    app.state.currentStaffId = user.id;
  }
  app.state.selectedDate = isoDate(new Date());
  app.state.activeView = "today";
  const interactionNotice = markInteractionNotificationsAsRead(user);
  saveState();
  toast(
    interactionNotice ? `Bem-vindo, ${user.name}. ${interactionNotice}` : `Bem-vindo, ${user.name}.`,
    interactionNotice ? 6200 : 2400
  );
  render();
}

async function registerAthlete() {
  const name = valueOf("registerName");
  const loginName = normalizeLoginName(valueOf("registerLoginName"));
  const password = valueOf("registerPassword");
  const passwordConfirm = valueOf("registerPasswordConfirm");
  const email = valueOf("registerEmail");
  const phone = valueOf("registerPhone");
  const gender = normalizeGender(valueOf("registerGender"));

  if (!name) {
    toast("Escreve o teu nome.");
    return;
  }
  if (!loginName) {
    toast("Escolhe o nome de login.");
    return;
  }
  if (!requireOnlineAccountWriteReady()) return;
  if (isLoginNameTaken(loginName)) {
    toast("Esse nome de login já está em uso.");
    return;
  }
  if (!password) {
    toast("Define uma password.");
    return;
  }
  if (password !== passwordConfirm) {
    toast("As passwords não coincidem.");
    return;
  }

  if (shouldUseSupabaseAuth()) {
    await registerAthleteWithSupabaseAuth({ name, loginName, password, email, phone, gender });
    return;
  }

  const previousState = cloneStateForRollback();
  const id = uniqueAthleteId(name);
  const user = {
    id,
    name,
    loginName,
    role: "athlete",
    gender,
    classTime: "-",
    password,
    email,
    phone,
    selfRegistered: true,
    active: true,
    createdAt: new Date().toISOString(),
  };
  app.state.users.push(user);
  app.state.sessionUserId = user.id;
  app.state.currentRole = "athlete";
  app.state.currentUserId = user.id;
  app.state.activeView = "today";
  app.state.selectedDate = isoDate(new Date());
  if (!(await commitAccountState("Conta criada.", "Nao consegui guardar a conta na base online. Tenta novamente."))) {
    restoreStateAfterFailedAccountSave(previousState);
    render();
    return;
  }
  render();
}

async function registerAthleteWithSupabaseAuth({ name, loginName, password, email, phone, gender }) {
  if (!email) {
    toast("No modo seguro, o email é obrigatório para criar conta e recuperar password.");
    return;
  }
  const client = getSupabaseAuthClient();
  if (!client) {
    toast("Supabase Auth não está disponível neste dispositivo.");
    return;
  }
  try {
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: {
          login_name: loginName,
          display_name: name,
          role: "athlete",
          gender,
          phone,
        },
      },
    });
    if (error) throw error;
    if (!data?.session || !data?.user) {
      toast("Conta criada. Confirma o email antes de entrar.");
      return;
    }
    const user = upsertLocalUserFromAuthProfile(authProfileFromMetadata(data.user), data.user, loginName);
    app.state.activeView = "today";
    app.state.selectedDate = isoDate(new Date());
    if (!(await commitAccountState("Conta criada.", "Nao consegui guardar a conta na base online. Tenta novamente."))) {
      return;
    }
    startSessionForUser(user);
  } catch (error) {
    toast("Não consegui criar a conta no Supabase Auth. Confirma se o email/login já existe.");
  }
}

function logout() {
  app.state.sessionUserId = "";
  if (shouldUseSupabaseAuth()) {
    getSupabaseAuthClient()?.auth?.signOut?.();
  }
  saveState();
  render();
}

function bookClass(classId) {
  const user = getSessionUser();
  const classEntry = app.state.classes.find((item) => item.id === classId);
  if (!user || user.role !== "athlete" || !classEntry) return;
  const status = getBookingStatus(classEntry, user.id);
  if (!status.canBook) {
    toast(status.toast || "Ainda não podes reservar esta aula.");
    return;
  }
  getClassesForDate(classEntry.date).forEach((item) => {
    item.attendees = (item.attendees || []).filter((id) => id !== user.id);
    item.present = (item.present || []).filter((id) => id !== user.id);
    item.absent = (item.absent || []).filter((id) => id !== user.id);
  });
  classEntry.attendees = [...new Set([...(classEntry.attendees || []), user.id])];
  app.state.selectedDate = classEntry.date;
  if (!commitState(`Aula das ${classEntry.time} reservada.`)) return;
  render();
}

async function changeOwnPassword() {
  const user = getSessionUser();

  if (!user) {
    toast("Inicia sessao para mudar a password.");
    return;
  }

  if (shouldUseSupabaseAuth()) {
    toast("Esta app esta em modo Supabase Auth. A mudança de password tem de usar Supabase Auth.");
    return;
  }

  const currentPassword = window.prompt("Password atual:");
  if (currentPassword === null) return;

  if (String(user.password || "") !== String(currentPassword)) {
    toast("Password atual incorreta.");
    return;
  }

  const newPasswordRaw = window.prompt("Nova password:");
  if (newPasswordRaw === null) return;

  const newPassword = String(newPasswordRaw || "").trim();

  if (newPassword.length < 4) {
    toast("A nova password deve ter pelo menos 4 caracteres.");
    return;
  }

  if (newPassword === String(user.password || "")) {
    toast("A nova password tem de ser diferente da atual.");
    return;
  }

  const confirmPasswordRaw = window.prompt("Confirmar nova password:");
  if (confirmPasswordRaw === null) return;

  const confirmPassword = String(confirmPasswordRaw || "").trim();

  if (newPassword !== confirmPassword) {
    toast("As passwords nao coincidem.");
    return;
  }

  const previousState = cloneStateForRollback();
  const targetUser = app.state.users.find((item) => item.id === user.id);

  if (!targetUser) {
    toast("Nao encontrei a tua conta.");
    return;
  }

  targetUser.password = newPassword;

  const saved = await commitAccountState(
    "Password alterada.",
    "Nao consegui guardar a nova password na base online. Tenta novamente."
  );

  if (!saved) {
    restoreStateAfterFailedAccountSave(previousState);
    render();
    return;
  }

  render();
}

function cancelClass(classId) {
  const user = getSessionUser();
  const classEntry = app.state.classes.find((item) => item.id === classId);
  if (!user || user.role !== "athlete" || !classEntry) return;
  const status = getBookingStatus(classEntry, user.id);
  if (!status.canCancel) {
    toast(status.toast || "Já não podes cancelar esta reserva.");
    return;
  }
  classEntry.attendees = (classEntry.attendees || []).filter((id) => id !== user.id);
  classEntry.present = (classEntry.present || []).filter((id) => id !== user.id);
  classEntry.absent = (classEntry.absent || []).filter((id) => id !== user.id);
  if (!commitState(`Reserva das ${classEntry.time} cancelada.`)) return;
  render();
}

function addAthleteToClass(classId, selectId) {
  if (!requireManage()) return;
  const classEntry = app.state.classes.find((item) => item.id === classId);
  const athleteId = valueOf(selectId);
  const athlete = getUser(athleteId);
  if (!classEntry || !athlete || athlete.role !== "athlete") {
    toast("Escolhe um atleta.");
    return;
  }
  const existingClass = getBookedClass(classEntry.date, athlete.id);
  if (existingClass && existingClass.id !== classEntry.id) {
    toast(`${athlete.name} já tem reserva neste dia.`);
    return;
  }
  classEntry.attendees = [...new Set([...(classEntry.attendees || []), athlete.id])];
  classEntry.present = (classEntry.present || []).filter((id) => id !== athlete.id);
  classEntry.absent = (classEntry.absent || []).filter((id) => id !== athlete.id);
  app.state.expandedClassRosterId = classEntry.id;
  saveState();
  toast(`${athlete.name} adicionado à aula das ${classEntry.time}.`);
  render();
}

function toggleClassType(classId) {
  if (!requireAdmin("Apenas Admin pode alterar o tipo de aula.")) return;
  const classEntry = app.state.classes.find((item) => item.id === classId);
  if (!classEntry) return;
  classEntry.classType = normalizeClassType(classEntry.classType) === "hyrox" ? "cross" : "hyrox";
  saveState();
  toast(`Aula marcada como ${getClassTypeLabel(classEntry.classType)}.`);
  render();
}

function toggleClassTimeEditor(classId) {
  if (!requireAdmin("Apenas Admin pode alterar horários.")) return;
  const editors = document.querySelectorAll("[data-class-time-editor]");
  editors.forEach((editor) => {
    if (editor.dataset.classTimeEditor === String(classId)) editor.hidden = !editor.hidden;
    else editor.hidden = true;
  });
}

function saveClassTime(classId) {
  if (!requireAdmin("Apenas Admin pode alterar horários.")) return;
  const entry = app.state.classes.find((item) => item.id === classId);
  if (!entry) return;
  const input = [...document.querySelectorAll("[data-class-time-input]")]
    .find((field) => field.dataset.classTimeInput === String(classId));
  const durationInput = [...document.querySelectorAll("[data-class-duration-input]")]
    .find((field) => field.dataset.classDurationInput === String(classId));
  const newTime = String(input?.value || "").trim();
  const duration = Number(durationInput?.value);
  if (!isValidTimeOfDay(newTime)) {
    toast("Introduz uma hora válida.");
    return;
  }
  if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
    toast("A duração tem de ser um número de minutos válido.");
    return;
  }
  if (app.state.classes.some((other) =>
    other.id !== entry.id && other.date === entry.date && other.time === newTime &&
    !isClassDeletedForDate(other.date, other.time))) {
    toast("Já existe outra aula neste dia à hora escolhida.");
    return;
  }
  const previousTime = entry.time;
  const previousDuration = getClassDuration(entry);
  if (newTime === previousTime && duration === previousDuration) {
    toast("O horário não foi alterado.");
    return;
  }
  const hasAttendees = [entry.attendees, entry.present, entry.absent]
    .some((items) => Array.isArray(items) && items.length > 0);
  if (newTime !== previousTime && hasAttendees &&
      !window.confirm("Esta aula já tem inscrições ou presenças. Alterar a hora preserva esses registos, mas modifica o PIN. Continuar?")) return;

  entry.time = newTime;
  entry.duration = duration;
  entry.endTime = addMinutesToTime(newTime, duration);
  if (newTime !== previousTime) {
    entry.accessCode = createClassAccessCode(entry);
    // Do not leave a deleted-class marker at the new slot. The original ID stays
    // stable so attendance, bookings and references keep pointing at this class.
    clearDeletedClassMarker(entry.date, newTime);
  }
  entry.updatedAt = new Date().toISOString();
  if (!commitState("Horário atualizado.")) return;
  render();
}

function addClass() {
  if (!requireAdmin("Apenas Admin pode criar aulas.")) return;
  const date = valueOf("newClassDate") || app.state.selectedDate || getTodayWorkout().date;
  const time = valueOf("newClassTime");
  const duration = Number(valueOf("newClassDuration") || 60);
  const classType = normalizeClassType(valueOf("newClassType"));
  const repeatFuture = isChecked("newClassRepeatFuture");
  if (!isValidIsoDate(date)) {
    toast("Escolhe uma data válida.");
    return;
  }
  if (!time) {
    toast("Escolhe a hora da aula.");
    return;
  }
  if (!isValidTimeOfDay(time)) {
    toast("Escolhe uma hora de aula valida.");
    return;
  }
  if (!Number.isFinite(duration) || duration <= 0) {
    toast("Define uma duração válida.");
    return;
  }
  if (!getWorkout(date)) {
    toast("Cria a programacao desse dia antes de adicionar aulas.");
    return;
  }
  const targetDates = [date, ...(repeatFuture ? getFutureSameWeekdayDates(date) : [])];
  const missingDates = targetDates.filter((targetDate) => !classExists(targetDate, time));
  if (!missingDates.length) {
    toast("Já existe uma aula nesse dia e hora.");
    return;
  }

  const datesWithHiddenClass = missingDates.filter((targetDate) =>
    app.state.classes.some((classEntry) => classEntry.date === targetDate && classEntry.time === time)
  );
  const datesToCreate = missingDates.filter((targetDate) => !datesWithHiddenClass.includes(targetDate));
  missingDates.forEach((targetDate) => clearDeletedClassMarker(targetDate, time));
  app.state.classes.push(
    ...datesToCreate.map((targetDate) =>
      createClassEntry(targetDate, time, duration, { custom: true, recurring: repeatFuture, classType })
    )
  );
  app.state.selectedDate = date;
  app.state.activeAdminTab = "classes";
  const futureCount = missingDates.filter((targetDate) => targetDate > date).length;
  if (!commitState(
    futureCount
      ? `Aula adicionada e repetida em ${futureCount} semana${futureCount === 1 ? "" : "s"} seguinte${futureCount === 1 ? "" : "s"}.`
      : "Aula adicionada."
  )) return;
  render();
}

function deleteClass(classId) {
  if (!requireAdmin("Apenas Admin pode apagar aulas.")) return;
  const classEntry = app.state.classes.find((item) => item.id === classId);
  if (!classEntry) return;
  const ok = window.confirm(`Remover a aula das ${classEntry.time} em ${formatDateShort(classEntry.date)}?`);
  if (!ok) return;
  markClassDeletedForDate(classEntry.date, classEntry.time);
  app.state.classes = app.state.classes.filter((item) => item.id !== classId);
  if (!commitState("Aula removida.")) return;
  render();
}

function toggleAttendance(classId, userId) {
  if (!requireManage()) return;
  const classEntry = app.state.classes.find((item) => item.id === classId);
  if (!classEntry) return;
  const nextStatus = (classEntry.present || []).includes(userId) ? "clear" : "present";
  setAttendance(classId, userId, nextStatus);
}

function setAttendance(classId, userId, status) {
  if (!requireManage()) return;
  const classEntry = app.state.classes.find((item) => item.id === classId);
  if (!classEntry) return;
  classEntry.attendees = classEntry.attendees || [];
  classEntry.present = classEntry.present || [];
  classEntry.absent = classEntry.absent || [];
  if (!classEntry.attendees.includes(userId)) {
    classEntry.attendees.push(userId);
  }
  classEntry.present = classEntry.present.filter((id) => id !== userId);
  classEntry.absent = classEntry.absent.filter((id) => id !== userId);
  if (status === "present") {
    classEntry.present.push(userId);
  }
  if (status === "absent") {
    classEntry.absent.push(userId);
  }
  app.state.expandedClassRosterId = classId;
  if (!saveState()) return;
  render();
}

function addAthlete() {
  addUser();
}

function togglePersonEditor(userId) {
  if (!canAdmin()) return;
  app.state.expandedPersonId = app.state.expandedPersonId === userId ? "" : userId;
  saveState();
  render();
}

async function savePerson(userId) {
  if (!canAdmin()) {
    toast("Apenas Admin pode alterar pessoas.");
    return;
  }
  if (!requireOnlineAccountWriteReady()) return;
  const user = getUser(userId);
  if (!user) return;
  const previousState = cloneStateForRollback();
  const safeId = domSafeId(user.id);
  const role = valueOf(`personRole-${safeId}`) || user.role;
  const active = valueOf(`personActive-${safeId}`) !== "inactive";
  const name = valueOf(`personName-${safeId}`);
  const loginName = normalizeLoginName(valueOf(`personLogin-${safeId}`));
  const password = valueOf(`personPassword-${safeId}`);
  const email = valueOf(`personEmail-${safeId}`);
  const phone = valueOf(`personPhone-${safeId}`);
  const gender = normalizeGender(valueOf(`personGender-${safeId}`));
  if (!isValidUserRole(role)) {
    toast("Escolhe um acesso valido.");
    return;
  }
  if (user.id === app.state.sessionUserId && !active) {
    toast("Nao podes desativar a tua propria conta.");
    return;
  }
  if (user.id === app.state.sessionUserId && role !== "admin") {
    toast("Nao podes retirar o teu proprio acesso Admin.");
    return;
  }
  if (wouldLeaveNoActiveAdmin(user.id, role, active)) {
    toast("Tem de existir pelo menos um Admin ativo.");
    return;
  }
  if (!name) {
    toast("Escreve o nome.");
    return;
  }
  if (!loginName) {
    toast("Define o nome de login.");
    return;
  }
  if (isLoginNameTaken(loginName, user.id)) {
    toast("Esse nome de login já está em uso.");
    return;
  }
  user.name = name;
  user.loginName = loginName;
  user.role = role;
  user.active = active;
  if (password) user.password = password;
  user.email = email;
  user.phone = phone;
  user.gender = role === "athlete" ? gender : "-";
  syncSelectedUsersAfterPeopleChange();
  if (!(await commitAccountState("Pessoa atualizada.", "Nao consegui guardar a alteracao na base online. Tenta novamente."))) {
    restoreStateAfterFailedAccountSave(previousState);
    render();
    return;
  }
  render();
}

async function deletePerson(userId) {
  if (!canAdmin()) {
    toast("Apenas Admin pode apagar pessoas.");
    return;
  }
  if (!requireOnlineAccountWriteReady()) return;
  const user = getUser(userId);
  if (!user) return;
  if (user.id === app.state.sessionUserId) {
    toast("Nao podes apagar a tua propria conta.");
    return;
  }
  if (wouldLeaveNoActiveAdmin(user.id, "", false)) {
    toast("Tem de existir pelo menos um Admin ativo.");
    return;
  }
  const ok = window.confirm(`Apagar a conta de ${user.name}? Esta acao remove tambem resultados, PRs, comentarios e reservas.`);
  if (!ok) return;
  const previousState = cloneStateForRollback();
  app.state.deletedUsers = mergeDeletedUserMarkers(app.state.deletedUsers, [{
    userId: user.id,
    deletedAt: new Date().toISOString(),
  }]);
  app.state.users = app.state.users.filter((item) => item.id !== user.id);
  removeUserData(user.id);
  app.state.expandedPersonId = "";
  syncSelectedUsersAfterPeopleChange();
  if (!(await commitAccountState("Conta apagada.", "Nao consegui guardar a remocao na base online. Tenta novamente."))) {
    restoreStateAfterFailedAccountSave(previousState);
    render();
    return;
  }
  render();
}

async function addUser() {
  if (!canAdmin()) {
    toast("Apenas Admin pode criar pessoas.");
    return;
  }
  if (!requireOnlineAccountWriteReady()) return;
  const role = valueOf("newUserRole") || "athlete";
  const name = valueOf("newUserName");
  const loginName = normalizeLoginName(valueOf("newUserLoginName"));
  const password = valueOf("newUserPassword");
  const email = valueOf("newUserEmail");
  const phone = valueOf("newUserPhone");
  const gender = normalizeGender(valueOf("newUserGender"));
  if (!name) {
    toast("Escreve o nome.");
    return;
  }
  if (!loginName) {
    toast("Define o nome de login.");
    return;
  }
  if (isLoginNameTaken(loginName)) {
    toast("Esse nome de login já está em uso.");
    return;
  }
  if (!password) {
    toast("Define uma password inicial.");
    return;
  }
  if (!isValidUserRole(role)) {
    toast("Escolhe um acesso valido.");
    return;
  }
  const previousState = cloneStateForRollback();
  const id = uniqueAthleteId(name);
  app.state.users.push({ id, name, loginName, role, gender: role === "athlete" ? gender : "-", classTime: "-", password, email, phone, active: true });
  if (role === "athlete") {
    app.state.currentUserId = id;
  } else {
    app.state.currentStaffId = id;
  }
  if (!(await commitAccountState(
    role === "athlete" ? "Atleta adicionado." : "Staff adicionado.",
    "Nao consegui guardar a nova conta na base online. Tenta novamente."
  ))) {
    restoreStateAfterFailedAccountSave(previousState);
    render();
    return;
  }
  render();
}

function setWorkoutUnlock(value, workoutId = "") {
  if (!requireManage()) return;
  const workout = app.state.workouts.find((item) => item.id === workoutId) || getWorkout(app.state.selectedDate) || getTodayWorkout();
  workout.forceUnlocked = value;
  workout.updatedAt = new Date().toISOString();
  app.state.selectedDate = workout.date;
  if (!commitState(value ? "Treino desbloqueado para atletas." : "Treino voltou a ficar bloqueado.")) return;
  render();
}

function generateMasterPin(workoutId) {
  if (!requireManage()) return;
  const workout = app.state.workouts.find((item) => item.id === workoutId) || getWorkout(app.state.selectedDate) || getTodayWorkout();
  const userId = valueOf("masterPinAthlete") || getAthletes()[0]?.id;
  if (!workout || !userId) {
    toast("Escolhe um atleta para gerar PIN.");
    return;
  }
  const previousState = cloneStateForRollback();
  const code = createMasterPinCode(workout.date, userId);
  app.state.masterPins = app.state.masterPins || [];
  app.state.masterPins.push({
    id: uniqueId("mp"),
    workoutId: workout.id,
    date: workout.date,
    userId,
    code,
    used: false,
    createdBy: getCurrentUser()?.id || "",
    createdAt: new Date().toISOString(),
  });
  if (!commitState()) {
    restoreStateAfterFailedAccountSave(previousState);
    return;
  }
  flushSharedStateNow();
  toast(`PIN master gerado: ${code}`);
  render();
}

function unlockWorkoutWithCode(date) {
  const user = getSessionUser();
  const code = normalizeAccessCode(valueOf("workoutAccessCodeInput"));
  if (!user || user.role !== "athlete") {
    toast("Inicia sessao como atleta para desbloquear o treino.");
    return;
  }
  if (!code) {
    toast("Escreve o código da aula.");
    return;
  }

  if (code.length === 6 && app.online.enabled && app.online.client && !app.online.loading) {
    return loadRemoteState({ background: false }).then(() => unlockWorkoutWithCodeFromState(date, code));
  }
  return unlockWorkoutWithCodeFromState(date, code);
}

function unlockWorkoutWithCodeFromState(date, code) {
  const workout = getWorkout(date) || getWorkout(app.state.selectedDate) || getTodayWorkout();
  const user = getSessionUser();
  if (!user || user.role !== "athlete") {
    toast("Inicia sessao como atleta para desbloquear o treino.");
    return;
  }
  if (!workout) {
    toast("Não encontrei treino para este dia.");
    return;
  }

  const masterPin = getMasterPinForAthleteCode(user.id, code);
  if (masterPin) {
    if (masterPin.used) {
      toast("Este PIN master já foi usado.");
      return;
    }
    const masterWorkout = getWorkoutForMasterPin(masterPin);
    if (!masterWorkout) {
      toast("Não encontrei o treino deste PIN master.");
      return;
    }
    const previousState = cloneStateForRollback();
    masterPin.used = true;
    masterPin.usedAt = new Date().toISOString();
    masterPin.updatedAt = masterPin.usedAt;
    masterPin.usedBy = user.id;
    if (!unlockWorkoutForUser(masterWorkout, user, { method: "master-pin", masterPinId: masterPin.id })) {
      restoreStateAfterFailedAccountSave(previousState);
      return;
    }
    flushSharedStateNow();
    toast(`Treino desbloqueado com PIN master para ${formatDateShort(masterWorkout.date)}.`);
    render();
    return;
  }

  const matchingMasterPin = getMasterPinByCode(code);
  if (matchingMasterPin?.used) {
    toast("Este PIN master já foi usado.");
    return;
  }
  if (matchingMasterPin && getMasterPinUserId(matchingMasterPin) !== user.id) {
    toast("Este PIN master foi gerado para outro atleta.");
    return;
  }

  const classEntry = getClassForAccessCode(workout, code);
  if (!classEntry) {
    toast("Este código não pertence às aulas deste dia.");
    return;
  }
  const status = getClassAccessStatus(classEntry);
  if (!status.active) {
    toast(status.message);
    return;
  }
  app.state.selectedDate = workout.date;
  app.state.workoutUnlocks = app.state.workoutUnlocks || [];
  const exists = userHasWorkoutUnlock(user.id, workout);
  if (!exists) {
    app.state.workoutUnlocks.push({
      id: createWorkoutUnlockId(user.id, workout),
      workoutId: workout.id,
      workoutDate: workout.date,
      date: workout.date,
      userId: user.id,
      classId: classEntry.id,
      createdAt: new Date().toISOString(),
      method: "class-pin",
    });
  }
  if (!commitState("Treino desbloqueado.")) return;
  render();
}

function unlockWorkoutForUser(workout, user, meta = {}) {
  app.state.selectedDate = workout.date;
  app.state.workoutUnlocks = app.state.workoutUnlocks || [];
  const exists = userHasWorkoutUnlock(user.id, workout);
  if (!exists) {
    app.state.workoutUnlocks.push({
      id: createWorkoutUnlockId(user.id, workout),
      workoutId: workout.id,
      workoutDate: workout.date,
      date: workout.date,
      userId: user.id,
      createdAt: new Date().toISOString(),
      ...meta,
    });
  }
  return saveState();
}

function toggleFeedBoost(feedId) {
  const item = app.state.feed.find((entry) => entry.id === feedId);
  if (!item) return;
  if (!toggleBoost(item)) return;
  render();
}

function toggleResultBoost(resultId, mode = "metcon") {
  const result = app.state.results.find((entry) => entry.id === resultId);
  if (!result) return;
  const reactionMode = normalizeResultReactionMode(mode);
  const user = getCurrentUser();
  if (!user) {
    toast("Inicia sessão para dar Boost.");
    return;
  }
  const reactionsByMode = normalizeResultReactionModes(result);
  const alreadyGiven = hasBoostFrom(reactionsByMode[reactionMode], user.id);
  const nextReactions = getToggledBoostReactions(reactionsByMode[reactionMode]);
  if (!nextReactions) return;
  const previous = result.reactionsByMode;
  const previousNotifications = app.state.notifications;
  result.reactionsByMode = { ...reactionsByMode, [reactionMode]: nextReactions };
  if (!alreadyGiven) addResultInteractionNotification(result, user, "boost", reactionMode);
  if (!saveState()) {
    result.reactionsByMode = previous;
    app.state.notifications = previousNotifications;
    return;
  }
  flushSharedStateNow();
  render();
}

function toggleBoost(record) {
  const nextReactions = getToggledBoostReactions(record.reactions);
  if (!nextReactions) return false;
  const previous = record.reactions;
  record.reactions = nextReactions;
  if (saveState()) return true;
  record.reactions = previous;
  return false;
}

function getToggledBoostReactions(reactions) {
  const user = getCurrentUser();
  if (!user) {
    toast("Inicia sessão para dar Boost.");
    return null;
  }
  const normalized = normalizeReactions(reactions);
  const alreadyGiven = normalized.boostBy.includes(user.id);
  normalized.boostBy = alreadyGiven
    ? normalized.boostBy.filter((userId) => userId !== user.id)
    : [...normalized.boostBy, user.id];
  return normalized;
}

function addResultComment(resultId, inputId, mode = "metcon") {
  const result = app.state.results.find((entry) => entry.id === resultId);
  const user = getCurrentUser();
  const text = valueOf(inputId);
  if (!result || !user) return;
  if (!text) {
    toast("Escreve um comentário.");
    return;
  }
  const previousComments = result.comments;
  const previousNotifications = app.state.notifications;
  result.comments = normalizeResultComments(result.comments);
  result.comments.push({
    id: uniqueId("comment"),
    mode,
    userId: user.id,
    authorRole: user.role || "athlete",
    text: text.slice(0, 180),
    createdAt: new Date().toISOString(),
  });
  addResultInteractionNotification(result, user, "comment", mode);
  app.state.expandedResultCommentsKey = getResultCommentKey(resultId, mode);
  if (!saveState()) {
    result.comments = previousComments;
    app.state.notifications = previousNotifications;
    return;
  }
  flushSharedStateNow();
  toast("Comentário adicionado.");
  render();
}

function resetDemo() {
  if (!canAdmin()) {
    toast("Apenas Admin pode repor a demo.");
    return;
  }
  const ok = window.confirm("Repor a demo e apagar dados guardados neste navegador?");
  if (!ok) return;
  localStorage.removeItem(STORAGE_KEY);
  app.state = createSeedState();
  saveState();
  toast("Demo reposta.");
  render();
}

function getAccess(workout) {
  if (!workout) {
    return { unlocked: false, shortLabel: "Sem treino", longLabel: "Não há treino selecionado." };
  }
  if (canManage()) {
    return { unlocked: true, shortLabel: "Staff vê tudo", longLabel: "Coach e admin veem a programação completa." };
  }
  if (!workout.published) {
    return {
      unlocked: false,
      shortLabel: "Rascunho",
      longLabel: "Este treino ainda não foi publicado pelo coach.",
    };
  }
  if (workout.forceUnlocked) {
    return {
      unlocked: true,
      shortLabel: "Desbloqueado pelo coach",
      longLabel: "O coach libertou este treino manualmente.",
    };
  }
  const user = getCurrentUser();
  if (user?.role === "athlete" && userHasWorkoutUnlock(user.id, workout)) {
    return {
      unlocked: true,
      shortLabel: "Desbloqueado com código",
      longLabel: "Este treino foi desbloqueado com o código da aula.",
    };
  }
  if (workout.classesUnlocked || areAllWorkoutClassesEnded(workout)) {
    return {
      unlocked: true,
      shortLabel: "Aulas terminadas",
      longLabel: "Todas as aulas deste dia foram terminadas pelo coach. O treino está disponível para todos os atletas.",
    };
  }
  const now = new Date();
  const unlockAt = localDateTime(workout.date, workout.unlockTime);
  if (now >= unlockAt) {
    return {
      unlocked: true,
      shortLabel: `Aberto desde ${workout.unlockTime}`,
      longLabel: `O treino está disponível desde as ${workout.unlockTime}.`,
    };
  }

  const classEntry = getAthleteClass(workout.date, user);
  if (SHOW_CLASS_FEATURES && classEntry) {
    const classEndsAt = localDateTime(workout.date, classEntry.endTime);
    const hasAttendance = (classEntry.present || []).includes(user.id);
    const hasAbsence = (classEntry.absent || []).includes(user.id);
    if (hasAttendance && (classEntry.ended || now >= classEndsAt)) {
      return {
        unlocked: true,
        shortLabel: "Aberto após aula",
        longLabel: "O treino ficou disponível porque a tua presença foi marcada e a aula já terminou.",
      };
    }
    if (hasAbsence) {
      return {
        unlocked: false,
        shortLabel: "Falta marcada",
        longLabel: `A tua falta foi marcada na aula das ${classEntry.time}. O treino abre às ${workout.unlockTime}.`,
      };
    }
    if (!hasAttendance) {
      return {
        unlocked: false,
        shortLabel: "Presença por confirmar",
        longLabel: `O treino abre após a tua presença ser marcada na aula das ${classEntry.time}, ou às ${workout.unlockTime}.`,
      };
    }
    return {
      unlocked: false,
      shortLabel: `Fecha até ${classEntry.endTime}`,
      longLabel: `A tua presença já está marcada. O treino fica disponível quando a aula das ${classEntry.time} terminar, ou às ${workout.unlockTime}.`,
    };
  }

  return {
    unlocked: false,
    ...getLockedAccessCopy(workout),
  };
}

function getSortedLeaderboard(workout, mode = "metcon") {
  const rows = getResultsForWorkout(workout.id).filter((result) =>
    mode === "strength" ? Boolean(getStrengthRankingScore(result, workout)) : Boolean(getMetconScore(result))
  );
  const type = mode === "strength" ? getEffectiveStrengthScoreType(workout) : workout.scoreType;
  return rows.sort((a, b) => {
    const left = getLeaderboardSortValue(a, workout, mode);
    const right = getLeaderboardSortValue(b, workout, mode);
    if (type === "time") return left - right;
    return right - left;
  });
}

function getLeaderboardSortValue(result, workout, mode) {
  const type = mode === "strength" ? getEffectiveStrengthScoreType(workout) : workout.scoreType;
  return mode === "strength" ? getStrengthSortValue(result, type) : scoreValue(getMetconScore(result), type);
}

function getMetconScore(result) {
  const score = result.metconScore || result.score || "";
  return isDnfScore(score) ? formatDnfScore(score) : score;
}

function getMetconDetail(result) {
  const level = result.metconLevel || result.level || "RX";
  const notes = result.metconNotes || result.notes || "";
  return [level, notes].filter(Boolean).join(" · ");
}

function getStrengthScore(result, workout) {
  if (usesStrengthSetLoadEntry(workout)) {
    const currentRows = getStrengthComplexRows(workout, result);
    const bestLoad = getComplexResultBestLoad(result, currentRows);
    return formatComplexStrengthScore(currentRows, bestLoad);
  }
  if (result.strengthScore) return result.strengthScore;
  if (result.strengthLoad || result.load) return `${result.strengthLoad || result.load} kg`;
  if (result.prRawValue) {
    const prConfig = prTypes[result.prType || workout?.prType || "load"] || prTypes.load;
    return formatScoreWithUnit(result.prRawValue, prConfig.unit);
  }
  if (getEffectiveStrengthScoreType(workout) === "quality" && result.strengthNotes) return "Qualidade concluída";
  return "";
}

function getStrengthRankingScore(result, workout) {
  const type = getEffectiveStrengthScoreType(workout);
  if (type === "quality") return "";
  const prConfig = prTypes[result.prType || workout?.prType || "load"] || prTypes.load;
  const rawPrValue = result.prRawValue || result.strengthLoad || result.load || "";
  if (usesStrengthSetLoadEntry(workout)) {
    const bestLoad = getComplexResultBestLoad(result);
    return bestLoad ? formatScoreWithUnit(bestLoad, "kg") : "";
  }
  if ((type === "load" || type === "reps" || type === "time" || type === "score") && rawPrValue) {
    return formatScoreWithUnit(rawPrValue, prConfig.unit);
  }
  return getStrengthScore(result, workout);
}

function getStrengthDetail(result, workout) {
  const movement = result.strengthMovement || workout.movement;
  const notes = result.strengthNotes || "";
  const prLabel = prTypes[result.prType || workout.prType || "load"]?.label || "";
  const rawPrValue = result.prRawValue || result.strengthLoad || result.load || "";
  const prValue = rawPrValue ? `${prLabel}: ${rawPrValue}` : "";
  const complexSummary = usesStrengthSetLoadEntry(workout) ? getComplexSetsSummary(getStrengthComplexRows(workout, result)) : "";
  return [movement, prValue, complexSummary, notes].filter(Boolean).join(" · ");
}

function getStrengthSortValue(result, type) {
  if (normalizeComplexSets(result?.strengthSets).length) {
    const bestLoad = getComplexResultBestLoad(result);
    const value = Number(String(bestLoad || "").replace(",", ".").replace(/[^\d.]/g, ""));
    if (Number.isFinite(value)) return value;
  }
  if (result.prRawValue || result.strengthLoad || result.load) {
    const rawValue = result.prRawValue || result.strengthLoad || result.load;
    if (type === "time") return scoreValue(rawValue, "time");
    if (type === "rounds") return scoreValue(rawValue, "rounds");
    const value = numericLoad(rawValue);
    if (Number.isFinite(value)) return value;
  }
  return scoreValue(getStrengthScore(result, null), type);
}

function getComplexSetsSummary(sets) {
  const normalized = normalizeComplexSets(sets);
  if (!normalized.length) return "";
  const completed = normalized.filter((row) => row.status === "done").length;
  const failed = normalized.filter((row) => row.status === "failed").length;
  return `${completed}/${normalized.length} sets completos${failed ? `, ${failed} falhado${failed > 1 ? "s" : ""}` : ""}`;
}

function formatScoreWithUnit(value, unit) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (unit === "kg" && !/\bkg\b/i.test(raw)) return `${raw} kg`;
  if (unit === "reps" && !/\breps?\b/i.test(raw)) return `${raw} reps`;
  return raw;
}

function getVisibleFeed() {
  return app.state.feed
    .filter((item) => {
      const workout = app.state.workouts.find((entry) => entry.id === item.workoutId);
      if (!workout) return true;
      return getAccess(workout).unlocked;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function dedupeResultRecords(results) {
  return dedupeResultRecordsWithIdMap(results).records;
}

function dedupeResultRecordsWithIdMap(results) {
  const groups = new Map();
  (results || []).forEach((result) => {
    const key = buildResultGroupKey(result);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(result);
  });

  const idMap = new Map();
  const records = [...groups.values()].map((items) => {
    if (items.length === 1) return items[0];
    const merged = mergeResultRecords(items);
    items.forEach((item) => {
      if (item.id && item.id !== merged.id) idMap.set(item.id, merged.id);
    });
    return merged;
  });

  return { records, idMap };
}

function buildResultGroupKey(result) {
  const resultDate = result?.workoutDate || getWorkoutDateFromId(result?.workoutId) || "";
  const workoutKey = result?.workoutId || resultDate || "";
  if (isTeamResult(result)) return [normalizeResultTeamMode(result.teamMode, result.teamUserIds), getResultTeamUserIds(result).sort().join("+"), workoutKey].join("|");
  return [result?.userId || "", workoutKey].join("|");
}

function mergeResultRecords(records) {
  const sorted = [...records].sort((a, b) => resultTimestamp(a) - resultTimestamp(b));
  const latest = sorted[sorted.length - 1];
  const merged = {
    ...latest,
    comments: [],
    reactionsByMode: createEmptyResultReactionModes(),
  };

  sorted.forEach((result) => {
    if (result.workoutId) merged.workoutId = result.workoutId;
    if (result.workoutDate) merged.workoutDate = result.workoutDate;
    if (hasStrengthResult(result)) copyResultFields(merged, result, [
      "strengthScore",
      "strengthLoad",
      "load",
      "prType",
      "prRawValue",
      "strengthMovement",
      "strengthNotes",
      "strengthSets",
    ]);
    if (hasMetconResult(result)) copyResultFields(merged, result, [
      "teamMode",
      "teamUserIds",
      "createdBy",
      "metconScore",
      "score",
      "metconLevel",
      "level",
      "metconNotes",
      "notes",
    ]);
    merged.reactionsByMode = mergeResultReactionModes(merged.reactionsByMode, normalizeResultReactionModes(result));
    merged.comments = mergeComments(merged.comments, result.comments);
  });

  merged.id = latest.id;
  merged.createdAt = latest.createdAt || merged.createdAt;
  return merged;
}

function resultTimestamp(result) {
  const timestamp = new Date(result?.updatedAt || result?.createdAt || 0).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function hasStrengthResult(result) {
  return Boolean(
    result?.strengthScore ||
      result?.strengthLoad ||
      result?.load ||
      result?.prRawValue ||
      normalizeComplexSets(result?.strengthSets).some((row) => row.load || row.reps || row.movement)
  );
}

function hasMetconResult(result) {
  return Boolean(result?.metconScore || result?.score);
}

function copyResultFields(target, source, fields) {
  fields.forEach((field) => {
    if (Array.isArray(source[field])) {
      if (source[field].length) target[field] = source[field];
      return;
    }
    if (source[field] !== undefined && source[field] !== null && source[field] !== "") {
      target[field] = source[field];
    }
  });
}

function mergeReactions(current = {}, next = {}) {
  const first = normalizeReactions(current);
  const second = normalizeReactions(next);
  return {
    legacyBoost: Math.max(first.legacyBoost, second.legacyBoost),
    boostBy: [...new Set([...first.boostBy, ...second.boostBy])],
  };
}

function createEmptyReactions() {
  return { legacyBoost: 0, boostBy: [] };
}

function createEmptyResultReactionModes() {
  return { strength: createEmptyReactions(), metcon: createEmptyReactions() };
}

function normalizeResultReactionMode(mode) {
  return mode === "strength" ? "strength" : "metcon";
}

function normalizeResultReactionModes(result) {
  const source = result?.reactionsByMode;
  if (source && typeof source === "object") {
    return {
      strength: normalizeReactions(source.strength),
      metcon: normalizeReactions(source.metcon),
    };
  }
  return {
    strength: createEmptyReactions(),
    metcon: normalizeReactions(result?.reactions),
  };
}

function mergeResultReactionModes(current, next) {
  const first = normalizeResultReactionModes({ reactionsByMode: current });
  const second = normalizeResultReactionModes({ reactionsByMode: next });
  return {
    strength: mergeReactions(first.strength, second.strength),
    metcon: mergeReactions(first.metcon, second.metcon),
  };
}

function getResultReactions(result, mode) {
  return normalizeResultReactionModes(result)[normalizeResultReactionMode(mode)];
}

function normalizeReactions(reactions) {
  const source = reactions && typeof reactions === "object" ? reactions : {};
  const boostBy = [
    ...new Set(
      (Array.isArray(source.boostBy) ? source.boostBy : Array.isArray(source.kudosBy) ? source.kudosBy : [])
        .map((userId) => String(userId || "").trim())
        .filter(Boolean)
    ),
  ];
  const numericValue = (value) => Math.max(0, Math.floor(Number(value) || 0));
  const hasExplicitLegacyBoost = Object.prototype.hasOwnProperty.call(source, "legacyBoost") || Object.prototype.hasOwnProperty.call(source, "legacyKudos");
  const hasBoostTotal = Object.prototype.hasOwnProperty.call(source, "boost") || Object.prototype.hasOwnProperty.call(source, "kudos");
  const legacyBoost = hasExplicitLegacyBoost
    ? numericValue(source.legacyBoost ?? source.legacyKudos)
    : hasBoostTotal
      ? Math.max(0, numericValue(source.boost ?? source.kudos) - boostBy.length)
      : numericValue(source.like) + numericValue(source.parabens) + numericValue(source.forca);
  return { legacyBoost, boostBy };
}

function getBoostCount(reactions) {
  const normalized = normalizeReactions(reactions);
  return normalized.legacyBoost + normalized.boostBy.length;
}

function hasBoostFrom(reactions, userId) {
  if (!userId) return false;
  return normalizeReactions(reactions).boostBy.includes(userId);
}

function mergeComments(current = [], next = []) {
  const comments = new Map();
  [...normalizeResultComments(current), ...normalizeResultComments(next)].forEach((comment) => {
    comments.set(comment.id || uniqueId("comment"), comment);
  });
  return [...comments.values()].sort((a, b) => resultTimestamp(a) - resultTimestamp(b));
}

function syncPrSourceResultIds(prs, idMap) {
  if (!idMap?.size) return;
  prs.forEach((pr) => {
    if (idMap.has(pr.sourceResultId)) pr.sourceResultId = idMap.get(pr.sourceResultId);
  });
}

function dedupeStoredResults() {
  const resultDedupe = dedupeResultRecordsWithIdMap(app.state.results || []);
  app.state.results = resultDedupe.records;
  syncPrSourceResultIds(app.state.prs || [], resultDedupe.idMap);
}

function getResultsForWorkout(workoutId) {
  const workout = app.state.workouts.find((entry) => entry.id === workoutId);
  if (app.state.currentRole === "athlete" && workout && !getAccess(workout).unlocked) return [];
  const workoutDate = workout?.date || getWorkoutDateFromId(workoutId);
  return dedupeResultRecords(app.state.results.filter((result) => isResultForWorkout(result, workoutId, workoutDate)));
}

function getResultsForUser(userId) {
  return app.state.results.filter((result) => result.userId === userId || getResultTeamUserIds(result).includes(userId));
}

function getWorkoutForResult(result) {
  const resultDate = getResultWorkoutDate(result);
  return app.state.workouts.find(
    (workout) => workout.id === result.workoutId || (resultDate && workout.date === resultDate)
  );
}

function isResultForWorkout(result, workoutId, workoutDate) {
  if (!result) return false;
  if (workoutId && result.workoutId === workoutId) return true;
  if (workoutId && result.workoutId) return false;
  const resultDate = getResultWorkoutDate(result);
  return Boolean(workoutDate && resultDate && resultDate === workoutDate);
}

function getResultWorkoutDate(result, workouts = app.state?.workouts || []) {
  if (!result) return "";
  const workout = workouts.find((entry) => entry.id === result.workoutId);
  const idDate = workout?.date || getWorkoutDateFromId(result.workoutId);
  return idDate || result.workoutDate || "";
}

function getWorkoutDateFromId(workoutId) {
  const match = String(workoutId || "").match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : "";
}

function getResultComments(result, mode = "") {
  const comments = normalizeResultComments(result.comments);
  if (!mode) return comments;
  return comments.filter((comment) => comment.mode === mode);
}

function normalizeResultComments(comments) {
  if (!Array.isArray(comments)) return [];
  return comments.map((comment) => ({
    ...comment,
    mode: comment.mode === "strength" || comment.mode === "metcon" ? comment.mode : "metcon",
    authorRole: comment.authorRole || getUser(comment.userId)?.role || "athlete",
  }));
}

function normalizeNotifications(notifications) {
  if (!Array.isArray(notifications)) return [];
  const seen = new Set();
  return notifications
    .map((notification) => ({
      id: String(notification?.id || "").trim(),
      userId: String(notification?.userId || "").trim(),
      actorId: String(notification?.actorId || "").trim(),
      actorName: String(notification?.actorName || "").trim().slice(0, 80),
      type: notification?.type === "comment" ? "comment" : "boost",
      resultId: String(notification?.resultId || "").trim(),
      mode: normalizeResultReactionMode(notification?.mode),
      createdAt: String(notification?.createdAt || "").trim(),
      readAt: String(notification?.readAt || "").trim(),
    }))
    .filter((notification) => {
      if (!notification.id || !notification.userId || seen.has(notification.id)) return false;
      seen.add(notification.id);
      return true;
    });
}

function addResultInteractionNotification(result, actor, type, mode) {
  const recipientId = String(result?.userId || "").trim();
  if (!recipientId || !actor?.id || recipientId === actor.id) return;
  app.state.notifications = normalizeNotifications(app.state.notifications || []);
  app.state.notifications.push({
    id: uniqueId("notification"),
    userId: recipientId,
    actorId: actor.id,
    actorName: actor.name || "Membro da box",
    type: type === "comment" ? "comment" : "boost",
    resultId: result.id,
    mode: normalizeResultReactionMode(mode),
    createdAt: new Date().toISOString(),
    readAt: "",
  });
}

function markInteractionNotificationsAsRead(user) {
  if (!user || user.role !== "athlete") return "";
  const unread = normalizeNotifications(app.state.notifications || [])
    .filter((notification) => notification.userId === user.id && !notification.readAt)
    .sort((first, second) => String(second.createdAt).localeCompare(String(first.createdAt)));
  if (!unread.length) return "";

  const readIds = new Set(unread.map((notification) => notification.id));
  const readAt = new Date().toISOString();
  app.state.notifications = normalizeNotifications(app.state.notifications || []).map((notification) =>
    readIds.has(notification.id) ? { ...notification, readAt } : notification
  );

  const preview = unread
    .slice(0, 2)
    .map((notification) => {
      const actor = notification.actorName || getUser(notification.actorId)?.name || "Um membro da box";
      const target = notification.mode === "strength" ? "força" : "WOD";
      return notification.type === "comment"
        ? `${actor} comentou o teu resultado de ${target}.`
        : `${actor} deu Boost ao teu resultado de ${target}.`;
    })
    .join(" ");
  const countLabel = unread.length === 1 ? "nova interação" : "novas interações";
  const remaining = unread.length > 2 ? " Vê o ranking para mais detalhes." : "";
  return `Tens ${unread.length} ${countLabel}. ${preview}${remaining}`;
}

function getResultCommentKey(resultId, mode) {
  return `${resultId}-${mode || "metcon"}`;
}

function getUserWorkoutResult(workout, user, options = {}) {
  if (!workout || !user) return null;
  if (options.mode === "strength") return getUserStrengthResult(workout, user);
  if (options.mode === "metcon") return getUserMetconResult(workout, user);
  return getUserStrengthResult(workout, user) || getUserMetconResult(workout, user);
}

function getUserStrengthResult(workout, user) {
  if (!workout || !user) return null;
  return (
    app.state.results.find(
      (result) =>
        result.userId === user.id &&
        !isTeamResult(result) &&
        isResultForWorkout(result, workout.id, workout.date)
    ) || null
  );
}

function getUserMetconResult(workout, user) {
  if (!workout || !user) return null;
  return (
    app.state.results.find(
      (result) =>
        hasMetconResult(result) &&
        isResultForWorkout(result, workout.id, workout.date) &&
        (result.userId === user.id || getResultTeamUserIds(result).includes(user.id))
    ) || null
  );
}

function getWorkout(date) {
  return app.state.workouts.find((workout) => workout.date === date);
}

function getWorkoutAccessCode(workout) {
  if (!workout.accessCode) {
    workout.accessCode = createWorkoutAccessCode(workout.date);
  }
  return normalizeAccessCode(workout.accessCode);
}

function getClassAccessCode(classEntry) {
  if (!classEntry.accessCode) {
    classEntry.accessCode = createClassAccessCode(classEntry);
  }
  return normalizeAccessCode(classEntry.accessCode);
}

function createWorkoutAccessCode(date) {
  const digits = String(date || "")
    .replace(/\D/g, "")
    .split("")
    .reduce((total, digit, index) => total + Number(digit) * (index + 3), 0);
  return String((digits * 73 + 419) % 10000).padStart(4, "0");
}

function createClassAccessCode(classEntry) {
  const seed = `${classEntry.date || ""}-${classEntry.time || ""}-${classEntry.endTime || ""}-${classEntry.id || ""}`;
  let hash = 23;
  String(seed).split("").forEach((char) => {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  });
  return String((hash % 9000) + 1000);
}

function createMasterPinCode(date, userId) {
  return String(secureRandomInt(900000) + 100000);
}

function secureRandomInt(max) {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi?.getRandomValues) {
    const values = new Uint32Array(1);
    cryptoApi.getRandomValues(values);
    return values[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function normalizeAccessCode(value) {
  return String(value || "").replace(/\D/g, "").slice(0, 6);
}

function getClassAccessStatus(classEntry, now = new Date()) {
  const opensAt = getClassAccessOpensAt(classEntry);
  const expiresAt = getClassAccessExpiresAt(classEntry);
  if (now < opensAt) {
    return {
      active: false,
      chip: "gold",
      label: `${formatTimeOnly(opensAt)}`,
      message: `Este PIN só fica válido às ${formatTimeOnly(opensAt)}.`,
    };
  }
  if (now <= expiresAt) {
    return {
      active: true,
      chip: "green",
      label: `Até ${formatTimeOnly(expiresAt)}`,
      message: `PIN válido até ${formatTimeOnly(expiresAt)}.`,
    };
  }
  return {
    active: false,
    chip: "",
    label: `Expirado`,
    message: `Este PIN expirou às ${formatTimeOnly(expiresAt)}.`,
  };
}

function getClassAccessWindowLabel(classEntry) {
  return `PIN válido das ${formatTimeOnly(getClassAccessOpensAt(classEntry))} às ${formatTimeOnly(getClassAccessExpiresAt(classEntry))}`;
}

function getClassAccessWindows(workout) {
  return getClassesForDate(workout.date)
    .map((classEntry) => ({
      classEntry,
      opensAt: getClassAccessOpensAt(classEntry),
      expiresAt: getClassAccessExpiresAt(classEntry),
    }))
    .sort((a, b) => a.opensAt - b.opensAt);
}

function getLockedAccessCopy(workout, now = new Date()) {
  if (SHOW_CLASS_FEATURES) {
    return {
      shortLabel: `Abre às ${workout.unlockTime}`,
      longLabel: `Marca uma aula para este dia ou espera pelas ${workout.unlockTime}.`,
    };
  }
  if (SHOW_STAFF_CLASS_TOOLS) {
    const windows = getClassAccessWindows(workout);
    const active = windows.find((item) => now >= item.opensAt && now <= item.expiresAt);
    if (active) {
      return {
        shortLabel: `PIN válido até ${formatTimeOnly(active.expiresAt)}`,
        longLabel: "Pede ao coach o código da tua aula para desbloquear o treino.",
      };
    }
    const next = windows.find((item) => now < item.opensAt);
    if (next) {
      return {
        shortLabel: `PIN às ${formatTimeOnly(next.opensAt)}`,
        longLabel: "Pede ao coach o código da tua aula para desbloquear o treino.",
      };
    }
    if (windows.length) {
      return {
        shortLabel: `Abertura geral às ${workout.unlockTime}`,
        longLabel: "O treino ainda não está disponível. Pede ao coach o código da tua aula quando estiveres na box.",
      };
    }
  }
  return {
    shortLabel: `Abre às ${workout.unlockTime}`,
    longLabel: "Pede ao coach o código da tua aula para desbloquear o treino.",
  };
}

function getClassAccessOpensAt(classEntry) {
  return localDateTime(classEntry.date, classEntry.time);
}

function getClassAccessExpiresAt(classEntry) {
  return new Date(localDateTime(classEntry.date, classEntry.endTime).getTime() + CLASS_CODE_GRACE_MINUTES * 60 * 1000);
}

function isClassAccessCodeActive(classEntry, now = new Date()) {
  return getClassAccessStatus(classEntry, now).active;
}

function getClassForAccessCode(workout, code) {
  return getClassesForDate(workout.date).find((classEntry) => getClassAccessCode(classEntry) === code) || null;
}

function getMasterPinsForWorkout(workout) {
  return (app.state.masterPins || [])
    .filter((pin) => pin.workoutId === workout.id || pin.date === workout.date)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function getMasterPinUserId(pin) {
  return pin.userId || pin.athleteId || "";
}

function getMasterPinForAthleteCode(userId, code) {
  return (app.state.masterPins || []).find(
    (pin) => getMasterPinUserId(pin) === userId && normalizeAccessCode(pin.code) === code
  );
}

function getMasterPinByCode(code) {
  return (app.state.masterPins || []).find((pin) => normalizeAccessCode(pin.code) === code);
}

function getWorkoutForMasterPin(pin) {
  return app.state.workouts.find((workout) => workout.id === pin.workoutId) || getWorkout(pin.date);
}

function getValidMasterPin(workout, userId, code) {
  return (app.state.masterPins || []).find(
    (pin) =>
      !pin.used &&
      getMasterPinUserId(pin) === userId &&
      (pin.workoutId === workout.id || pin.date === workout.date) &&
      normalizeAccessCode(pin.code) === code
  );
}

function getMasterPinForCode(workout, code) {
  return (app.state.masterPins || []).find(
    (pin) =>
      (pin.workoutId === workout.id || pin.date === workout.date) &&
      normalizeAccessCode(pin.code) === code
  );
}

function getWorkoutUnlockUserId(unlock = {}) {
  return unlock.userId || unlock.athleteId || "";
}

function getWorkoutUnlockDate(unlock = {}, workouts = app.state?.workouts || []) {
  const workoutId = unlock.workoutId || "";
  const workout = workouts.find((entry) => entry.id === workoutId);
  return unlock.workoutDate || unlock.date || workout?.date || getWorkoutDateFromId(workoutId) || "";
}

function createWorkoutUnlockId(userId, workout) {
  const key = workoutUnlockSyncKey({
    userId,
    workoutId: workout?.id || "",
    workoutDate: workout?.date || "",
    date: workout?.date || "",
  });
  const safeKey = normalizeSyncPart(key).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
  return `unlock-${safeKey || uniqueId("unlock")}`;
}

function normalizeWorkoutUnlocks(unlocks = [], workouts = app.state?.workouts || [], isKnownUser = () => true) {
  const normalized = [];
  const seen = new Set();
  (unlocks || []).forEach((unlock) => {
    if (!unlock || typeof unlock !== "object") return;
    const userId = getWorkoutUnlockUserId(unlock);
    if (!userId || !isKnownUser(userId)) return;
    const workoutId = unlock.workoutId || "";
    const workoutDate = getWorkoutUnlockDate(unlock, workouts);
    const key = workoutUnlockSyncKey({ ...unlock, userId, workoutId, workoutDate, date: workoutDate });
    if (!key || seen.has(key)) return;
    seen.add(key);
    normalized.push({
      ...unlock,
      id: unlock.id || createWorkoutUnlockId(userId, { id: workoutId, date: workoutDate }),
      userId,
      workoutId,
      workoutDate,
      date: workoutDate,
    });
  });
  return normalized;
}

function userHasWorkoutUnlock(userId, workoutRef, workoutDate = "") {
  const workout =
    workoutRef && typeof workoutRef === "object"
      ? workoutRef
      : app.state.workouts.find((entry) => entry.id === workoutRef);
  const workoutId = typeof workoutRef === "string" ? workoutRef : workout?.id || "";
  const targetDate = workout?.date || workoutDate || getWorkoutDateFromId(workoutId);
  return (app.state.workoutUnlocks || []).some((item) => {
    if (getWorkoutUnlockUserId(item) !== userId) return false;
    const itemDate = getWorkoutUnlockDate(item);
    return (workoutId && item.workoutId === workoutId) || (targetDate && itemDate === targetDate);
  });
}

function buildQrBits(seed) {
  let hash = 0;
  String(seed).split("").forEach((char) => {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  });
  return Array.from({ length: 49 }, (_, index) => {
    const row = Math.floor(index / 7);
    const col = index % 7;
    const corner =
      (row < 2 && col < 2) ||
      (row < 2 && col > 4) ||
      (row > 4 && col < 2);
    return corner || Boolean((hash >> ((index + row + col) % 24)) & 1);
  });
}

function getTodayWorkout() {
  const today = isoDate(new Date());
  return getWorkout(today) || app.state.workouts[0];
}

function getUser(id) {
  return app.state.users.find((user) => user.id === id);
}

function getUserByLoginName(loginName) {
  const normalized = normalizeLoginName(loginName);
  return app.state.users.find((user) => normalizeLoginName(user.loginName || user.id || user.name) === normalized);
}

function isLoginNameTaken(loginName, ignoreUserId = "") {
  const normalized = normalizeLoginName(loginName);
  return app.state.users.some(
    (user) => user.id !== ignoreUserId && normalizeLoginName(user.loginName || user.id || user.name) === normalized
  );
}

function getSessionUser() {
  const user = getUser(app.state.sessionUserId);
  return isUserActive(user) ? user : null;
}

function getCurrentUser() {
  const sessionUser = getSessionUser();
  if (sessionUser) return sessionUser;
  if (app.state.currentRole === "athlete") {
    const currentUser = getUser(app.state.currentUserId);
    return isUserActive(currentUser) && currentUser?.role === "athlete" ? currentUser : getAthletes()[0];
  }
  const currentStaff = getUser(app.state.currentStaffId);
  return isUserActive(currentStaff) && (currentStaff?.role === "coach" || currentStaff?.role === "admin")
    ? currentStaff
    : getStaffUsers()[0] || getUser("coach");
}

function getAthletes() {
  return getAllAthletes().filter(isUserActive);
}

function getStaffUsers() {
  return getAllStaffUsers().filter(isUserActive);
}

function getAllAthletes() {
  return app.state.users.filter((user) => user.role === "athlete");
}

function getAllStaffUsers() {
  return app.state.users.filter((user) => user.role === "coach" || user.role === "admin");
}

function isUserActive(user) {
  return user?.active !== false;
}

function isValidUserRole(role) {
  return ["athlete", "coach", "admin"].includes(role);
}

function wouldLeaveNoActiveAdmin(userId, nextRole, nextActive) {
  return (
    app.state.users.filter((user) => {
      if (user.id === userId) return nextRole === "admin" && nextActive;
      return user.role === "admin" && isUserActive(user);
    }).length < 1
  );
}

function syncSelectedUsersAfterPeopleChange() {
  const currentAthlete = getUser(app.state.currentUserId);
  const currentStaff = getUser(app.state.currentStaffId);
  if (!isUserActive(currentAthlete) || currentAthlete?.role !== "athlete") {
    app.state.currentUserId = getAthletes()[0]?.id || "";
  }
  if (!isUserActive(currentStaff) || (currentStaff?.role !== "coach" && currentStaff?.role !== "admin")) {
    app.state.currentStaffId = getStaffUsers()[0]?.id || "";
  }
  const sessionUser = getUser(app.state.sessionUserId);
  if (app.state.sessionUserId && !isUserActive(sessionUser)) {
    app.state.sessionUserId = "";
    app.state.currentRole = "athlete";
    app.state.activeView = "today";
  } else if (sessionUser) {
    app.state.currentRole = sessionUser.role;
  }
}

function removeUserData(userId) {
  app.state.results = (app.state.results || []).filter((result) => result.userId !== userId);
  app.state.results.forEach((result) => {
    result.comments = normalizeResultComments(result.comments).filter((comment) => comment.userId !== userId);
    const reactionsByMode = normalizeResultReactionModes(result);
    result.reactionsByMode = {
      strength: removeBoostFrom(reactionsByMode.strength, userId),
      metcon: removeBoostFrom(reactionsByMode.metcon, userId),
    };
  });
  app.state.prs = (app.state.prs || []).filter((pr) => pr.userId !== userId);
  app.state.feed = (app.state.feed || [])
    .filter((item) => item.userId !== userId)
    .map((item) => ({ ...item, reactions: removeBoostFrom(item.reactions, userId) }));
  app.state.notifications = normalizeNotifications(app.state.notifications || []).filter(
    (notification) => notification.userId !== userId && notification.actorId !== userId
  );
  (app.state.classes || []).forEach((classEntry) => {
    classEntry.attendees = (classEntry.attendees || []).filter((id) => id !== userId);
    classEntry.present = (classEntry.present || []).filter((id) => id !== userId);
    classEntry.absent = (classEntry.absent || []).filter((id) => id !== userId);
  });
  app.state.workoutUnlocks = (app.state.workoutUnlocks || []).filter((item) => getWorkoutUnlockUserId(item) !== userId);
  app.state.masterPins = (app.state.masterPins || []).filter(
    (pin) => getMasterPinUserId(pin) !== userId && pin.createdBy !== userId && pin.usedBy !== userId
  );
}

function removeBoostFrom(reactions, userId) {
  const normalized = normalizeReactions(reactions);
  return {
    ...normalized,
    boostBy: normalized.boostBy.filter((id) => id !== userId),
  };
}

function roleLabel(role) {
  if (role === "athlete") return "Atleta";
  if (role === "coach") return "Coach";
  if (role === "admin") return "Admin";
  return "Pessoa";
}

function renderGenderOptions(selectedGender) {
  const selected = normalizeGender(selectedGender);
  return genderOptions
    .map((option) => `<option value="${option.value}" ${selected === option.value ? "selected" : ""}>${option.label}</option>`)
    .join("");
}

function genderLabel(gender) {
  return genderOptions.find((option) => option.value === normalizeGender(gender))?.label || "Feminino";
}

function normalizeGender(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (raw === "m" || raw === "masculino" || raw === "homem" || raw === "male") return "M";
  return "F";
}

function isValidIsoDate(date) {
  const raw = String(date || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const parsed = new Date(`${raw}T12:00:00`);
  return !Number.isNaN(parsed.getTime()) && isoDate(parsed) === raw;
}

function normalizeLoginName(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, ".")
    .replace(/[^a-z0-9._-]+/g, "")
    .replace(/\.{2,}/g, ".")
    .replace(/^[._-]+|[._-]+$/g, "");
}

function classDeleteKey(date, time) {
  return `${String(date || "").trim()}|${String(time || "").trim()}`;
}

function normalizeDeletedUsers(entries = []) {
  const seen = new Set();
  if (!Array.isArray(entries)) return [];
  return entries
    .map((entry) => ({
      userId: String(entry?.userId || entry?.id || "").trim(),
      deletedAt: String(entry?.deletedAt || "").trim(),
    }))
    .filter((entry) => Boolean(entry.userId))
    .filter((entry) => {
      if (seen.has(entry.userId)) return false;
      seen.add(entry.userId);
      return true;
    });
}

function filterDeletedUsers(users = [], deletedUsers = []) {
  const deletedUserIds = new Set(normalizeDeletedUsers(deletedUsers).map((entry) => entry.userId));
  return (users || []).filter((user) => !deletedUserIds.has(String(user?.id || "")));
}

function normalizeDeletedWeeks(entries = []) {
  const byWeek = new Map();
  if (!Array.isArray(entries)) return [];
  entries.forEach((entry) => {
    const rawWeekStart = String(entry?.weekStart || entry?.date || "").trim();
    if (!isValidIsoDate(rawWeekStart)) return;
    const weekStart = isoDate(startOfWeek(new Date(`${rawWeekStart}T12:00:00`)));
    const normalized = {
      weekStart,
      deletedAt: String(entry?.deletedAt || "").trim(),
      restoredAt: String(entry?.restoredAt || "").trim(),
      updatedAt: String(entry?.updatedAt || entry?.deletedAt || entry?.restoredAt || "").trim(),
    };
    const existing = byWeek.get(weekStart);
    byWeek.set(weekStart, existing ? pickNewestRecord(existing, normalized) : normalized);
  });
  return [...byWeek.values()].sort((a, b) => a.weekStart.localeCompare(b.weekStart));
}

function normalizeDeletedFeed(entries = []) {
  const byKey = new Map();
  if (!Array.isArray(entries)) return [];
  entries.forEach((entry) => {
    const key = deletedFeedSyncKey(entry);
    if (!key) return;
    const normalized = {
      key,
      id: String(entry?.id || entry?.feedId || "").trim(),
      type: String(entry?.type || "").trim(),
      userId: String(entry?.userId || "").trim(),
      workoutId: String(entry?.workoutId || "").trim(),
      text: String(entry?.text || "").trim(),
      deletedAt: String(entry?.deletedAt || entry?.updatedAt || "").trim(),
      updatedAt: String(entry?.updatedAt || entry?.deletedAt || "").trim(),
    };
    const existing = byKey.get(key);
    byKey.set(key, existing ? pickNewestRecord(existing, normalized) : normalized);
  });
  return [...byKey.values()];
}

function mergeDeletedFeedMarkers(remoteRecords = [], localRecords = []) {
  const merged = new Map();
  [...normalizeDeletedFeed(remoteRecords), ...normalizeDeletedFeed(localRecords)].forEach((record) => {
    const key = deletedFeedSyncKey(record);
    if (!key) return;
    const existing = merged.get(key);
    merged.set(key, existing ? pickNewestRecord(existing, record) : record);
  });
  return [...merged.values()];
}

function filterDeletedFeedRecords(records = [], deletedFeed = []) {
  const markers = normalizeDeletedFeed(deletedFeed);
  if (!markers.length) return [...(records || [])];
  const deletedKeys = new Set(markers.map(deletedFeedSyncKey).filter(Boolean));
  const deletedIds = new Set(markers.map((entry) => String(entry.id || entry.feedId || "").trim()).filter(Boolean));
  return (records || []).filter((record) => {
    const id = String(record?.id || "").trim();
    return !deletedIds.has(id) && !deletedKeys.has(id) && !deletedKeys.has(feedSyncKey(record));
  });
}

function isDeletedWeekMarkerActive(marker = {}) {
  const deletedAt = String(marker.deletedAt || "").trim();
  const restoredAt = String(marker.restoredAt || "").trim();
  if (!deletedAt) return false;
  return !restoredAt || deletedAt >= restoredAt;
}

function isWeekDeleted(weekStartValue, deletedWeeks = app.state?.deletedWeeks || []) {
  const rawWeekStart = String(weekStartValue || "").trim();
  if (!isValidIsoDate(rawWeekStart)) return false;
  const weekStart = isoDate(startOfWeek(new Date(`${rawWeekStart}T12:00:00`)));
  return normalizeDeletedWeeks(deletedWeeks).some(
    (marker) => marker.weekStart === weekStart && isDeletedWeekMarkerActive(marker)
  );
}

function filterDeletedWeekRecords(records = [], deletedWeeks = [], getDate = (record) => record?.date) {
  const deletedWeekStarts = new Set(
    normalizeDeletedWeeks(deletedWeeks)
      .filter(isDeletedWeekMarkerActive)
      .map((marker) => marker.weekStart)
  );
  if (!deletedWeekStarts.size) return [...(records || [])];
  return (records || []).filter((record) => {
    const date = String(getDate(record) || "").trim();
    if (!isValidIsoDate(date)) return true;
    const weekStart = isoDate(startOfWeek(new Date(`${date}T12:00:00`)));
    return !deletedWeekStarts.has(weekStart);
  });
}

function updateDeletedWeekMarker(weekStartValue, changes = {}) {
  const rawWeekStart = String(weekStartValue || "").trim();
  if (!isValidIsoDate(rawWeekStart)) return;
  const weekStart = isoDate(startOfWeek(new Date(`${rawWeekStart}T12:00:00`)));
  const markers = normalizeDeletedWeeks(app.state.deletedWeeks || []);
  const index = markers.findIndex((marker) => marker.weekStart === weekStart);
  const current = index >= 0 ? markers[index] : { weekStart, deletedAt: "", restoredAt: "" };
  const next = { ...current, ...changes, weekStart };
  if (index >= 0) markers[index] = next;
  else markers.push(next);
  app.state.deletedWeeks = normalizeDeletedWeeks(markers);
}

function markWeekDeleted(weekStart) {
  const now = new Date().toISOString();
  updateDeletedWeekMarker(weekStart, { deletedAt: now, updatedAt: now });
}

function restoreDeletedWeek(weekStart) {
  if (!isWeekDeleted(weekStart, app.state.deletedWeeks || [])) return;
  const now = new Date().toISOString();
  updateDeletedWeekMarker(weekStart, { restoredAt: now, updatedAt: now });
}

function normalizeDeletedClasses(entries = []) {
  const seen = new Set();
  if (!Array.isArray(entries)) return [];
  return entries
    .map((entry) => ({
      date: String(entry?.date || "").trim(),
      time: String(entry?.time || "").trim(),
    }))
    .filter((entry) => isValidIsoDate(entry.date) && isValidTimeOfDay(entry.time))
    .filter((entry) => {
      const key = classDeleteKey(entry.date, entry.time);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function isClassDeletedForDate(date, time) {
  const key = classDeleteKey(date, time);
  return normalizeDeletedClasses(app.state?.deletedClasses || []).some((entry) => classDeleteKey(entry.date, entry.time) === key);
}

function markClassDeletedForDate(date, time) {
  const normalized = normalizeDeletedClasses(app.state.deletedClasses || []);
  if (!normalized.some((entry) => entry.date === date && entry.time === time)) {
    normalized.push({ date, time });
  }
  app.state.deletedClasses = normalized;
}

function clearDeletedClassMarker(date, time) {
  const key = classDeleteKey(date, time);
  app.state.deletedClasses = normalizeDeletedClasses(app.state.deletedClasses || []).filter(
    (entry) => classDeleteKey(entry.date, entry.time) !== key
  );
}

function classExists(date, time) {
  return app.state.classes.some(
    (classEntry) => classEntry.date === date && classEntry.time === time && !isClassDeletedForDate(date, time)
  );
}

function getFutureSameWeekdayDates(date) {
  const weekday = getWeekdayNumber(date);
  return [
    ...new Set(
      app.state.workouts
        .map((workout) => workout.date)
        .filter((workoutDate) => workoutDate > date && getWeekdayNumber(workoutDate) === weekday)
    ),
  ].sort();
}

function getClassScheduleForDate(date) {
  const weekday = getWeekdayNumber(date);
  const targetDate = new Date(`${date}T12:00:00`);
  const schedule = new Map();
  [...(app.state?.classes || [])]
    .filter(
      (classEntry) =>
        classEntry.date !== date &&
        classEntry.recurring !== false &&
        getWeekdayNumber(classEntry.date) === weekday
    )
    .sort((a, b) => {
      const distanceA = Math.abs(new Date(`${a.date}T12:00:00`) - targetDate);
      const distanceB = Math.abs(new Date(`${b.date}T12:00:00`) - targetDate);
      if (distanceA !== distanceB) return distanceA - distanceB;
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return a.time.localeCompare(b.time);
    })
    .forEach((classEntry) => {
      if (!schedule.has(classEntry.time)) {
        schedule.set(classEntry.time, {
          time: classEntry.time,
          duration: getClassDuration(classEntry),
          classType: normalizeClassType(classEntry.classType),
        });
      }
    });
  return [...schedule.values()].sort((a, b) => a.time.localeCompare(b.time));
}

function getClassDuration(classEntry) {
  const duration = Number(classEntry.duration);
  if (Number.isFinite(duration) && duration > 0) return duration;
  if (classEntry.time && classEntry.endTime) {
    const start = localDateTime("2026-01-01", classEntry.time);
    const end = localDateTime("2026-01-01", classEntry.endTime);
    const minutes = Math.round((end - start) / (1000 * 60));
    if (minutes > 0) return minutes;
  }
  return 60;
}

function getWeekdayNumber(date) {
  return new Date(`${date}T12:00:00`).getDay();
}

function canManage() {
  const sessionUser = getSessionUser();
  return sessionUser?.role === "coach" || sessionUser?.role === "admin";
}

function canAdmin() {
  return getSessionUser()?.role === "admin";
}

function getClassesForDate(date) {
  return app.state.classes
    .filter((item) => item.date === date && !isClassDeletedForDate(item.date, item.time))
    .sort((a, b) => a.time.localeCompare(b.time));
}

function areAllWorkoutClassesEnded(workout) {
  if (!workout) return false;
  const classes = getClassesForDate(workout.date);
  return classes.length > 0 && classes.every((classEntry) => classEntry.ended);
}

function getBookedClass(date, userId) {
  return getClassesForDate(date).find((item) => (item.attendees || []).includes(userId)) || null;
}

function getAthleteClass(date, user) {
  if (!user || user.role !== "athlete") return null;
  const classes = getClassesForDate(date);
  const attendedClass = classes.find((item) => (item.present || []).includes(user.id));
  if (attendedClass) return attendedClass;
  return getBookedClass(date, user.id);
}

function getBookingStatus(classEntry, userId) {
  const attendees = classEntry.attendees || [];
  const present = classEntry.present || [];
  const absent = classEntry.absent || [];
  const isBooked = attendees.includes(userId);
  const isPresent = present.includes(userId);
  const isAbsent = absent.includes(userId);
  const now = new Date();
  const startAt = localDateTime(classEntry.date, classEntry.time);
  const endAt = localDateTime(classEntry.date, classEntry.endTime);
  const opensAt = new Date(startAt.getTime() - BOOKING_WINDOW_HOURS * 60 * 60 * 1000);

  if (isPresent) {
    return {
      label: classEntry.ended || now >= endAt ? "Presença marcada · aula terminada" : "Presença marcada",
      canBook: false,
      canCancel: false,
      toast: "A presença já foi marcada pelo coach.",
    };
  }
  if (isAbsent) {
    return {
      label: "Falta marcada pelo coach",
      canBook: false,
      canCancel: false,
      toast: "A falta já foi marcada pelo coach.",
    };
  }
  if (classEntry.ended || now >= endAt) {
    return { label: "Aula terminada", canBook: false, canCancel: false, toast: "Esta aula já terminou." };
  }
  if (now >= startAt) {
    return { label: "Aula já começou", canBook: false, canCancel: false, toast: "A aula já começou." };
  }
  if (now < opensAt) {
    return {
      label: `Reserva abre ${formatDateTimeShort(opensAt)}`,
      canBook: false,
      canCancel: false,
      toast: `A reserva só abre ${BOOKING_WINDOW_HOURS}h antes da aula.`,
    };
  }
  if (isBooked) {
    return { label: "Reservada · podes cancelar antes do início", canBook: false, canCancel: true };
  }
  return { label: "Disponível para reserva", canBook: true, canCancel: false };
}

function scoreValue(score, type) {
  if (isDnfScore(score)) return type === "time" ? 999999 : -999999;
  if (type === "time") return parseTimeScore(score);
  if (type === "rounds") return parseRoundsScore(score);
  if (type === "complete") return 1;
  const value = Number(String(score).replace(",", ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(value) ? value : 0;
}

function parseTimeScore(score) {
  const normalized = normalizeTimeScore(score);
  if (!normalized) return 999999;
  const [minutes, seconds] = normalized.split(":").map(Number);
  return minutes * 60 + seconds;
}

function secondsToTime(value) {
  const total = Number(value);
  if (!Number.isFinite(total)) return "";
  const minutes = Math.floor(total / 60);
  const seconds = Math.round(total % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function parseRoundsScore(score) {
  const raw = String(score).trim().replace(",", ".");
  if (raw.includes("+")) {
    const [rounds, reps] = raw.split("+").map((part) => Number(part));
    return (Number.isFinite(rounds) ? rounds : 0) * 1000 + (Number.isFinite(reps) ? reps : 0);
  }
  const value = Number(raw.replace(/[^\d.]/g, ""));
  return Number.isFinite(value) ? value : 0;
}

function valueOf(id) {
  return document.getElementById(id)?.value.trim() || "";
}

function isChecked(id) {
  return Boolean(document.getElementById(id)?.checked);
}

function uniqueId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function uniqueAthleteId(name) {
  const base =
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "atleta";
  let id = base;
  let count = 2;
  while (app.state.users.some((user) => user.id === id)) {
    id = `${base}-${count}`;
    count += 1;
  }
  return id;
}

function startOfWeek(date) {
  const clone = new Date(date);
  const day = (clone.getDay() + 6) % 7;
  clone.setDate(clone.getDate() - day);
  clone.setHours(0, 0, 0, 0);
  return clone;
}

function addDays(date, days) {
  const clone = new Date(date);
  clone.setDate(clone.getDate() + days);
  return clone;
}

function isoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function localDateTime(date, time) {
  return new Date(`${date}T${time}:00`);
}

function isValidTimeOfDay(time) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(time || "").trim());
}

function addMinutesToTime(time, minutes) {
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date(2026, 0, 1, hour, minute + minutes, 0);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function daysBetween(leftDate, rightDate) {
  const left = new Date(`${leftDate}T00:00:00`);
  const right = new Date(`${rightDate}T00:00:00`);
  return Math.abs(Math.round((right - left) / (1000 * 60 * 60 * 24)));
}

function isWeekendDate(date) {
  const day = new Date(`${date}T12:00:00`).getDay();
  return day === 0 || day === 6;
}

function formatDateLong(date) {
  return new Intl.DateTimeFormat("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${date}T12:00:00`));
}

function formatDateShort(date) {
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(`${date}T12:00:00`));
}

function formatDateTimeShort(date) {
  return `${formatDateShort(isoDate(date))} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function formatTimeOnly(date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function compactFeedText(text) {
  return text.length > 28 ? `${text.slice(0, 25)}...` : text;
}

function domSafeId(value) {
  return String(value || "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toast(message, durationMs = 2400) {
  const old = document.querySelector(".toast");
  if (old) old.remove();
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  document.body.appendChild(node);
  window.setTimeout(() => node.remove(), durationMs);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, "&#096;");
}
