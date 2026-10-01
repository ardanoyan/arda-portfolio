import { cn } from "@/lib/cn";

type ContainerProps = React.ComponentProps<"div"> & {
  as?: React.ElementType;
};

export function Container({
  as: Tag = "div",
  className,
  ...props
}: ContainerProps) {
  return (
    <Tag
      className={cn("mx-auto w-full max-w-6xl px-6 md:px-8", className)}
      {...props}
    />
  );
}
