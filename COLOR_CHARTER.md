# TASKIFY Color Charter 🎨

## Overview
TASKIFY uses a beautiful **Blue, Purple & White** color system designed for a modern, professional task management application. The palette features gradient combinations for visual depth and appeal.

---

## Color Palette

### Blues (Primary Brand)
| Shade | Hex | Usage |
|-------|-----|-------|
| Blue 50 | `#EFF6FF` | Backgrounds, hover states |
| Blue 100 | `#DBEAFE` | Subtle backgrounds |
| Blue 200 | `#BFDBFE` | Borders, accents |
| Blue 300 | `#93C5FD` | Secondary elements |
| Blue 400 | `#60A5FA` | Interactive elements |
| Blue 500 | `#3B82F6` | **Primary Color** |
| Blue 600 | `#2563EB` | Hover, active states |
| Blue 700 | `#1D4ED8` | Darker accents |
| Blue 800 | `#1E40AF` | Text on light backgrounds |
| Blue 900 | `#1E3A8A` | Darkest shade |

**Use for:** Buttons, links, primary actions, highlights

### Purples (Secondary Brand)
| Shade | Hex | Usage |
|-------|-----|-------|
| Purple 50 | `#FAF5FF` | Backgrounds |
| Purple 100 | `#F3E8FF` | Light backgrounds |
| Purple 200 | `#E9D5FF` | Borders |
| Purple 300 | `#D8B4FE` | Secondary accents |
| Purple 400 | `#C084FC` | Interactive elements |
| Purple 500 | `#A855F7` | Vibrant accent |
| Purple 600 | `#9333EA` | Active states |
| Purple 700 | `#7E22CE` | Darker accents |
| Purple 800 | `#6B21A8` | Deep purple |
| Purple 900 | `#581C87` | Darkest shade |

**Use for:** Secondary actions, accents, gradients, special highlights

### Whites & Neutrals
- **White (Primary):** `#FFFFFF` - Main background
- **Light Gray:** `#F8FAFC` - Secondary background
- **Lighter Gray:** `#F1F5F9` - Tertiary background
- **Very Light:** `#FAFBFC` - Subtle backgrounds

**Use for:** Card backgrounds, content areas, clean spaces

---

## Gradients

### Primary Gradients
```css
/* Main brand gradient (135deg angle) */
--primary-gradient: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%);

/* Darker, more intense version */
--primary-gradient-hover: linear-gradient(135deg, #2563EB 0%, #7C3AED 100%);

/* Very dark for deep elements */
--primary-gradient-dark: linear-gradient(135deg, #1E40AF 0%, #6B21A8 100%);

/* Reverse direction for variation */
--primary-gradient-reverse: linear-gradient(315deg, #3B82F6 0%, #8B5CF6 100%);

/* Horizontal for headers */
--primary-gradient-horizontal: linear-gradient(90deg, #3B82F6 0%, #8B5CF6 100%);
```

### Vibrant Gradients
```css
/* Deep blue to vibrant purple */
--gradient-blue-purple: linear-gradient(135deg, #2563EB 0%, #9333EA 100%);

/* Soft, light gradient */
--gradient-light-soft: linear-gradient(135deg, #60A5FA 0%, #A855F7 100%);

/* Vivid, eye-catching */
--gradient-vivid: linear-gradient(135deg, #3B82F6 0%, #C084FC 100%);

/* Multi-stop gradient */
--gradient-sunset: linear-gradient(180deg, #3B82F6 0%, #8B5CF6 50%, #A855F7 100%);
```

### Background Gradients
```css
/* Subtle gradient backgrounds */
--bg-gradient-subtle: linear-gradient(135deg, #F0F9FF 0%, #FAF5FF 100%);

/* Light gradient backgrounds */
--bg-gradient-light: linear-gradient(135deg, #EFF6FF 0%, #F3E8FF 100%);
```

---

## Text Colors

