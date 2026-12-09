import { BookOpen } from "@langfuse/icons";

import {
  GET_STARTED_HREF,
  INTEGRATIONS_HREF,
  type GuideLink,
} from "../../constants/guides";
import { INTEGRATION_LOGOS } from "../../constants/integrationMarks";
import { ActionPill } from "../ActionPill/ActionPill";

type ManualSetupLineProps = {
  onAfterClick: (link: GuideLink) => void;
};

/** Setting up by hand, under the prompt: the get-started guide and every integration, as two matching links. */
export function ManualSetupLine({ onAfterClick }: ManualSetupLineProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-5">
      <p className="text-muted-foreground text-sm">
        Prefer to set it up by hand?
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <ActionPill
          text="Read the guide"
          lead={{ icon: BookOpen }}
          href={GET_STARTED_HREF}
          onAfterClick={() => onAfterClick("docs")}
        />
        <ActionPill
          text="Browse 100+ integrations"
          lead={{ marks: INTEGRATION_LOGOS.map(({ mark }) => mark) }}
          href={INTEGRATIONS_HREF}
          onAfterClick={() => onAfterClick("integrations")}
        />
      </div>
    </div>
  );
}
