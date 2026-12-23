import { Notice, Setting } from "obsidian";
import { normalizeVolume, setVolumeState } from "../core/audio-policy.js";
import { getSemanticEmbedder } from "../host/bridges.js";
import { parseCardTypes } from "../core/card-meta.js";
import { parseCustomRules } from "../core/delta.js";
import { isValidSubjectWeightsInput, isValidWeightsInput } from "../core/fsrs.js";
import { FX } from "./fx.js";
import { FX_PACKS, SWIPE_MODES, isSwipeEnabled, normalizeFxPack, normalizeSwipeMode } from "../core/gamify.js";
import { fxPackLabel, swipeModeLabel } from "./gamify-ui.js";
import { enableDefaultInbox } from "../host/harvest.js";
import { lang, t } from "../i18n/i18n.js";
import { getInboxDir } from "../core/item-ref.js";
import { playSoundCue } from "./sound-controller.js";
import { UI_THEMES, normalizeTheme } from "../core/theme.js";
import { tutorEngineLabel, tutorProviderLabel } from "./tutor-chat.js";
import { TUTOR_DEFAULTS, TUTOR_ENGINES, TUTOR_PROVIDERS, callTutorLlm, hasTutorCredentials, normalizeTutorEngine, normalizeTutorProvider } from "../host/tutor-llm.js";
import { getTutorDelegator } from "./ui-shared.js";
import { shortErr } from "../core/utils.js";

export function renderCoreSection(ctx) {
    const { p, s, group, text, num, tog, area, save, redisplay, fillSubjBoostRef } = ctx;
    const isAnki = s.schedulerMode === "anki";
    const gCore = group("core", t("sGrpCore"), true);

    new Setting(gCore).setName(t("sSchedMode")).setDesc(t("sSchedModeD")).addDropdown((dd) => {
        dd.addOption("local", t("sSchedLocal")).addOption("anki", t("sSchedAnki")).setValue(isAnki ? "anki" : "local").onChange(async (v) => {
            await p.setSchedulerMode(v);
            redisplay();
        });
    });

    num(gCore, t("sGoal"), "", "reviewGoal");
    num(gCore, t("sCount"), "", "reviewCount");
    new Setting(gCore).setName(t("sSimpleRating")).setDesc(t("sSimpleRatingD")).addToggle((x) => x.setValue(!!s.simpleRating).onChange(async (v) => {
        s.simpleRating = v; await save(); p.notify("settings", { renderViews: true });
    }));
    tog(gCore, t("sAutoOpen"), t("sAutoOpenD"), "autoOpen");
    text(gCore, t("sJournal"), t("sJournalD"), "journalFolder");
    text(gCore, t("sExclude"), t("sExcludeD"), "excludeFolders");
    text(gCore, t("sPrivate"), t("sPrivateD"), "privateLinks");

    const subjDesc = getSemanticEmbedder(p) ? `${t("sSubjectsD")} ${t("sSubjectsSemanticD")}` : t("sSubjectsD");
    const subjArea = area(gCore, t("sSubjects"), subjDesc, "subjects", 6);
    subjArea.inputEl.addEventListener("blur", () => fillSubjBoostRef.fn());
    new Setting(gCore).setName(t("sSuggest")).setDesc(t("sSuggestD")).addButton((b) => b.setButtonText(t("sSuggestB")).onClick(async () => {
        b.setDisabled(true);
        try {
            const lines = await p.subjects.suggest();
            if (!lines.length) { new Notice(t("suggestNone")); return; }
            s.subjects = [String(s.subjects || "").trim(), ...lines].filter(Boolean).join("\n");
            subjArea.setValue(s.subjects);
            await save();
            fillSubjBoostRef.fn();
            new Notice(t("suggestAdded", { n: lines.length }));
        } finally { b.setDisabled(false); }
    }));
}

