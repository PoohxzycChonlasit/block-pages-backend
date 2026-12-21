const apiPrefix = import.meta.env.BASE_URL === '/board/' ? '' : '/api';

export async function request(
  path,
  { token, method = 'GET', body, signal, asImage = false } = {}
) {
  const headers = {};
  const multipart = body instanceof FormData;

  if (token) headers.Authorization = 'Bearer ' + token;
  if (body !== undefined && !multipart)
    headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(apiPrefix + path, {
      method,
      headers,
      signal,
      body: multipart
        ? body
        : body === undefined
          ? undefined
          : JSON.stringify(body)
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error(
      'Could not reach the API. Check that the backend is running.'
    );
  }

  if (response.status === 204) return null;
  if (response.ok && asImage) return response.blob();

  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    const error = new Error(
      result?.error ||
        result?.message ||
        (response.status >= 500
          ? 'The API is unavailable. Check that the backend is running.'
          : 'The request could not be completed.')
    );
    error.status = response.status;
    throw error;
  }

  return result;
}
