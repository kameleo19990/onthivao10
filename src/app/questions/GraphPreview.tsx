import { GraphSpec } from "@/lib/types";
import { buildGraphSvg } from "@/lib/graphSvg";

export default function GraphPreview({
  hinhVe,
  revealAnswer,
}: {
  hinhVe: GraphSpec;
  revealAnswer?: boolean;
}) {
  const svg = buildGraphSvg(hinhVe, { revealAnswer });
  return (
    <div
      style={{ margin: "8px 0", maxWidth: 320 }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
