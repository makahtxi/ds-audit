import type { FigmaNode, FigmaVariable } from "@ds-audit/core";

const BASE = "https://api.figma.com/v1";

interface FigmaFileResponse {
  name: string;
  document: FigmaNode;
}

interface FigmaNodesResponse {
  nodes: Record<string, { document: FigmaNode } | null>;
}

interface FigmaVariablesResponse {
  meta: {
    variables: Record<string, FigmaVariable>;
    variableCollections: Record<string, unknown>;
  };
}

export class FigmaClient {
  constructor(private token: string) {}

  private async request<T>(path: string): Promise<T> {
    const res = await fetch(`${BASE}${path}`, {
      headers: { "X-Figma-Token": this.token },
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Figma API ${res.status}: ${res.statusText}\n${body}`);
    }
    return res.json() as Promise<T>;
  }

  async getFile(fileKey: string): Promise<{ name: string; document: FigmaNode }> {
    return this.request<FigmaFileResponse>(`/files/${fileKey}`);
  }

  async getFileNodes(fileKey: string, nodeIds: string[]): Promise<Record<string, FigmaNode | null>> {
    const ids = nodeIds.map((id) => encodeURIComponent(id)).join(",");
    const res = await this.request<FigmaNodesResponse>(`/files/${fileKey}/nodes?ids=${ids}`);
    const result: Record<string, FigmaNode | null> = {};
    for (const [id, entry] of Object.entries(res.nodes)) {
      result[id] = entry?.document ?? null;
    }
    return result;
  }

  async getLocalVariables(fileKey: string): Promise<Record<string, FigmaVariable>> {
    const res = await this.request<FigmaVariablesResponse>(
      `/files/${fileKey}/variables/local`,
    );
    return res.meta.variables;
  }
}

export function findComponentSets(node: FigmaNode): Array<{ id: string; name: string }> {
  const sets: Array<{ id: string; name: string }> = [];

  function walk(n: FigmaNode) {
    if (n.type === "COMPONENT_SET") {
      sets.push({ id: n.id, name: n.name });
      return;
    }
    for (const child of n.children ?? []) {
      walk(child);
    }
  }

  walk(node);
  return sets;
}
