import { Stylist } from "@/components/Stylist";
import { sampleLooks } from "@/lib/samples";
import { currentTrends } from "@/lib/trend-research";

export const revalidate = 3600;

export default async function Page() {
  const trends = await currentTrends();
  return <Stylist looks={sampleLooks(trends)} pairs={trends.pairs.slice(0, 6)} updatedAt={trends.updatedAt} />;
}
