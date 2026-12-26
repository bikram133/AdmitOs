import { AssistantPanel } from "@/components/assistant/assistant-panel";
import { PageHeading } from "@/components/ui/page-heading";

export default function AssistantPage() {
  return (
    <>
      <PageHeading
        eyebrow="In development"
        title="AI assistant"
        description="A preview of the AI tools planned for your application journey."
      />
      <AssistantPanel />
    </>
  );
}
