import type {
  NavigableItem,
  OptionTreeData,
  SelectOption,
  TreeBranchNode,
} from "./types";

export function stripAccents(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function splitGroupPath(group?: string): string[] {
  if (!group) return [];
  return group
    .split(/\s*\/\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function getSelectedLeafGroup(group?: string): string | null {
  if (!group) return null;
  const parts = splitGroupPath(group);
  return parts.length > 0 ? parts[parts.length - 1] : null;
}

export function filterSelectOptions(
  options: readonly SelectOption[],
  normalizedQuery: string,
): readonly SelectOption[] {
  if (!normalizedQuery) return options;
  return options.filter((opt) => {
    const haystack = `${opt.label} ${opt.group ?? ""} ${opt.description ?? ""} ${opt.badge ?? ""}`;
    return stripAccents(haystack).includes(normalizedQuery);
  });
}

export function buildOptionTree(
  opts: readonly SelectOption[],
  selectedValue: string,
): OptionTreeData {
  const rootBranches: TreeBranchNode[] = [];
  const rootOptions: SelectOption[] = [];
  const branchMap = new Map<string, TreeBranchNode>();
  const allBranchKeys: string[] = [];
  let selectedBranchTrail: string[] = [];

  for (const opt of opts) {
    const segments = splitGroupPath(opt.group);
    if (segments.length === 0) {
      rootOptions.push(opt);
      continue;
    }

    let parentKey: string | null = null;
    let currentList = rootBranches;
    const trail: string[] = [];

    segments.forEach((seg, idx) => {
      const key = parentKey ? `${parentKey}::${seg}` : seg;
      trail.push(key);
      let node = branchMap.get(key);
      if (!node) {
        node = {
          key,
          name: seg,
          depth: idx,
          parentKey,
          children: [],
          options: [],
          totalLeafCount: 0,
          containsSelected: false,
        };
        branchMap.set(key, node);
        allBranchKeys.push(key);
        currentList.push(node);
      }
      node.totalLeafCount += 1;
      if (opt.value === selectedValue) {
        node.containsSelected = true;
      }
      parentKey = key;
      currentList = node.children;
    });

    if (opt.value === selectedValue) {
      selectedBranchTrail = trail;
    }

    if (parentKey) {
      const leafParent = branchMap.get(parentKey);
      leafParent?.options.push(opt);
    }
  }

  return { rootBranches, rootOptions, allBranchKeys, selectedBranchTrail };
}

export function buildNavigableItems({
  isTreeMode,
  filteredOptions,
  treeData,
  isBranchExpanded,
  id,
}: {
  isTreeMode: boolean;
  filteredOptions: readonly SelectOption[];
  treeData: OptionTreeData;
  isBranchExpanded: (key: string) => boolean;
  id: string;
}): NavigableItem[] {
  if (!isTreeMode) {
    return filteredOptions.map((opt, idx) => ({
      kind: "option",
      id: `${id}-opt-${idx}`,
      option: opt,
      parentKey: null,
      depth: 0,
    }));
  }

  const items: NavigableItem[] = [];
  let counter = 0;

  const visitBranches = (branches: TreeBranchNode[]) => {
    for (const branch of branches) {
      const expanded = isBranchExpanded(branch.key);
      items.push({
        kind: "group",
        id: `${id}-grp-${counter++}`,
        groupKey: branch.key,
        parentKey: branch.parentKey,
        depth: branch.depth,
        hasChildren: branch.children.length > 0 || branch.options.length > 0,
      });

      if (expanded) {
        if (branch.children.length > 0) {
          visitBranches(branch.children);
        }
        for (const opt of branch.options) {
          items.push({
            kind: "option",
            id: `${id}-opt-${counter++}`,
            option: opt,
            parentKey: branch.key,
            depth: branch.depth + 1,
          });
        }
      }
    }
  };

  visitBranches(treeData.rootBranches);

  for (const opt of treeData.rootOptions) {
    items.push({
      kind: "option",
      id: `${id}-opt-${counter++}`,
      option: opt,
      parentKey: null,
      depth: 0,
    });
  }

  return items;
}

export function findNextNavigableIndex(
  navigableItems: readonly NavigableItem[],
  start: number,
  step: 1 | -1,
): number {
  const len = navigableItems.length;
  if (len === 0) return -1;
  let idx = start;
  for (let i = 0; i < len; i++) {
    idx = (idx + step + len) % len;
    const item = navigableItems[idx];
    if (item?.kind === "group" || (item?.kind === "option" && !item.option.disabled)) {
      return idx;
    }
  }
  return start;
}
