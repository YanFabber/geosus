export function queryParams(request: Request) {
  return Object.fromEntries(new URL(request.url).searchParams);
}

export function apiError(status: number, erro: string) {
  return Response.json({ erro }, { status });
}

export function readJson(request: Request): Promise<unknown> {
  return request.json().catch(() => null);
}