| Variable | Hex | Usage |
|----------|-----|-------|
| `--text-primary` | `#1E293B` | Main body text |
| `--text-secondary` | `#64748B` | Secondary/muted text |
| `--text-tertiary` | `#94A3B8` | Faint/disabled text |
| `--text-white` | `#FFFFFF` | Text on dark backgrounds |
| `--text-gradient` | Gradient | Eye-catching headings |

**Dark Mode:** All text colors invert automatically when `data-theme="dark"` is set.

---

## Shadow System

```css
/* Subtle shadow for cards */
--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

/* Medium shadow for depth */
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);

/* Large shadow for elevated elements */
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);

/* Extra large shadow for modals/overlays */
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);

/* Colored gradient shadow */
--shadow-gradient: 0 10px 30px -5px rgba(59, 130, 246, 0.2), 0 5px 15px -3px rgba(139, 92, 246, 0.15);
```

---

## Utility Classes

### Text Utilities
```html
<!-- Gradient text on black background -->
<h1 class="gradient-text">Beautiful Gradient Title</h1>

<!-- Reversed gradient -->
<h2 class="gradient-text-reverse">Alternate Style</h2>

<!-- Vibrant blue-purple gradient -->
<h3 class="gradient-text-vibrant">Eye-Catching</h3>
```

### Background Utilities
```html
<!-- Primary blue-purple gradient -->
<div class="gradient-bg">Content</div>

<!-- Light soft gradient -->
<div class="gradient-bg-light">Content</div>

<!-- Vibrant gradient -->
<div class="gradient-bg-vibrant">Content</div>

<!-- Sunset multi-stop gradient -->
<div class="gradient-bg-sunset">Content</div>

<!-- Subtle gradient background -->
<div class="bg-subtle-gradient">Content</div>
```

### Border Utilities
```html
<!-- Gradient border with rounded corners -->
<div class="gradient-border">Content</div>

<!-- Light gradient border -->
<div class="gradient-border-light">Content</div>

<!-- Solid blue border -->
<div class="gradient-border-blue">Content</div>

<!-- Solid purple border -->
<div class="gradient-border-purple">Content</div>
```

### Shadow Utilities
```html
<!-- Colored shadow -->
<div class="shadow-gradient">Content</div>

<!-- Large colored shadow -->
<div class="shadow-lg-gradient">Content</div>
```

### Button Utilities
```html
<!-- Primary gradient button -->
<button class="btn-primary">Primary Action</button>

<!-- Secondary purple button -->
<button class="btn-secondary">Secondary Action</button>

<!-- Ghost button (transparent) -->
<button class="btn-ghost">Ghost Action</button>
```

### Card Utilities
```html
<!-- Blue-tinted card -->
<div class="card-gradient">Content</div>

<!-- Purple-tinted card -->
<div class="card-gradient-purple">Content</div>

<!-- Both blue and purple tinted -->
<div class="card-gradient-both">Content</div>
```

### Badge Utilities
```html
<!-- Blue badge -->
<span class="badge-blue">Label</span>

<!-- Purple badge -->
<span class="badge-purple">Label</span>

<!-- Gradient badge -->
<span class="badge-gradient">Label</span>
```

---

## Animations

```css
/* Fade in with slide up */
.animate-fadeIn { animation: fadeIn 0.3s ease forwards; }

/* Slide in from left */
.animate-slideIn { animation: slideIn 0.3s ease forwards; }

/* Slide in from right */
.animate-slideInRight { animation: slideInRight 0.3s ease forwards; }

/* Slide in from bottom */
.animate-slideUp { animation: slideUp 0.3s ease forwards; }

/* Pulsing effect */
.animate-pulse { animation: pulse 2s ease-in-out infinite; }

/* Loading shimmer effect */
.animate-shimmer { animation: shimmer 2s infinite; }

/* Animated gradient shift */
.animate-gradient { animation: gradientShift 3s ease infinite; }

/* Glowing effect */
.animate-glow { animation: glow 2s ease-in-out infinite; }
```

---

## Functional Colors

### Status Colors
| Status | Hex | Usage |
|--------|-----|-------|
| Success | `#22C55E` | Completed, active |
| Warning | `#F59E0B` | Pending, caution |
| Error | `#EF4444` | Failed, delete |
| Info | `#3B82F6` | Information |

