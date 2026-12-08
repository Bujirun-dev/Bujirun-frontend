export const MIN_TRIP_MEMBERS = 1;
export const MAX_TRIP_MEMBERS = 6;

// 쿼리의 count(여행 인원)를 읽는다. 값이 없거나 잘못되면 기존처럼 최대 인원으로 본다.
export function parseTripMemberCount(count: string | null | undefined): number {
  const parsed = Number(count);
  if (!Number.isInteger(parsed) || parsed < MIN_TRIP_MEMBERS) return MAX_TRIP_MEMBERS;
  return Math.min(MAX_TRIP_MEMBERS, parsed);
}

// 1인 여행은 기다릴 친구가 없으므로 초대·취향분석 대기·투표 대기 단계를 건너뛴다.
export function isSoloTrip(count: string | null | undefined): boolean {
  return parseTripMemberCount(count) === 1;
}

// 취향분석 대기 → 결과(투표) 화면으로 넘길 쿼리. 대기 화면과 방장 타임아웃 모달이 같은
// 값을 써야 결과 화면이 같은 조건(인원/날짜/시간/숙소)으로 일정을 불러온다.
export function buildTripResultQuery(searchParams: Pick<URLSearchParams, "get">): string {
  const totalSlots = parseTripMemberCount(searchParams.get("count"));
  const accommodation = searchParams.get("accommodation") ?? "";
  const accommodationAddress = searchParams.get("accommodationAddress") ?? "";
  const accommodationLat = searchParams.get("accommodationLat") ?? "";
  const accommodationLng = searchParams.get("accommodationLng") ?? "";
  return new URLSearchParams({
    count: String(totalSlots),
    days: searchParams.get("days") ?? "1",
    groupId: searchParams.get("groupId") ?? "",
    name: searchParams.get("name") ?? "",
    startDate: searchParams.get("startDate") ?? "",
    endDate: searchParams.get("endDate") ?? "",
    startTime: searchParams.get("startTime") ?? "",
    endTime: searchParams.get("endTime") ?? "",
    ...(accommodation ? { accommodation } : {}),
    ...(accommodationAddress ? { accommodationAddress } : {}),
    ...(accommodationLat ? { accommodationLat } : {}),
    ...(accommodationLng ? { accommodationLng } : {}),
  }).toString();
}

// 취향분석을 끝낸 뒤 갈 화면. 혼자면 대기 없이 바로 결과로 간다.
export function getAfterTasteHref(query: string): string {
  const searchParams = new URLSearchParams(query);
  return isSoloTrip(searchParams.get("count"))
    ? `/itinerary/trips/result?${buildTripResultQuery(searchParams)}`
    : `/itinerary/trips/waiting?${query}`;
}
