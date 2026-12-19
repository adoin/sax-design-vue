import type { InjectionKey, Ref } from 'vue'

export const smallViewportKey: InjectionKey<Readonly<Ref<boolean>>> =
  Symbol('smallViewport')

export interface vsThemeContext {
  mobileActive: boolean
  openCode: boolean
  themeDarken: boolean
  sidebarCollapseOpen: boolean
}

export const vsThemeKey: InjectionKey<vsThemeContext> = Symbol('$vsTheme')

export interface codesandboxContext {
  url?: string
}

export const codesandboxContextKey: InjectionKey<codesandboxContext> =
  Symbol('$codesandbox')

export type activeSlotType = 0 | 1 | 2 | 3
export const activeSlotText = ['template', 'script', 'stype', 'all']

export interface DocExampleRecord {
  id: string
  component: string
  section: string
  title: string
  source: string
}