### Priority Colors
| Priority | Hex | Usage |
|----------|-----|-------|
| High | `#EF4444` | Critical tasks |
| Medium | `#F59E0B` | Standard tasks |
| Low | `#22C55E` | Low-priority tasks |

---

## Implementation Examples

### Example 1: Hero Section
```html
<section class="gradient-bg min-h-screen flex items-center justify-center">
  <div class="text-center">
    <h1 class="gradient-text text-4xl font-bold">Welcome to TASKIFY</h1>
    <p class="text-text-secondary mt-4">Manage your tasks beautifully</p>
    <button class="btn-primary mt-8">Get Started</button>
  </div>
</section>
```

### Example 2: Card Component
```html
<div class="card-gradient-both p-6 shadow-gradient">
  <div class="flex items-center gap-3">
    <div class="w-12 h-12 rounded-lg gradient-bg"></div>
    <div>
      <h3 class="font-semibold text-text-primary">Card Title</h3>
      <p class="text-sm text-text-secondary">Subtitle</p>
    </div>
  </div>
</div>
```

### Example 3: Button Group
```html
<div class="flex gap-3">
  <button class="btn-primary">Primary</button>
  <button class="btn-secondary">Secondary</button>
  <button class="btn-ghost">Cancel</button>
</div>
```

### Example 4: Gradient Border Card
```html
<div class="gradient-border p-6">
  <h2 class="gradient-text mb-4">Featured Section</h2>
  <p class="text-text-secondary">Content goes here</p>
</div>
```

---

## Dark Mode Support

All colors automatically adjust when dark mode is enabled:

```html
<!-- Enable dark mode -->
<html data-theme="dark">
  <!-- Colors automatically switch -->
</html>
```

Key dark mode changes:
- Backgrounds become dark
- Text becomes light
- Borders become darker
- Gradients adapt for readability

---

## Spacing & Radius

```css
/* Border Radius */
--radius-sm: 4px;      /* Small elements */
--radius-md: 8px;      /* Buttons, inputs */
--radius-lg: 12px;     /* Cards, modals */
--radius-xl: 16px;     /* Large components */
--radius-full: 9999px; /* Badges, pills */

/* Transitions */
--transition-fast: 150ms ease;           /* Quick interactions */
--transition-normal: 250ms ease;         /* Standard animations */
--transition-slow: 350ms ease;           /* Smooth animations */
--transition-smooth: 300ms cubic-bezier(...); /* Premium feel */
```

---

## Best Practices

✅ **DO:**
- Use primary gradient for main CTAs (Call-to-Action buttons)
- Apply subtle gradients to backgrounds for depth
- Use white backgrounds for content areas
- Combine blue + purple for visual hierarchy
- Apply shadows to floating/elevated elements
- Use gradient text for headings

❌ **DON'T:**
- Mix too many different gradients on one page
- Use primary gradient on every element (reserve for importance)
- Place text directly on vibrant gradients without contrast testing
- Ignore dark mode adjustments
- Use status colors for branding (reserve for semantic meaning)

---

## Color Accessibility

- All text colors meet WCAG AA contrast standards
- Gradient overlays include safe color fallbacks
- Interactive elements have clear focus states
- Status colors are distinguishable for colorblind users (combined with icons/text)

---

## CSS Variables Reference

Access any color in your CSS:

```css
/* Colors */
color: var(--primary-blue);
background: var(--primary-gradient);
border-color: var(--border-light);

/* Shadows */
box-shadow: var(--shadow-gradient);

/* Animations */
transition: all var(--transition-normal);
```

---

## Updates & Maintenance

- All color variables are centralized in `/src/index.css`
- Dark mode variants are defined in `[data-theme="dark"]` block
- Utility classes can be extended without modifying core colors
- Add new gradients as needed in the gradients section

---

**Last Updated:** 2026-06-08  
**Version:** 1.0  
**Color Charter:** Blue (#3B82F6) + Purple (#8B5CF6) + White (#FFFFFF)
