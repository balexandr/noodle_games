// Shared by the hub's auth pages (/login, /auth/callback, /logout, /profile).
export const HUB_ORIGIN = 'https://noodlegames.co'
export const DEFAULT_RETURN = `${HUB_ORIGIN}/`
export const HUB_AUTH_CALLBACK = `${HUB_ORIGIN}/auth/callback`

export const NAME_MIN = 3
export const NAME_MAX = 20

// Length check only; the set_display_name RPC enforces the character set.
export function isValidDisplayName(name) {
  const length = name.trim().length
  return length >= NAME_MIN && length <= NAME_MAX
}

// Where to send the player once sign-in/out finishes (`?return=`).
export function getReturnTo(searchParams) {
  return searchParams.get('return') || DEFAULT_RETURN
}
