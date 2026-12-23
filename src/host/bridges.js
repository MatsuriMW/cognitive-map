import { SB_ID } from "../core/constants.js";
import { trimSlashes } from "../core/utils.js";

export function getAgentDeckPlugin(plugin) {
    return (!plugin?.mobile && plugin?.app?.plugins?.plugins?.["agent-deck"]) || null;
}

export function getAgentDeckQuestionsApi(plugin) {
    const ad = getAgentDeckPlugin(plugin);
    return typeof ad?.api?.getRecentQuestions === "function" ? ad.api.getRecentQuestions : null;
}

export function getTutorDelegator(plugin) {
    const ad = getAgentDeckPlugin(plugin);
    return typeof ad?.api?.delegate === "function" ? ad.api.delegate : null;
}

export async function openAgentDeckSession(app, client, sid) {
    const ad = app?.plugins?.plugins?.["agent-deck"];
    if (typeof ad?.api?.openSession !== "function" || !sid || sid === "history" || sid === "side") return false;
    const agent = client === "agy" ? "antigravity" : client;
    try {
        await ad.api.openSession(agent, sid);
        return true;
    } catch {
        return false;
    }
}

export function getAgentDeckFolders(plugin) {
    const ad = getAgentDeckPlugin(plugin);
    const cfgDream = trimSlashes(ad?.settings?.dream?.dir || ad?.settings?.dream?.memoryDir || ad?.settings?.memoryDir || "");
    const cfgDone = trimSlashes(ad?.settings?.doneDir || ad?.settings?.archiveDir || "");
    const doneFileDir = String(ad?.settings?.doneFile || "").includes("/")
        ? trimSlashes(String(ad.settings.doneFile).split("/").slice(0, -1).join("/"))
        : "";
    return {
        dream: [...new Set([cfgDream, "Agent Deck/记忆", "Agent Deck/memories"].filter(Boolean))],
        done: [...new Set([cfgDone, doneFileDir, "Agent Deck/done"].filter(Boolean))],
    };
}

export function getSpiralPlugin(plugin) {
    return plugin?.app?.plugins?.plugins?.["nautilus-spiral"] || null;
}

export function getSemanticEmbedder(plugin) {
    if (plugin?.mobile) return null;
    const plugins = plugin?.app?.plugins?.plugins;
    if (!plugins) return null;
    const hit = plugins[SB_ID] || Object.values(plugins).find((x) => typeof x?.embedCached === "function");
    return typeof hit?.embedCached === "function" ? hit : null;
}
