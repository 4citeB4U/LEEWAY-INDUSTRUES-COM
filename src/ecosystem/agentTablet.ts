/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.AGENT_TABLET
TAG: LEEWAY.ECOSYSTEM.AGENT_TABLET.LOCAL_PREVIEW_BRIDGE
5WH:
WHAT = Resolve the local Agent Tablet conversation surface for this browser.
WHY = Keep owner-only Machine Consciousness access off the public website.
WHO = LeeWay Sovereign Ecosystem local preview.
WHERE = src/ecosystem/agentTablet.ts
WHEN = 2026-12-01
HOW = Admit only HTTP loopback pages and use the local Machine Consciousness UI.
LICENSE = No license declaration is present in this repository.
*/

export const LOCAL_AGENT_TABLET_ORIGIN = 'http://127.0.0.1:8890';
export const LOCAL_AGENT_TABLET_URL = `${LOCAL_AGENT_TABLET_ORIGIN}/ui?openConversation=1`;

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

export function resolveLocalAgentTabletUrl(hostname: string, protocol: string): string | null {
  if (protocol !== 'http:' || !LOOPBACK_HOSTS.has(hostname)) return null;
  return LOCAL_AGENT_TABLET_URL;
}
