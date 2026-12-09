import { Check, Copy } from "@langfuse/icons";

import { Button } from "@/src/components/design-system/Button/Button";
import { useCopyToClipboard } from "@/src/hooks/useCopyToClipboard";

type CopyButtonProps = {
  text: string;
  value: string;
  onAfterCopy: () => void;
};

/** A labelled copy button that says "Copied" for a moment. */
export function CopyButton({ text, value, onAfterCopy }: CopyButtonProps) {
  const { copy, isCopied } = useCopyToClipboard();
  return (
    <Button
      text={isCopied ? "Copied" : text}
      icon={isCopied ? Check : Copy}
      variant="secondary"
      size="sm"
      onClick={() => {
        copy(value)
          .then(onAfterCopy)
          .catch(() => undefined);
      }}
    />
  );
}
