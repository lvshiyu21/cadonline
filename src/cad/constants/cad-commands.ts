import { getCADModuleSync } from '@cad/utils/cad-module-manager';

export interface CadCommandEntry {
  name: string;
  label: string;
}

let cachedCommands: CadCommandEntry[] | null = null;

/** 从 mxCommandFactory 读取已注册命令，结果会缓存直到 invalidateCadCommandCache */
export function getCadCommands(): CadCommandEntry[] {
  if (cachedCommands) return cachedCommands;

  const Module = getCADModuleSync();
  const factory = Module?.mxCommandFactory?.instance?.();
  if (!factory) return [];

  try {
    const commandList = factory.commmands();
    const entries: CadCommandEntry[] = [];

    for (let i = 0; i < commandList.size(); i++) {
      const cmd = commandList.get(i);
      if (!cmd) continue;

      const name = cmd.commandName()?.trim();
      if (!name || name.startsWith('$')) continue;

      const desc = cmd.desc()?.trim();
      entries.push({
        name,
        label: desc || name,
      });
    }

    entries.sort((a, b) => a.name.localeCompare(b.name));
    cachedCommands = entries;
    return entries;
  } catch (error) {
    console.warn('[cad-commands] 读取命令列表失败:', error);
    return [];
  }
}

export function invalidateCadCommandCache(): void {
  cachedCommands = null;
}

export function resolveCommandName(input: string): string {
  const query = input.trim();
  if (!query) return query;

  const Module = getCADModuleSync();
  const factory = Module?.mxCommandFactory?.instance?.();
  if (factory) {
    const exact = factory.findCommand(query);
    if (exact) return exact.commandName();

    const lower = query.toLowerCase();
    const byName = getCadCommands().find((cmd) => cmd.name.toLowerCase() === lower);
    if (byName) return byName.name;
  }

  const matches = searchCommands(query, 1);
  if (matches.length === 1) {
    const lower = query.toLowerCase();
    const name = matches[0].name.toLowerCase();
    if (name === lower || name.startsWith(lower)) {
      return matches[0].name;
    }
  }

  return query;
}

export function searchCommands(query: string, limit = 8): CadCommandEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const scored = getCadCommands().map((cmd) => {
    const name = cmd.name.toLowerCase();
    const label = cmd.label.toLowerCase();
    let score = -1;

    if (name === q) score = 100;
    else if (name.startsWith(q)) score = 80;
    else if (label.includes(q)) score = 70;
    else if (name.includes(q)) score = 50;

    return { cmd, score };
  })
    .filter(({ score }) => score >= 0)
    .sort((a, b) => b.score - a.score || a.cmd.name.localeCompare(b.cmd.name));

  return scored.slice(0, limit).map(({ cmd }) => cmd);
}
