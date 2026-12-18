(function (window) {
  "use strict";

  var SECTION_KEYS = [
    "meta",
    "users",
    "movements",
    "benchmarks",
    "workouts",
    "hyroxWorkouts",
    "classes",
    "deletedUsers",
    "deletedClasses",
    "deletedWeeks",
    "deletedFeed",
    "results",
    "resultEvents",
    "prs",
    "feed",
    "notifications",
    "workoutUnlocks",
    "masterPins",
  ];
  var ARRAY_SECTIONS = SECTION_KEYS.filter(function (section) { return section !== "meta"; });

  function normalizedMode(mode) {
    return String(mode || "hybrid").toLowerCase();
  }

  function isHybridMode(mode) {
    return normalizedMode(mode) === "hybrid";
  }

  function shouldTrySectionedRemoteState(mode) {
    mode = normalizedMode(mode);
    return ["hybrid", "sectioned", "sections", "split"].indexOf(mode) >= 0;
  }

  function shouldAllowLegacyRemoteStateFallback(mode) {
    mode = normalizedMode(mode);
    return mode !== "sectioned" && mode !== "sections" && mode !== "split-only";
  }

  function isMissingRemoteTableError(error) {
    var code = String((error && error.code) || "").toUpperCase();
    var text = [error && error.message, error && error.details, error && error.hint]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return code === "42P01" || code === "PGRST205" ||
      (!code && (/relation .+ does not exist/.test(text) || /could not find the table .+ in the schema cache/.test(text)));
  }

  function withTimeout(promise, ms, timeoutLabel) {
    return new Promise(function (resolve, reject) {
      var timer = window.setTimeout(function () { reject(new Error(timeoutLabel || "remote-timeout")); }, ms || 12000);
      Promise.resolve(promise)
        .then(function (value) {
          window.clearTimeout(timer);
          resolve(value);
        })
        .catch(function (error) {
          window.clearTimeout(timer);
          reject(error);
        });
    });
  }

  function createSectionedRemoteRows(payload, options) {
    var safePayload = payload || {};
    var updatedAt = (options && options.updatedAt) || new Date().toISOString();
    var stateId = (options && options.onlineStateId) || "hpbox-pilot";
    var currentVersion = (options && options.currentVersion) || 22;
    return SECTION_KEYS.map(function (section) {
      var sectionPayload;
      if (section === "meta") sectionPayload = { version: safePayload.version || currentVersion };
      else if (ARRAY_SECTIONS.indexOf(section) >= 0) sectionPayload = Array.isArray(safePayload[section]) ? safePayload[section] : [];
      else sectionPayload = safePayload[section] || null;
      return {
        state_id: stateId,
        section: section,
        payload: sectionPayload,
        updated_at: updatedAt,
      };
    });
  }

  function assemblePayloadFromRemoteSections(rows) {
    if (!Array.isArray(rows)) throw new Error("remote-sections-invalid");
    if (!rows.length) return null;
    var payload = {};
    var seen = new Set();
    rows.forEach(function (row) {
      var section = String((row && row.section) || "").trim();
      if (SECTION_KEYS.indexOf(section) < 0) return;
      if (seen.has(section)) throw new Error("remote-section-duplicate: " + section);
      seen.add(section);
      var value = row && row.payload;
      if (section === "meta") {
        if (!value || !Number.isInteger(Number(value.version)) || Number(value.version) < 1) throw new Error("remote-meta-invalid");
        payload.version = Number(value.version);
        return;
      }
      if (!Array.isArray(value)) throw new Error("remote-section-invalid: " + section);
      payload[section] = value;
    });
    return payload;
  }

  function hasCompleteSections(payload) {
    return payload && payload.version && ARRAY_SECTIONS.every(function (key) { return Array.isArray(payload[key]); });
  }

  function maxRemoteUpdatedAt(rows) {
    return (rows || [])
      .map(function (row) { return String((row && row.updated_at) || ""); })
      .filter(Boolean)
      .sort()
      .pop() || "";
  }

  function recordUpdatedAt(record, fallback) {
    var parsed = Math.max.apply(null, ["updatedAt", "modifiedAt", "usedAt", "endedAt", "createdAt"].map(function (key) {
      return Date.parse(record && record[key]) || 0;
    }));
    if (parsed > 0) return parsed;
    var fallbackParsed = fallback ? new Date(fallback).getTime() : 0;
    return isFinite(fallbackParsed) ? fallbackParsed : 0;
  }

  function normalizeKeyPart(value) {
    return String(value == null ? "" : value)
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function remoteRecordKey(section, record, index) {
    record = record || {};
    if (section === "users") return normalizeKeyPart(record.id || record.loginName || record.name);
    if (section === "movements") return normalizeKeyPart(record.id || record.name);
    if (section === "benchmarks") return normalizeKeyPart(record.id || record.name);
    if (section === "workouts" || section === "hyroxWorkouts") return normalizeKeyPart(record.id || record.date);
    if (section === "classes") return normalizeKeyPart(record.id || [record.date, record.time].join("|"));
    if (section === "deletedUsers") return normalizeKeyPart(record.userId || record.id);
    if (section === "deletedClasses") return normalizeKeyPart([record.date, record.time].join("|"));
    if (section === "deletedWeeks") return normalizeKeyPart(record.weekStart || record.date);
    if (section === "deletedFeed") return normalizeKeyPart(record.key || record.id || record.feedId);
    if (section === "results") return normalizeKeyPart(record.id || [record.userId, record.workoutId || record.workoutDate, record.createdAt].join("|"));
    if (section === "resultEvents") return normalizeKeyPart(record.id || [record.resultId, record.action, record.mode, record.createdAt].join("|"));
    if (section === "prs") return normalizeKeyPart(record.id || [record.userId, record.movementId || record.movement, record.prType, record.date, record.rawValue || record.value].join("|"));
    if (section === "feed" || section === "notifications") return normalizeKeyPart(record.id);
    if (section === "workoutUnlocks") return normalizeKeyPart(record.id || [record.userId || record.athleteId, record.date || record.workoutDate || record.workoutId].join("|"));
    if (section === "masterPins") return normalizeKeyPart(record.id || record.code);
    return normalizeKeyPart(record.id || JSON.stringify(record) || index);
  }

  function pickNewerRemoteRecord(first, second, firstUpdatedAt, secondUpdatedAt) {
    var firstTime = recordUpdatedAt(first, firstUpdatedAt);
    var secondTime = recordUpdatedAt(second, secondUpdatedAt);
    if (secondTime > firstTime) return second;
    if (firstTime > secondTime) return first;
    return String(secondUpdatedAt || "") > String(firstUpdatedAt || "") ? second : first;
  }

  function mergeNewerRemoteRecord(section, first, second, firstUpdatedAt, secondUpdatedAt) {
    var newest = pickNewerRemoteRecord(first, second, firstUpdatedAt, secondUpdatedAt);
    if (section !== "workouts") return newest;
    var older = newest === first ? second : first;
    var olderBlocks = older && typeof older.blocks === "object" ? older.blocks : {};
    var newestBlocks = newest && typeof newest.blocks === "object" ? newest.blocks : {};
    return Object.assign({}, older, newest, {
      blocks: Object.assign({}, olderBlocks, newestBlocks),
    });
  }

  function mergeRemoteArraySection(section, firstRecords, secondRecords, firstUpdatedAt, secondUpdatedAt) {
    var merged = new Map();
    (firstRecords || []).forEach(function (record, index) {
      var key = remoteRecordKey(section, record, index);
      if (key) merged.set(key, record);
    });
    (secondRecords || []).forEach(function (record, index) {
      var key = remoteRecordKey(section, record, index);
      if (!key) return;
      var existing = merged.get(key);
      merged.set(key, existing ? mergeNewerRemoteRecord(section, existing, record, firstUpdatedAt, secondUpdatedAt) : record);
    });
    return Array.from(merged.values());
  }

  function mergeRemotePayloadSnapshots(first, second, currentVersion) {
    var firstPayload = (first && first.payload) || {};
    var secondPayload = (second && second.payload) || {};
    var payload = {
      // Copying older data between tables must not mark application migrations as complete.
      version: Math.max(Number(firstPayload.version || 1), Number(secondPayload.version || 1)),
    };
    ARRAY_SECTIONS.forEach(function (section) {
      if (!Array.isArray(firstPayload[section]) || !Array.isArray(secondPayload[section]) ||
          sameJson(firstPayload[section], secondPayload[section])) {
        payload[section] = firstPayload[section] || secondPayload[section] || [];
        return;
      }
      payload[section] = mergeRemoteArraySection(
        section,
        Array.isArray(firstPayload[section]) ? firstPayload[section] : [],
        Array.isArray(secondPayload[section]) ? secondPayload[section] : [],
        first && (first.sectionTimes ? first.sectionTimes[section] : first.updatedAt),
        second && second.updatedAt
      );
    });
    return payload;
  }

  async function fetchSectionedRemotePayload(client, options) {
    var table = options.onlineStateSectionsTable || "hpbox_pilot_state_sections";
    var stateId = options.onlineStateId || "hpbox-pilot";
    var request = client.from(table).select("section,payload,updated_at").eq("state_id", stateId);
    var result = await withTimeout(request, options.timeoutMs, "remote-load-timeout");
    if (result.error) throw result.error;
    var payload = assemblePayloadFromRemoteSections(result.data);
    var sectionTimes = {};
    result.data.forEach(function (row) {
      if (SECTION_KEYS.indexOf(row.section) >= 0) sectionTimes[row.section] = row.updated_at;
    });
    return { payload: payload, updatedAt: maxRemoteUpdatedAt(result.data), sectionTimes: sectionTimes, mode: "sectioned" };
  }

  async function fetchLegacyRemotePayload(client, options) {
    var table = options.onlineStateTable || "hpbox_pilot_state";
    var stateId = options.onlineStateId || "hpbox-pilot";
    var request = client.from(table).select("payload, updated_at").eq("id", stateId).maybeSingle();
    var result = await withTimeout(request, options.timeoutMs, "remote-load-timeout");
    if (result.error) throw result.error;
    if (result.data) {
      var payload = result.data.payload;
      if (!payload || !Array.isArray(payload.users) || !Array.isArray(payload.workouts) ||
          ARRAY_SECTIONS.some(function (key) { return key in payload && !Array.isArray(payload[key]); })) {
        throw new Error("remote-legacy-invalid");
      }
    }
    return result.data
      ? { payload: result.data.payload, updatedAt: result.data.updated_at || "", mode: "legacy", tableAvailable: true }
      : { payload: null, updatedAt: "", mode: "legacy", tableAvailable: true };
  }

  async function readAvailableTable(request) {
    try {
      return await request;
    } catch (error) {
      if (isMissingRemoteTableError(error)) return null;
      throw error;
    }
  }

  function sameJson(first, second) {
    if (first === second) return true;
    if (!first || !second || typeof first !== "object" || typeof second !== "object") return false;
    if (Array.isArray(first) !== Array.isArray(second)) return false;
    var keys = Object.keys(first);
    return keys.length === Object.keys(second).length && keys.every(function (key) {
      return Object.prototype.hasOwnProperty.call(second, key) && sameJson(first[key], second[key]);
    });
  }

  function recordMap(section, records) {
    var indexed = new Map();
    for (var index = 0; index < (records || []).length; index++) {
      var record = records[index];
      var key = remoteRecordKey(section, record, index);
      if (!key || indexed.has(key)) return null;
      indexed.set(key, record);
    }
    return indexed;
  }

  // Store only changed records with the cache, including the old value needed
  // to distinguish a local edit from a change another browser already saved.
  function changesSince(base, next) {
    var changes = [];
    if (base.version !== next.version) changes.push({section: "meta", before: base.version, after: next.version});
    ARRAY_SECTIONS.forEach(function (section) {
      if (sameJson(base[section] || [], next[section] || [])) return;
      var old = recordMap(section, base[section]);
      var current = recordMap(section, next[section]);
      if (!old || !current) {
        // Older caches may contain duplicate or missing IDs. Compare these lists as one value.
        changes.push({section: section, whole: true, before: base[section] || [], after: next[section] || []});
        return;
      }
      current.forEach(function (record, key) {
        if (!sameJson(old.get(key), record)) changes.push({section: section, key: key, before: old.get(key), after: record});
      });
      old.forEach(function (record, key) {
        if (!current.has(key)) changes.push({section: section, key: key, before: record});
      });
    });
    return changes;
  }

  function isObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function mergeRoster(before, local, online, path, conflicts, preferLocal) {
    function statuses(entry) {
      var states = new Map();
      ["attendees","present","absent"].forEach(function (list) {
        (entry[list] || []).forEach(function (user) { states.set(user, list); });
      });
      return states;
    }
    var versions = [before, local, online].map(statuses);
    var users = new Set(versions.flatMap(function (states) { return Array.from(states.keys()); }));
    var roster = { attendees: [], present: [], absent: [] };
    users.forEach(function (user) {
      var state = mergeField(versions[0].get(user), versions[1].get(user), versions[2].get(user),
        path.concat("presença", user), conflicts, preferLocal);
      if (state) roster.attendees.push(user);
      if (state === "present" || state === "absent") roster[state].push(user);
    });
    return roster;
  }

  function mergeField(before, local, online, path, conflicts, preferLocal) {
    if (sameJson(before, local) || sameJson(local, online)) return online;
    if (sameJson(before, online)) return local;
    if (isObject(before) && isObject(local) && isObject(online)) {
      var output = Object.assign({}, online);
      var roster = path[0] === "classes" && path.length === 2 ? mergeRoster(before, local, online, path, conflicts, preferLocal) : null;
      if (roster) Object.assign(output, roster);
      new Set(Object.keys(before).concat(Object.keys(local))).forEach(function (key) {
        if (roster && Object.hasOwn(roster, key)) return;
        var merged = mergeField(before[key], local[key], online[key], path.concat(key), conflicts, preferLocal);
        if (merged === undefined) delete output[key];
        else output[key] = merged;
      });
      return output;
    }
    var field = path[path.length - 1];
    if ([before, local, online].every(Array.isArray)) {
      if (field === "boostBy") {
        return Array.from(new Set(online.filter(function (id) { return !before.includes(id) || local.includes(id); })
          .concat(local.filter(function (id) { return !before.includes(id); }))));
      }
      if (field === "comments" && [before, local, online].every(function (list) {
        return list.every(function (item) { return item && item.id; }) && new Set(list.map(function (item) { return item.id; })).size === list.length;
      })) {
        var versions = [before, local, online].map(function (list) { return new Map(list.map(function (item) { return [item.id, item]; })); });
        var ids = new Set(online.concat(local).map(function (item) { return item.id; }));
        return Array.from(ids, function (id) {
          return mergeField(versions[0].get(id), versions[1].get(id), versions[2].get(id), path.concat(id), conflicts, preferLocal);
        }).filter(Boolean);
      }
    }
    if (["updatedAt", "modifiedAt"].includes(field) && Date.parse(local) && Date.parse(online)) {
      return Date.parse(local) > Date.parse(online) ? local : online;
    }
    conflicts.add(path.join(" / "));
    return preferLocal ? local : online;
  }

  function applyChanges(online, changes, preferLocal) {
    var payload = Object.assign({}, online);
    var indexes = new Map();
    var conflicts = new Set();
    changes.forEach(function (edit) {
      if (edit.section === "meta") {
        payload.version = Math.max(Number(online.version || 1), Number(edit.after || 1));
        return;
      }
      if (!ARRAY_SECTIONS.includes(edit.section)) throw new Error("unknown-local-section");
      if (edit.whole) {
        payload[edit.section] = mergeField(edit.before, edit.after, online[edit.section] || [], [edit.section], conflicts, preferLocal);
        return;
      }
      if (!indexes.has(edit.section)) indexes.set(edit.section, recordMap(edit.section, online[edit.section]));
      var records = indexes.get(edit.section);
      if (!records) throw new Error("remote-record-key-ambiguous: " + edit.section);
      var value = mergeField(edit.before, edit.after, records.get(edit.key), [edit.section, edit.key], conflicts, preferLocal);
      if (value === undefined) records.delete(edit.key);
      else records.set(edit.key, value);
    });
    indexes.forEach(function (records, section) { payload[section] = Array.from(records.values()); });
    ARRAY_SECTIONS.forEach(function (section) { if (!payload[section]) payload[section] = []; });
    return {payload: payload, conflicts: Array.from(conflicts)};
  }

  // Each repair touches only rows read by this client. An intervening edit causes a fresh read.
  async function repairRow(client, table, keys, payload, previousTime, exists, options) {
    var row = Object.assign({ payload: payload, updated_at: options.updatedAt }, keys);
    var columns = Object.keys(keys);
    var query;
    if (exists) {
      query = client.from(table).update({ payload: payload, updated_at: options.updatedAt });
      columns.forEach(function (key) { query = query.eq(key, keys[key]); });
      query = previousTime == null ? query.is("updated_at", null) : query.eq("updated_at", previousTime);
    } else {
      query = client.from(table).upsert(row, { onConflict: columns.join(","), ignoreDuplicates: true });
    }
    var result = await withTimeout(query.select(columns[0]), options.timeoutMs, "remote-save-timeout");
    if (result.error) throw result.error;
    if (!result.data || result.data.length !== 1) throw new Error("remote-changed-during-repair");
  }

  async function fetchHybridRemotePayload(client, options, retries = 2) {
    // Two REST reads can straddle a transaction. Bracket the section read with
    // the legacy revision before treating any difference as a damaged mirror.
    var legacy = await readAvailableTable(fetchLegacyRemotePayload(client, options));
    var sectioned = await readAvailableTable(fetchSectionedRemotePayload(client, options));
    if (legacy && sectioned) {
      var headQuery = client.from(options.onlineStateTable || "hpbox_pilot_state")
        .select("updated_at").eq("id", options.onlineStateId || "hpbox-pilot").maybeSingle();
      var head = await withTimeout(headQuery, options.timeoutMs, "remote-load-timeout");
      if (head.error) throw head.error;
      if (Boolean(head.data) !== Boolean(legacy.payload) || (head.data && (head.data.updated_at || "") !== legacy.updatedAt)) {
        if (retries > 0) return fetchHybridRemotePayload(client, options, retries - 1);
        throw new Error("remote-busy");
      }
    }
    if (!sectioned && !legacy) throw new Error("remote-state-tables-missing");
    if (sectioned && sectioned.payload && !hasCompleteSections(sectioned.payload) && !(legacy && legacy.payload)) {
      throw new Error("remote-sections-incomplete");
    }
    if (!sectioned || !legacy) return sectioned || legacy;
    if (!sectioned.payload && !legacy.payload) return { payload: null, mode: "hybrid" };

    var merged = mergeRemotePayloadSnapshots(sectioned, legacy, options.currentVersion);
    var legacyPayload = Object.assign({}, legacy.payload, merged);
    var repairLegacy = !sameJson(legacy.payload, legacyPayload);
    var stateId = options.onlineStateId || "hpbox-pilot";
    var changedRows = createSectionedRemoteRows(merged, options).filter(function (row) {
      if (!sectioned.payload || !(row.section in sectioned.sectionTimes)) return true;
      var value = row.section === "meta" ? { version: sectioned.payload.version } : sectioned.payload[row.section];
      return !sameJson(value, row.payload);
    });
    return {
      payload: legacyPayload,
      updatedAt: [sectioned.updatedAt, legacy.updatedAt].filter(Boolean).sort().pop() || "",
      mode: "hybrid",
      needsSave: repairLegacy || changedRows.length > 0,
      repair: async function () {
        var writeOptions = Object.assign({}, options, { updatedAt: new Date().toISOString() });
        if (repairLegacy) {
          await repairRow(client, options.onlineStateTable || "hpbox_pilot_state", { id: stateId },
            legacyPayload, legacy.updatedAt || null, Boolean(legacy.payload), writeOptions);
        }
        // Wait for every in-flight row before the caller can retry or start another save.
        var outcomes = await Promise.allSettled(changedRows.map(function (row) {
          return repairRow(client, options.onlineStateSectionsTable || "hpbox_pilot_state_sections",
            { state_id: stateId, section: row.section }, row.payload, sectioned.sectionTimes[row.section],
            row.section in sectioned.sectionTimes, writeOptions);
        }));
        var failed = outcomes.find(function (outcome) { return outcome.status === "rejected"; });
        if (failed) throw failed.reason;
      },
    };
  }

  async function fetchRemotePayload(client, options) {
    options = options || {};
    if (isHybridMode(options.remoteStateMode)) return fetchHybridRemotePayload(client, options);
    if (shouldTrySectionedRemoteState(options.remoteStateMode)) {
      try {
        var sectioned = await fetchSectionedRemotePayload(client, options);
        if (sectioned.payload) {
          if (!hasCompleteSections(sectioned.payload)) throw new Error("remote-sections-incomplete");
          return sectioned;
        }
        if (!shouldAllowLegacyRemoteStateFallback(options.remoteStateMode)) return sectioned;
      } catch (error) {
        if (!shouldAllowLegacyRemoteStateFallback(options.remoteStateMode) || !isMissingRemoteTableError(error)) throw error;
      }
    }
    return fetchLegacyRemotePayload(client, options);
  }

  async function saveSectionedRemotePayload(client, payload, options) {
    var table = options.onlineStateSectionsTable || "hpbox_pilot_state_sections";
    var rows = createSectionedRemoteRows(payload, options);
    var target = client.from(table);
    var request = target.insert(rows);
    var result = await withTimeout(request, options.timeoutMs, "remote-save-timeout");
    if (result.error) throw result.error;
    return { mode: "sectioned" };
  }

  async function saveLegacyRemotePayload(client, payload, options) {
    var table = options.onlineStateTable || "hpbox_pilot_state";
    var row = {
      id: options.onlineStateId || "hpbox-pilot",
      payload: payload,
      updated_at: options.updatedAt || new Date().toISOString(),
    };
    var target = client.from(table);
    var request = target.insert(row);
    var result = await withTimeout(request, options.timeoutMs, "remote-save-timeout");
    if (result.error) throw result.error;
    return { mode: "legacy" };
  }

  async function saveRemotePayload(client, payload, options) {
    options = options || {};
    if (options.initializeMode) {
      // One atomic insert claims an empty database. Hybrid fills the mirror on its next read.
      return options.initializeMode === "sectioned"
        ? saveSectionedRemotePayload(client, payload, options)
        : saveLegacyRemotePayload(client, payload, options);
    }
    if (!options.expected || !options.mode) throw new Error("remote-base-missing");
    var result = await withTimeout(client.rpc("hpbox_save_state_v1", {
      p_state_id: options.onlineStateId || "hpbox-pilot",
      p_mode: options.mode,
      p_expected: options.expected,
      p_next: payload,
    }), options.timeoutMs, "remote-save-timeout");
    if (result.error) {
      if (result.error.code === "PGRST202" || result.error.code === "42883") throw new Error("remote-migration-required");
      throw result.error;
    }
    if (!result.data || typeof result.data.conflict !== "boolean" ||
        (!result.data.conflict && !result.data.updatedAt)) throw new Error("remote-save-unconfirmed");
    return result.data;
  }

  window.HPBOX_STATE_SYNC = {
    fetchRemotePayload: fetchRemotePayload,
    saveRemotePayload: saveRemotePayload,
    changesSince: changesSince,
    applyChanges: applyChanges,
    isMissingRemoteTableError: isMissingRemoteTableError,
    mergeRemotePayloadSnapshots: mergeRemotePayloadSnapshots,
  };
})(window);