export function renderAudioPlaySection(ctx) {
    const { p, s, group, text, num, tog, save, saveSoon, redisplay } = ctx;
    const gPlay = group("play", t("sGrpPlay"), true);

    new Setting(gPlay).setName(t("sSound")).setDesc(t("sSoundD")).addToggle((x) => {
        x.setValue(s.fxSound !== false).onChange(async (v) => {
            if (p.setSoundEnabled) await p.setSoundEnabled(v);
            else { s.fxSound = v; await save(); p.notify?.("sound"); }
            redisplay();
        });
    });

    if (s.fxSound !== false) {
        const volSetting = new Setting(gPlay).setName(`${t("sVol")} (${normalizeVolume(s.fxVolume)}%)`).setDesc(t("sVolD"));
        volSetting
            .addSlider((sl) => sl.setLimits(0, 100, 5).setValue(normalizeVolume(s.fxVolume)).setDynamicTooltip().onChange((v) => {
                const next = setVolumeState(s, v);
                s.fxVolume = next.fxVolume;
                s.fxSound = next.fxSound;
                volSetting.setName(`${t("sVol")} (${next.fxVolume}%)`);
                p.notify?.("sound");
                saveSoon();
            }))
            .addButton((b) => b.setButtonText(t("sTry")).onClick(() => {
                if (normalizeVolume(s.fxVolume) === 0) return;
                playSoundCue(p, "preview", { forcePlay: !!s.gamifyEnabled });
                if (s.gamifyEnabled && s.fxAnim) FX.burst(b.buttonEl.getBoundingClientRect(), true, false, "good");
            }));
        if (s.gamifyEnabled) {
            new Setting(gPlay).setName(t("sFxPack")).setDesc(t("sFxPackD")).addDropdown((dd) => {
                for (const pk of FX_PACKS) dd.addOption(pk, fxPackLabel(pk));
                dd.setValue(normalizeFxPack(s.fxPack)).onChange(async (v) => {
                    s.fxPack = normalizeFxPack(v);
                    await save();
                    playSoundCue(p, "up", { shift: 0, tier: 0, forcePlay: true });
                });
            });
        }
    }

    tog(gPlay, t("sAnim"), t("sAnimD"), "fxAnim");
    new Setting(gPlay).setName(t("sUiTheme")).setDesc(t("sUiThemeD")).addDropdown((dd) => {
        for (const th of UI_THEMES) dd.addOption(th, t(th === "cyber" ? "themeCyber" : "themeDefault"));
        dd.setValue(normalizeTheme(s.uiTheme)).onChange(async (v) => {
            if (p.setUiTheme) await p.setUiTheme(v);
            else { s.uiTheme = normalizeTheme(v); await save(); p.notify?.("theme"); }
        });
    });
    new Setting(gPlay).setName(t("sGamify")).setDesc(t("sGamifyD")).addToggle((x) => x.setValue(!!s.gamifyEnabled).onChange(async (v) => {
        s.gamifyEnabled = v; await save(); p.notify("settings", { renderViews: true }); redisplay();
    }));
    if (s.gamifyEnabled) {
        new Setting(gPlay).setName(t("sRestPass")).setDesc(t("sRestPassD")).addToggle((x) => x.setValue(!!s.gamifyRestPass).onChange(async (v) => {
            s.gamifyRestPass = v; await save(); p.notify("goal");
        }));
        text(gPlay, t("sInterludeFolder"), t("sInterludeFolderD"), "interludeFolder");
        num(gPlay, t("sInterludeEvery"), t("sInterludeEveryD"), "interludeEvery", 1);
    }

    new Setting(gPlay).setName(t("sSwipe")).setDesc(t("sSwipeD")).addDropdown((dd) => {
        for (const m of SWIPE_MODES) dd.addOption(m, swipeModeLabel(m));
        dd.setValue(normalizeSwipeMode(s.swipeGesture)).onChange(async (v) => {
            s.swipeGesture = normalizeSwipeMode(v);
            await save();
            p.views().forEach((vw) => vw.contentEl.toggleClass("cw-swipe-on", isSwipeEnabled(s.swipeGesture, p.mobile)));
        });
    });
    new Setting(gPlay).setName(t("sGamepad")).setDesc(t("sGamepadD")).addToggle((x) => x.setValue(!!s.gamepadEnabled).onChange(async (v) => {
        s.gamepadEnabled = v; await save(); p.views().forEach((vw) => vw.gamepad?.sync());
    }));
}

