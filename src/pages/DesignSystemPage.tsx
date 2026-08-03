import {
  ButtonGallery,
  DisplayGallery,
  FormGallery,
  NavigationGallery,
  OverlayGallery,
} from '@/components/design-system/ComponentGallery'
import { ShowcaseSection } from '@/components/design-system/ShowcaseSection'
import { ThemeControls } from '@/components/design-system/ThemeControls'
import {
  ColorTokens,
  IconTokens,
  MotionTokens,
  RadiusTokens,
  ShadowTokens,
  SpacingTokens,
  TypographyTokens,
} from '@/components/design-system/TokenSpecimens'

const SECTIONS = [
  { id: 'color', label: 'Colour' },
  { id: 'typography', label: 'Typography' },
  { id: 'spacing', label: 'Spacing' },
  { id: 'radius', label: 'Radius' },
  { id: 'shadow', label: 'Shadows' },
  { id: 'motion', label: 'Motion' },
  { id: 'icons', label: 'Icons' },
  { id: 'buttons', label: 'Buttons' },
  { id: 'forms', label: 'Forms' },
  { id: 'display', label: 'Display' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'overlays', label: 'Overlays' },
]

/**
 * Living reference for the DropWeave design system.
 *
 * Doubles as a regression check: switching theme or accent here re-renders every
 * token and component at once, which surfaces a hardcoded colour or an
 * unreadable pairing far faster than auditing files would.
 */
export const DesignSystemPage = () => {
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-sticky border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-title text-foreground">
              DropWeave Design System
            </h1>
            <p className="text-caption text-foreground-muted">
              Every value on this page resolves through a design token.
            </p>
          </div>
          <ThemeControls />
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6">
        <nav
          aria-label="Sections"
          className="flex flex-wrap gap-x-4 gap-y-1 py-6"
        >
          {SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="rounded-xs text-caption text-foreground-muted transition-colors duration-fast ease-standard hover:text-foreground focus-ring"
            >
              {section.label}
            </a>
          ))}
        </nav>

        <main className="pb-24">
          <ShowcaseSection
            id="color"
            title="Colour"
            description="Neutral greys carry the interface. The accent is reserved for primary actions, selection, focus, progress, and links, which is what keeps it meaningful when it appears."
          >
            <ColorTokens />
          </ShowcaseSection>

          <ShowcaseSection
            id="typography"
            title="Typography"
            description="Inter, with size, line height, weight, and letter spacing bound into each token. Applying text-title sets all four at once."
          >
            <TypographyTokens />
          </ShowcaseSection>

          <ShowcaseSection
            id="spacing"
            title="Spacing"
            description="Variables are named by pixel value; Tailwind's numeric utilities step in fours. Both cover the same scale, and p-1 through p-20 spans 4px to 80px."
          >
            <SpacingTokens />
          </ShowcaseSection>

          <ShowcaseSection
            id="radius"
            title="Radius"
            description="Sharp by default. Two pixels for inline marks, four for controls, six for cards, eight for dialogs. Nothing rounder, apart from avatars and the switch thumb."
          >
            <RadiusTokens />
          </ShowcaseSection>

          <ShowcaseSection
            id="shadow"
            title="Shadows"
            description="Close to imperceptible on purpose. Depth is expressed through surface contrast and hairline borders; a shadow only seats an element that genuinely floats."
          >
            <ShadowTokens />
          </ShowcaseSection>

          <ShowcaseSection
            id="motion"
            title="Motion"
            description="Three durations and a shared easing set. Hover a row to see each one. With reduced motion enabled the tokens themselves collapse to 1ms, so everything built on them follows."
          >
            <MotionTokens />
          </ShowcaseSection>

          <ShowcaseSection
            id="icons"
            title="Icons"
            description="Lucide at four sizes. Lucide draws on a 24px grid with a 2px stroke, so off-scale sizes make stroke weight drift against neighbouring text."
          >
            <IconTokens />
          </ShowcaseSection>

          <ShowcaseSection
            id="buttons"
            title="Buttons"
            description="Six variants across three sizes. Only primary and link spend the accent."
          >
            <ButtonGallery />
          </ShowcaseSection>

          <ShowcaseSection
            id="forms"
            title="Forms"
            description="Inputs, selects, and toggles share one field style, so a select trigger and a text input line up exactly. Every control is labelled."
          >
            <FormGallery />
          </ShowcaseSection>

          <ShowcaseSection
            id="display"
            title="Display"
            description="Cards, badges, avatars, tables, and the loading and empty states that sit between them."
          >
            <DisplayGallery />
          </ShowcaseSection>

          <ShowcaseSection
            id="navigation"
            title="Navigation"
            description="Tabs in two presentations. Both are driven by arrow keys as a single tab stop."
          >
            <NavigationGallery />
          </ShowcaseSection>

          <ShowcaseSection
            id="overlays"
            title="Overlays"
            description="Dialogs, drawers, menus, tooltips, toasts, and the command palette. Focus trapping, dismissal, and collision-aware placement come from Radix."
          >
            <OverlayGallery />
          </ShowcaseSection>
        </main>
      </div>
    </div>
  )
}
