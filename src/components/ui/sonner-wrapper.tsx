"use client";

// Sonner is used as the toast implementation. This file re-exports
// the Radix toast primitives used by shadcn/ui patterns so existing
// component references resolve without breaking the build.

import * as React from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { toast as sonnerToast } from "sonner";

export const ToastProvider = ToastPrimitives.Provider;
export const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={[
      "fixed top-0 z-[100] flex max-h-[40vh] w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:max-h-[35vh]",
      className,
    ].filter(Boolean).join(" ")}
    {...props}
  />
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;

export const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close
    ref={ref}
    className={[
      "inline-flex items-center justify-center rounded-md p-1 text-red-500",
      className,
    ].filter(Boolean).join(" ")}
    {...props}
  />
));
ToastClose.displayName = ToastPrimitives.Close.displayName;

export const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Title
    ref={ref}
    className={["font-semibold", className].filter(Boolean).join(" ")}
    {...props}
  />
));
ToastTitle.displayName = ToastPrimitives.Title.displayName;

export const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Description
    ref={ref}
    className={["text-sm", className].filter(Boolean).join(" ")}
    {...props}
  />
));
ToastDescription.displayName = ToastPrimitives.Description.displayName;

export const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Action
    ref={ref}
    className={[
      "inline-flex items-center justify-center rounded-md border bg-transparent px-3 py-1 font-medium text-primary transition-colors hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
      className,
    ].filter(Boolean).join(" ")}
    {...props}
  />
));
ToastAction.displayName = ToastPrimitives.Action.displayName;

export type Toast = {
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  action?: React.ReactNode;
  [key: string]: any;
};

export function useToast() {
  return {
    toast: (props: Toast) => {
      return sonnerToast(props.title ?? "", {
        description: typeof props.description === "string" ? props.description : undefined,
        action: undefined,
      });
    },
  };
}
