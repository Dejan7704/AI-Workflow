/** architecture.md → Environment contract and External integrations. */
export const googleMode = import.meta.env.VITE_GOOGLE_MODE
export const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''

/** Fixed scopes (NFR-002). Changing them needs a PRD/architecture update. */
export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'openid',
  'email',
  'profile',
] as const

export const USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo'
export const DRIVE_API = 'https://www.googleapis.com/drive/v3'
export const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3'
export const DATA_FILE_NAME = 'service-migration-tracker.json'
