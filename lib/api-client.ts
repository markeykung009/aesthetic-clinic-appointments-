export async function readApiResponse<T>(response: Response): Promise<T> {
  const json = await response.json();
  if (!response.ok) throw json.error ?? { code: "UNKNOWN" };
  return json as T;
}
