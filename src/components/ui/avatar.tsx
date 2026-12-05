import { cn } from "@/lib/utils";
import * as AvatarPrimitive from "@rn-primitives/avatar";

function Avatar({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      className={cn(
        "relative flex size-8 shrink-0 overflow-hidden rounded-full",
        className,
      )}
      {...props}
    />
  );
}

type AvatarImageProps = Omit<
  React.ComponentProps<typeof AvatarPrimitive.Image>,
  "children"
> & {
  children?: React.ReactNode;
};

// @rn-primitives' public ImageProps exposes slotted children, but its inferred
// component signature narrows them away. Runtime `asChild` uses the Slot.
const AvatarImagePrimitive =
  AvatarPrimitive.Image as unknown as React.ComponentType<AvatarImageProps>;

function AvatarImage({ className, ...props }: AvatarImageProps) {
  return (
    <AvatarImagePrimitive
      className={cn("aspect-square size-full", className)}
      {...props}
    />
  );
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      className={cn(
        "bg-muted flex size-full flex-row items-center justify-center rounded-full",
        className,
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarFallback, AvatarImage };
