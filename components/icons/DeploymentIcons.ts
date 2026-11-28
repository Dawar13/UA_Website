// Deployment icons, drawn white on the blue-signal squares on a 48px grid:
// 1px strokes on half-pixel coordinates, square caps, mitred joins. Kept as
// path data so each stroke can be drawn in with pathLength.

export type DeploymentIconName = 'premises' | 'cloud' | 'chat'

export const DEPLOYMENT_ICONS: Record<DeploymentIconName, readonly string[]> = {
  // A server within a boundary: a square inside a square
  premises: [
    'M4.5 4.5H43.5V43.5H4.5Z',
    'M15.5 14.5H32.5V33.5H15.5Z',
    'M15.5 20.5H32.5M15.5 27.5H32.5',
    'M19.5 17.5H22.5M19.5 23.5H22.5M19.5 30.5H22.5',
  ],
  // Three stacked bars on a bus, joined to one node
  cloud: [
    'M3.5 8.5H29.5V15.5H3.5Z',
    'M3.5 20.5H29.5V27.5H3.5Z',
    'M3.5 32.5H29.5V39.5H3.5Z',
    'M7.5 12.5H11.5M7.5 24.5H11.5M7.5 36.5H11.5',
    'M30.5 12.5H35.5V36.5H30.5M35.5 24.5H39.5',
    'M39.5 21.5H44.5V27.5H39.5Z',
  ],
  // A speech rectangle with the chamfered corner, never a messaging logo
  chat: ['M4.5 7.5H35.5L43.5 15.5V34.5H17.5L9.5 42.5V34.5H4.5Z', 'M11.5 16.5H34.5M11.5 21.5H30.5M11.5 26.5H24.5'],
}