export function renderDeltaSection(ctx) {
    const { p, s, group, text, num, area, saveSoon, flushSave, redisplay } = ctx;
    const gDelta = group("delta", t("sGrpDelta"), !!getInboxDir(p));
    if (!getInboxDir(p) || !String(s.cardTypes || "").trim()) {
        new Setting(gDelta).setName(t("sCogPreset")).setDesc(t("sCogPresetD")).addButton((b) => b.setButtonText(t("sCogPresetBtn")).setCta().onClick(async () => {
            await enableDefaultInbox(p, lang());
            p.notify("settings", { renderViews: true, reloadMap: true });
            new Notice(t("inboxSetupDone"));
            redisplay();
        }));
    }
    new Setting(gDelta).setName(t("sInbox")).setDesc(t("sInboxD")).addText((x) => {
        x.setValue(String(s.inboxFolder ?? "")).onChange((v) => {
            s.inboxFolder = v;
            saveSoon({ pool: true, pulse: true });
        });
        x.inputEl.addEventListener("blur", () => { flushSave(); p.notify("settings", { renderViews: true, reloadMap: true }); });
    });
    const bwSet = num(gDelta, t("sWeeklyBudget"), t("sWeeklyBudgetD"), "inboxWeeklyBudget", 0);
    bwSet.settingEl.querySelector("input")?.addEventListener("blur", () => { flushSave(); p.notify("settings", { renderViews: true }); });
    const typeArea = area(gDelta, t("sCardTypes"), t("sCardTypesD"), "cardTypes", 4);
    typeArea.inputEl.addEventListener("change", () => { flushSave(); p.notify("settings", { pool: true, renderViews: true }); });
    const typeBox = gDelta.createDiv();
    const fillTypeBoost = () => {
        typeBox.empty();
        const rules = parseCardTypes(s.cardTypes);
        if (!rules.length) return;
        new Setting(typeBox).setName(t("sTypeBoost")).setDesc(t("sTypeBoostD"));
        for (const r of rules) {
            new Setting(typeBox).setName(`${r.name} (${r.tag})`).addText((x) => x.setValue(String(s.typeBoost?.[r.name] ?? 1)).onChange((v) => {
                const n = parseFloat(v);
                if (n >= 0.1) { (s.typeBoost ||= {})[r.name] = n; saveSoon(); }
            }));
        }
    };
    typeArea.inputEl.addEventListener("blur", fillTypeBoost);
    fillTypeBoost();
    const trigArea = area(gDelta, t("sDeltaTriggers"), t("sDeltaTriggersD"), "deltaCustomTriggers", 3);
    trigArea.inputEl.addEventListener("blur", () => {
        const { invalid } = parseCustomRules(trigArea.getValue(), { allowTag: true });
        if (invalid.length) new Notice(t("sDeltaRuleBad", { r: invalid[0] }));
    });
    const igArea = area(gDelta, t("sDeltaIgnore"), t("sDeltaIgnoreD"), "deltaCustomIgnore", 3);
    igArea.inputEl.addEventListener("blur", () => {
        const { invalid } = parseCustomRules(igArea.getValue(), { allowTag: false });
        if (invalid.length) new Notice(t("sDeltaRuleBad", { r: invalid[0] }));
    });
    text(gDelta, t("sPromoteTarget"), t("sPromoteTargetD"), "inboxPromoteTarget");
    text(gDelta, t("sInsertBefore"), t("sInsertBeforeD"), "inboxInsertBefore");
    num(gDelta, t("sLeech"), t("sLeechD"), "leechThreshold", 0);
}

export function renderTutorSection(ctx) {
    const { p, s, group, save, saveSoon, redisplay } = ctx;
    const gTutor = group("tutor", t("sGrpTutor"));
    const hasDeck = !!getTutorDelegator(p);
    if (hasDeck) {
        new Setting(gTutor).setName(t("sTutorEngine")).setDesc(t("sTutorEngineD")).addDropdown((dd) => {
            for (const eng of TUTOR_ENGINES) dd.addOption(eng, tutorEngineLabel(eng));
            dd.setValue(normalizeTutorEngine(s.tutorEngine)).onChange(async (v) => {
                s.tutorEngine = normalizeTutorEngine(v); await save(); redisplay(); p.notify("settings", { renderViews: true });
            });
        });
    } else {
        new Setting(gTutor).setName(t("sTutorEngine")).setDesc(t("sTutorNoDeckD"));
    }
    if (!hasDeck || normalizeTutorEngine(s.tutorEngine) !== "agent-deck") {
        const prov = normalizeTutorProvider(s.tutorProvider);
        new Setting(gTutor).setName(t("sTutorProvider")).addDropdown((dd) => {
            for (const pr of TUTOR_PROVIDERS) dd.addOption(pr, tutorProviderLabel(pr));
            dd.setValue(prov).onChange(async (v) => { s.tutorProvider = normalizeTutorProvider(v); await save(); redisplay(); });
        });
        new Setting(gTutor).setName(t("sTutorBaseUrl")).setDesc(t("sTutorBaseUrlD")).addText((x) => {
            x.setPlaceholder(TUTOR_DEFAULTS[prov].url).setValue(String(s.tutorBaseUrl || "")).onChange((v) => { s.tutorBaseUrl = v; saveSoon(); });
        });
        new Setting(gTutor).setName(t("sTutorModel")).setDesc(t("sTutorModelD")).addText((x) => {
            x.setPlaceholder(TUTOR_DEFAULTS[prov].model).setValue(String(s.tutorModel || "")).onChange((v) => { s.tutorModel = v; saveSoon(); });
        });
        new Setting(gTutor).setName(t("sTutorApiKey")).setDesc(t("sTutorApiKeyD")).addText((x) => {
            x.inputEl.type = "password";
            x.setValue(String(s.tutorApiKey || "")).onChange((v) => { s.tutorApiKey = v; saveSoon(); });
        });
        const tutorTestSet = new Setting(gTutor).setName(t("sTutorTest"));
        if (prov === "openai") {
            tutorTestSet.addButton((b) => b.setButtonText(t("sTutorOllamaBtn")).onClick(async () => {
                s.tutorBaseUrl = "http://127.0.0.1:11434/v1";
                if (!String(s.tutorModel || "").trim()) s.tutorModel = "qwen2.5:7b";
                await save();
                new Notice(t("sTutorOllamaSet"));
                redisplay();
            }));
        }
        tutorTestSet.addButton((b) => b.setButtonText(t("sTest")).onClick(async () => {
            if (!hasTutorCredentials(s)) { tutorTestSet.setDesc(t("tutorNoKey")); return; }
            b.setDisabled(true);
            const t0 = Date.now();
            try {
                await callTutorLlm(s, "Reply with OK.", [{ role: "user", content: "OK" }]);
                tutorTestSet.setDesc(t("sTestOk", { ms: Date.now() - t0 }));
            } catch (e) {
                tutorTestSet.setDesc(t("sTestFail", { e: shortErr(e) }));
            } finally { b.setDisabled(false); }
        }));
    }
}

