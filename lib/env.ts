export function getEnvVar(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not defined`);
  }
  return value;
}


export const API_URL = getEnvVar('API_URL');
export const NEXTAUTH_SECRET = getEnvVar('NEXTAUTH_SECRET');
export const NEXTAUTH_URL = getEnvVar('NEXTAUTH_URL');