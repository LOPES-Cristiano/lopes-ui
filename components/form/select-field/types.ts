import type React from "react";
import type { FieldWrapperProps } from "../FieldWrapper";

export type SelectOption = {
  value: string;
  label: string;
  /**
   * Category or hierarchical path separated by " / "
   * (e.g. "Comercial" or "Financeiro / Contas a Receber").
   */
  group?: string;
  /** Optional subtitle displayed below the option label in the open menu. */
  description?: string;
  /** Optional compact badge displayed on the right side of the option (e.g. "R$", "%"). */
  badge?: string;
  /** Optional icon for the individual option. */
  icon?: React.ReactNode;
  /** Disables selecting this specific option. */
  disabled?: boolean;
};

export type SelectGroupMeta = {
  icon?: React.ReactNode;
  badge?: string;
};

export type SelectDisplayMode = "flat" | "grouped" | "tree";

export type SelectFieldProps = Omit<FieldWrapperProps, "children" | "id"> & {
  id?: string;
  name?: string;
  options: readonly SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  variant?: "default" | "filled";
  size?: "sm" | "md" | "lg";
  clearable?: boolean;
  /** Shorthand to enable collapsible tree mode (`displayMode="tree"`). */
  tree?: boolean;
  /** Organization mode of options in the dropdown: flat list, group headers, or expandable tree. */
  displayMode?: SelectDisplayMode;
  /** In `tree` mode, defines whether all groups start expanded (default: `false`, expands selected branch). */
  defaultExpandAll?: boolean;
  /** Displays the leaf group/category badge in the closed trigger button (default: `true` in `tree` mode). */
  showSelectedGroup?: boolean;
  /** Optional visual metadata (icon/badge) keyed by group/category name or full path key. */
  groupMeta?: Readonly<Record<string, SelectGroupMeta>>;
  /** Renders a live search input inside the dropdown (in `tree` mode, auto-enabled when >= 6 options unless set). */
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
  componentId?: string;
  icon?: React.ReactNode;
  hideIfDenied?: boolean;
};

export type TreeBranchNode = {
  key: string;
  name: string;
  depth: number;
  parentKey: string | null;
  children: TreeBranchNode[];
  options: SelectOption[];
  totalLeafCount: number;
  containsSelected: boolean;
};

export type OptionTreeData = {
  rootBranches: TreeBranchNode[];
  rootOptions: SelectOption[];
  allBranchKeys: string[];
  selectedBranchTrail: string[];
};

export type NavigableItem =
  | {
      kind: "group";
      id: string;
      groupKey: string;
      parentKey: string | null;
      depth: number;
      hasChildren: boolean;
    }
  | {
      kind: "option";
      id: string;
      option: SelectOption;
      parentKey: string | null;
      depth: number;
    };

export const SELECT_SIZE = {
  sm: { h: "h-8", text: "text-xs", px: "px-2.5" },
  md: { h: "h-10", text: "text-sm", px: "px-3" },
  lg: { h: "h-12", text: "text-base", px: "px-4" },
} as const;