export function renderAdvancedSection(ctx) {
    const { p, s, containerEl, group, text, num, tog, area, save, saveSoon, flushSave, fillSubjBoostRef } = ctx;
    const isAnki = s.schedulerMode === "anki";
    const gAdv = group("adv", t("sGrpAdv"));

    new Setting(gAdv).setName(t("sWeight")).setHeading();
    num(gAdv, t("sRecent"), t("sRecentD"), "recentBoost", 1, true);
    num(gAdv, t("sDue"), t("sDueD"), "dueBoost", 1, true);
    area(gAdv, t("sBoost"), t("sBoostD"), "boostLinks", 3);
    num(gAdv, t("sBoostN"), t("sBoostND"), "linkBoost", 1, true);
    const subjBox = gAdv.createDiv();
    fillSubjBoostRef.fn = () => {
        subjBox.empty();
        const subs = p.subjects.list();
        if (!subs.length) return;
        const paused = new Set(Array.isArray(s.pausedSubjects) ? s.pausedSubjects : []);
        new Setting(subjBox).setName(t("sSubjB")).setDesc(t("sSubjBD"));
        for (const name of [...subs.map((x) => x.name), t("other")]) {
            new Setting(subjBox).setName(name)
                .addText((x) => x.setValue(String(s.subjectBoost?.[name] ?? 1)).onChange((v) => {
                    const n = parseFloat(v);
                    if (n >= 1) { (s.subjectBoost ||= {})[name] = n; saveSoon(); }
                }))
                .addToggle((tg) => tg.setTooltip(t("sSubjPauseTip")).setValue(paused.has(name)).onChange(async (on) => {
                    if (on) paused.add(name);
                    else paused.delete(name);
                    s.pausedSubjects = [...paused];
                    await save();
                }));
        }
    };
    fillSubjBoostRef.fn();

    new Setting(gAdv).setName(t("sLang")).setHeading();
    text(gAdv, t("sLangP"), t("sLangPD"), "langPattern");
    text(gAdv, t("sLangE"), t("sLangED"), "langExcept");
    tog(gAdv, t("sLangG"), t("sLangGD"), "langGuess");
    text(gAdv, t("sKnow"), t("sKnowD"), "knowledgeFolders");

    if (!isAnki) {
        new Setting(gAdv).setName(t("sSched")).setHeading();
        new Setting(gAdv).setName(t("sFsrsRet")).setDesc(t("sFsrsRetD")).addText((x) => x.setValue(String(s.fsrsRetention ?? 0.9)).onChange((v) => {
            const n = parseFloat(v);
            if (n >= 0.7 && n <= 0.97) { s.fsrsRetention = n; saveSoon(); }
        }));
        num(gAdv, t("sFsrsMax"), "", "fsrsMaxInterval", 1);
        text(gAdv, t("sFsrsLearn"), t("sFsrsLearnD"), "fsrsLearnSteps");
        text(gAdv, t("sFsrsRelearn"), t("sFsrsLearnD"), "fsrsRelearnSteps");
        tog(gAdv, t("sFsrsFuzz"), t("sFsrsFuzzD"), "fsrsFuzz");
        tog(gAdv, t("sFsrsBury"), t("sFsrsBuryD"), "fsrsBurySiblings");
        text(gAdv, t("sFsrsEasyDays"), t("sFsrsEasyDaysD"), "fsrsEasyDays");
        const wArea = area(gAdv, t("sFsrsWeights"), t("sFsrsWeightsD"), "fsrsWeights", 3);
        wArea.inputEl.addEventListener("blur", () => { if (!isValidWeightsInput(wArea.getValue())) new Notice(t("sFsrsWeightsBad")); });
        const swArea = area(gAdv, t("sFsrsSubjWeights"), t("sFsrsSubjWeightsD"), "fsrsSubjectWeights", 3);
        swArea.inputEl.addEventListener("blur", () => { if (!isValidSubjectWeightsInput(swArea.getValue())) new Notice(t("sFsrsSubjWeightsBad")); });
        new Setting(gAdv).setName(t("sExportRevlog")).setDesc(t("sExportRevlogD")).addButton((b) => b.setButtonText(t("sExportRevlogB")).onClick(async () => {
            b.setDisabled(true);
            try {
                const res = await p.scheduler.local.exportRevlogCsv();
                if (!res.count) { new Notice(t("exportRevlogEmpty")); return; }
                if (!p.mobile && typeof URL?.createObjectURL === "function") {
                    const url = URL.createObjectURL(new Blob([res.csv], { type: "text/csv;charset=utf-8" }));
                    const a = (containerEl.ownerDocument || document).body.createEl("a", { attr: { href: url, download: `cognitive-map-revlog-${p.tracker.businessDay()}.csv` } });
                    a.click(); a.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                }
                new Notice(t("exportRevlogOk", res));
            } catch (e) { new Notice(t("exportRevlogFail", { e: e?.message || e })); }
            finally { b.setDisabled(false); }
        }));
        if (!p.mobile) {
            new Setting(gAdv).setName(t("sImportAnki")).setDesc(t("sImportAnkiD")).addButton((b) => b.setButtonText(t("sImportAnkiB")).onClick(async () => {
                b.setDisabled(true);
                try {
                    const res = await p.scheduler.local.importFromAnki();
                    new Notice(t("importAnkiOk", res));
                    p.notify("settings", { renderViews: true, reloadMap: true });
                } catch (e) { new Notice(t("importAnkiFail", { e: e?.message || e })); }
                finally { b.setDisabled(false); }
            }));
        }
    } else {
        new Setting(gAdv).setName(t("sAnki")).setHeading();
        tog(gAdv, t("sAnkiR"), t("sAnkiRD"), "ankiReview");
        text(gAdv, t("sAnkiUrl"), "", "ankiUrl");
        tog(gAdv, t("sDurChk"), t("sDurChkD"), "durationCheck");
        tog(gAdv, t("sAutoSync"), t("sAutoSyncD"), "ankiAutoSync");

        new Setting(gAdv).setName(t("sSync")).setDesc(t("sSyncD")).setHeading();
        text(gAdv, t("sRelayUrl"), t("sRelayUrlD"), "relayUrl");
        new Setting(gAdv).setName(t("sRelayTok")).setDesc(t("sRelayTokD")).addText((x) => {
            x.inputEl.type = "password";
            x.setValue(String(s.relayToken || "")).onChange((v) => { s.relayToken = v; saveSoon({ relay: true }); });
            x.inputEl.addEventListener("blur", flushSave);
        });
        new Setting(gAdv).setName(t("sDevName")).setDesc(t("sDevNameD")).addText((x) => x.setValue(p.local.name).onChange((v) => { p.local.name = v.trim() || p.local.name; saveSoon({ data: false, local: true }); }));
        const testBtn = new Setting(gAdv).setName(t("sTest"));
        testBtn.addButton((b) => b.setButtonText(t("sTest")).onClick(async () => {
            const t0 = Date.now();
            try {
                await p.sync.relay.run([["PING"]]);
                testBtn.setDesc(t("sTestOk", { ms: Date.now() - t0 }));
                p.sync.syncState = { connecting: true };
                p.sync.poll();
            } catch (e) { testBtn.setDesc(t("sTestFail", { e: e.message || e })); }
        }));
    }
    tog(gAdv, t("sLog"), t("sLogD"), "reviewLog");
    text(gAdv, t("sLogTpl"), t("sLogTplD", { tpl: t("logTpl") }), "reviewLogTemplate");
}
