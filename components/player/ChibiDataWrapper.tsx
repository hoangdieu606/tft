import MatchList from "./MatchList";

interface ChibiDataWrapperProps {
  region: string;
  puuid: string;
  queueId: number | null;
  chibiDataPromise: Promise<Record<string, string>>;
}

export default async function ChibiDataWrapper({
  region,
  puuid,
  queueId,
  chibiDataPromise,
}: ChibiDataWrapperProps) {
  const chibiData = await chibiDataPromise;

  return (
    <MatchList
      region={region}
      puuid={puuid}
      queueId={queueId}
      chibiData={chibiData}
    />
  );
} 