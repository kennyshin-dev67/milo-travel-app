export type PlaceSuggestion = {
  id: string;
  title: string;
  subtitle: string;
};

const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

export async function searchPlaces(query: string): Promise<PlaceSuggestion[]> {
  if (!query.trim()) return [];
  if (!baseUrl) return [];
  try {
    const response = await fetch(
      `${baseUrl.replace(/\/$/, "")}/api/places/autocomplete?q=${encodeURIComponent(query)}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      },
    );
    if (!response.ok) return [];
    const data = (await response.json()) as {
      suggestions?: {
        placePrediction?: {
          placeId?: string;
          text?: { text?: string };
          structuredFormat?: {
            mainText?: { text?: string };
            secondaryText?: { text?: string };
          };
        };
      }[];
    };
    return (data.suggestions ?? []).flatMap((item) => {
      const place = item.placePrediction;
      if (!place?.placeId) return [];
      return [
        {
          id: place.placeId,
          title:
            place.structuredFormat?.mainText?.text ?? place.text?.text ?? query,
          subtitle: place.structuredFormat?.secondaryText?.text ?? "",
        },
      ];
    });
  } catch {
    return [];
  }
}
