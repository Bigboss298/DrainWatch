import axios from 'axios';

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { error?: string; errors?: string[] } | undefined;
    if (data?.error) return data.error;
    if (data?.errors?.length) return data.errors.join(', ');
    if (!error.response)
      return 'The DrainWatch API could not be reached. Check that the backend is running.';
    return `Request failed (${error.response.status}).`;
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}
