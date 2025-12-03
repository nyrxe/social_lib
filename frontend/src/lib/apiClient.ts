const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface ApiError {
  error: string;
}

export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {},
    token?: string | null
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({
        error: 'An error occurred',
      }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  async get<T>(path: string, token?: string | null): Promise<T> {
    return this.request<T>(path, { method: 'GET' }, token);
  }

  async post<T>(
    path: string,
    body: unknown,
    token?: string | null
  ): Promise<T> {
    return this.request<T>(
      path,
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
      token
    );
  }

  async put<T>(
    path: string,
    body: unknown,
    token?: string | null
  ): Promise<T> {
    return this.request<T>(
      path,
      {
        method: 'PUT',
        body: JSON.stringify(body),
      },
      token
    );
  }

  async delete<T>(path: string, token?: string | null): Promise<T> {
    return this.request<T>(path, { method: 'DELETE' }, token);
  }
}

// Export a singleton instance
export const apiClient = new ApiClient();

