export interface ToolResult {
  output: Buffer;
  contentType: string;
}

export interface ToolPlugin {
  execute(input: Buffer, params: { from: string; to: string }): Promise<ToolResult>;
}

const registry = new Map<string, ToolPlugin>();

export function registerTool(id: string, plugin: ToolPlugin): void {
  registry.set(id, plugin);
}

export function getTool(id: string): ToolPlugin | undefined {
  return registry.get(id);
}
