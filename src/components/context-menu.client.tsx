"use client";

import * as React from "react";
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { cn } from "@bloomper/fgv-web-ui/utils";

/**
 * A menu that opens where one right-clicks, or presses for a while on a touch screen. The shared package has none, so
 * this one is built on Base UI's and looks like its dropdown menu; the items are the same in both, so
 * {@code DropdownMenuItem} and {@code DropdownMenuSeparator} go in here too.
 */
export const ContextMenu = ContextMenuPrimitive.Root;

/**
 * The area the menu is for. A menu or dialog opened from inside it is not part of it, although React passes its events
 * on here.
 */
export function ContextMenuTrigger({
  onContextMenu,
  onTouchStart,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Trigger>) {
  return (
    <ContextMenuPrimitive.Trigger
      onContextMenu={(event) => {
        onContextMenu?.(event);
        if (!event.currentTarget.contains(event.target as Node)) {
          event.preventBaseUIHandler();
        }
      }}
      onTouchStart={(event) => {
        onTouchStart?.(event);
        if (!event.currentTarget.contains(event.target as Node)) {
          event.preventBaseUIHandler();
        }
      }}
      {...props}
    />
  );
}

export function ContextMenuContent({ className, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Popup>) {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner className="isolate z-50 outline-none">
        <ContextMenuPrimitive.Popup
          className={cn(
            "bg-popover text-popover-foreground data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 z-50 max-h-(--available-height) min-w-[8rem] origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md outline-none",
            className
          )}
          {...props}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  );
}
