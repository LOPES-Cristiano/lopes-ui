'use client';

import { useMemo } from 'react';
import { ChevronDown, ChevronsDown } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import Button from '../../Button';
import Controllable from '../../Controllable';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../primitives/dropdown-menu';
import type { DataTableActionItem } from './types';

function partitionTableActions(
  tableActions: DataTableActionItem[] | undefined,
  maxInlineTableActions: number | undefined,
  containerWidth: number | null,
): { inlineActions: DataTableActionItem[]; overflowActions: DataTableActionItem[] } {
  if (!tableActions || tableActions.length === 0) {
    return { inlineActions: [], overflowActions: [] };
  }

  let maxInline: number;
  if (maxInlineTableActions !== undefined) {
    maxInline = maxInlineTableActions;
  } else if (containerWidth !== null) {
    if (containerWidth < 740) {
      maxInline = 0;
    } else if (containerWidth < 980) {
      maxInline = 1;
    } else if (containerWidth < 1280) {
      maxInline = tableActions.length > 2 ? 1 : 2;
    } else {
      maxInline = tableActions.length > 3 ? 2 : tableActions.length;
    }
  } else {
    maxInline = tableActions.length > 2 ? 1 : 2;
  }

  if (tableActions.length <= maxInline) {
    return { inlineActions: tableActions, overflowActions: [] };
  }

  const primaryActions = tableActions.filter(
    (a) => a.variant === 'primary' || a.id === 'criar' || a.id === 'novo',
  );
  const secondaryActions = tableActions.filter(
    (a) => a.variant !== 'primary' && a.id !== 'criar' && a.id !== 'novo',
  );

  const selectedInline: DataTableActionItem[] = [];
  const selectedOverflow: DataTableActionItem[] = [];

  for (const action of primaryActions) {
    if (selectedInline.length < maxInline) {
      selectedInline.push(action);
    } else {
      selectedOverflow.push(action);
    }
  }

  for (const action of secondaryActions) {
    if (selectedInline.length < maxInline) {
      selectedInline.push(action);
    } else {
      selectedOverflow.push(action);
    }
  }

  return { inlineActions: selectedInline, overflowActions: selectedOverflow };
}

export function ToolbarActionsMenu({
  tableActions,
  maxInlineTableActions,
  containerWidth,
}: {
  tableActions?: DataTableActionItem[];
  maxInlineTableActions?: number;
  containerWidth: number | null;
}) {
  const { inlineActions, overflowActions } = useMemo(
    () => partitionTableActions(tableActions, maxInlineTableActions, containerWidth),
    [tableActions, maxInlineTableActions, containerWidth],
  );

  return (
    <>
      {overflowActions.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              data-component-id="erp.data-table.more-actions"
              type="button"
              className="hidden md:inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-border/80 bg-surface text-xs font-semibold text-foreground hover:bg-muted/40 transition-[color,background-color,border-color,box-shadow,opacity] cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <ChevronsDown size={13} className="text-primary" />
              <span>Mais Ações</span>
              <span className="flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-muted text-[10px] text-foreground font-bold tabular-nums">
                {overflowActions.length}
              </span>
              <ChevronDown size={13} className="text-muted-foreground opacity-70 ml-0.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 p-1.5">
            <DropdownMenuLabel className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-2 py-1">
              Ações Rápidas
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="my-1" />
            {overflowActions.map((action) => {
              const item = (
                <DropdownMenuItem
                  key={action.id}
                  onClick={() => void action.onClick()}
                  disabled={action.disabled}
                  className={twMerge(
                    'flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors',
                    action.variant === 'danger'
                      ? 'text-danger focus:bg-danger/10'
                      : 'text-foreground focus:bg-muted/60',
                    action.buttonClassName,
                  )}
                >
                  {action.icon && (
                    <span className="shrink-0 text-muted-foreground">{action.icon}</span>
                  )}
                  <span className="flex-1 truncate">{action.label}</span>
                </DropdownMenuItem>
              );

              if (action.componentId) {
                return (
                  <Controllable key={action.id} componentId={action.componentId}>
                    {item}
                  </Controllable>
                );
              }

              return item;
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {inlineActions.map((action) => (
        <Button
          key={action.id}
          size="sm"
          variant={action.variant === 'danger' ? 'destructive' : (action.variant ?? 'outline')}
          leftIcon={action.icon}
          onClick={action.onClick}
          disabled={action.disabled}
          componentId={action.componentId}
          className={twMerge('hidden md:inline-flex w-full sm:w-auto h-8', action.buttonClassName)}
          tooltip={action.tooltip}
          tooltipPosition="bottom"
        >
          {action.label}
        </Button>
      ))}
    </>
  );
}
