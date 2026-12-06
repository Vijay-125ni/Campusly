const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

async function request(path, { signal, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      signal,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof TypeError) {
      throw new Error("Could not reach the API. Check that the backend is running.");
    }
    throw error;
  }

  if (response.status === 204) return null;

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      throw new Error("The API returned an invalid response.");
    }
  }

  if (!response.ok) {
    const error = new Error(payload?.error || `Request failed (${response.status}).`);
    error.details = payload?.details || {};
    throw error;
  }

  return payload;
}

export async function listStudents(search, signal) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  const query = params.toString();
  const response = await request(`/api/students${query ? `?${query}` : ""}`, { signal });
  return response.data;
}

export async function createStudent(values) {
  const response = await request("/api/students", {
    method: "POST",
    body: JSON.stringify(values),
  });
  return response.data;
}

export async function updateStudent(id, values) {
  const response = await request(`/api/students/${id}`, {
    method: "PUT",
    body: JSON.stringify(values),
  });
  return response.data;
}

export function deleteStudent(id) {
  return request(`/api/students/${id}`, { method: "DELETE" });
}
