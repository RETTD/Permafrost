# Design System Strategy: The Frost & Clarity Framework

## 1. Overview & Creative North Star: "The Digital Permafrost"
This design system rejects the cluttered, utility-first aesthetics of traditional inventory apps. Instead, we embrace **The Digital Permafrost**—a creative North Star that prioritizes clarity, atmospheric depth, and a "frozen" editorial elegance. 

We move beyond standard grids by using **intentional asymmetry** and **tonal layering**. The UI should feel like looking through layers of polished ice; elements don't just sit on a screen, they are suspended within a chilled environment. We break the "template" look by using exaggerated typography scales and overlapping containers that defy the rigid box-model, creating a premium, curated experience for the modern home.

---

## 2. Colors: The Arctic Palette
Our color strategy relies on subtle temperature shifts rather than harsh structural lines.

### Core Tones
*   **Primary (#006973):** Used sparingly for high-intent actions. 
*   **Primary Container (#4DD0E1):** Our "Ice Blue" signature. Use this for large, breathable hero areas.
*   **Surface (#F6FAFE):** A crisp, cool-white base that feels fresher than standard #FFFFFF.

### The "No-Line" Rule
**Standard 1px borders are strictly prohibited.** To define sections, use background shifts. A `surface-container-low` section sitting on a `surface` background provides all the separation needed. If the eye can perceive the transition, the "line" exists without the clutter.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers. Use the surface-container tiers to create nested depth:
1.  **Base Layer:** `surface` (#F6FAFE)
2.  **Section Layer:** `surface-container-low` (#F0F4F8)
3.  **Content Cards:** `surface-container-lowest` (#FFFFFF)

### The "Glass & Gradient" Rule
To evoke a high-end "refrigerated" look, use Glassmorphism for floating navigation bars or modal headers. Apply a 20px backdrop-blur to `surface-container-lowest` at 70% opacity. For CTAs, use a subtle linear gradient from `primary` (#006973) to `primary-container` (#4DD0E1) to add "soul" and dimension.

---

## 3. Typography: Editorial Precision
We pair **Manrope** (Display/Headline) with **Inter** (Body/UI) to balance high-fashion editorial aesthetics with extreme legibility.

*   **Display-LG (Manrope, 3.5rem):** Reserved for "Hero" numbers—like the number of expiring items. It should feel authoritative and massive.
*   **Headline-MD (Manrope, 1.75rem):** Used for category titles (e.g., "Dairy & Eggs").
*   **Body-MD (Inter, 0.875rem):** The workhorse for item descriptions and quantities.
*   **Label-SM (Inter, 0.6875rem):** Used for metadata like "Added 3 days ago."

**Hierarchy Note:** Use wide letter-spacing (tracking) on Labels to maintain the "clean" feel, but keep Body text tight for readability.

---

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are too "heavy" for a fresh, icy aesthetic. We use **Tonal Layering**.

*   **The Layering Principle:** Place a `surface-container-lowest` card on a `surface-container-low` background. This creates a soft, natural lift.
*   **Ambient Shadows:** If a card must float (e.g., a "Quick Add" FAB), use a shadow with a 32px blur at 6% opacity, tinted with `primary` (#006973) rather than black.
*   **The Ghost Border:** If accessibility requires a border, use `outline-variant` (#BCC9CB) at **15% opacity**. It should be felt, not seen.
*   **Edge Softness:** All containers must follow the Roundedness Scale, primarily using **XL (1.5rem)** for main cards and **LG (1.0rem)** for nested elements. This removes all "sharpness" from the refrigerated environment.

---

## 5. Components: Fluid Primitives

### Buttons
*   **Primary:** Gradient fill (`primary` to `primary-container`), white text, `full` rounded corners.
*   **Secondary:** `secondary-container` fill with `on-secondary-container` text. No border.
*   **Tertiary:** Ghost style. Text only, using `primary` color.

### Input Fields
*   Avoid boxes. Use a `surface-container-high` (#E4E9ED) background with a soft `md` (0.75rem) corner radius. The label should sit above the field in `label-md`.

### Cards & Lists (The "Anti-Grid" Approach)
*   **Forbid dividers.** To separate food items in a list, use a `3` (1rem) spacing gap or a subtle toggle between `surface` and `surface-container-low` backgrounds.
*   **Freshness Indicators:** Use `tertiary-container` (#FFAE55) for items nearing expiration. This warm tone provides a "warning" contrast against the cool blue system.

### Signature Component: The "Frost Gauge"
A custom progress bar for food shelf-life. Use a semi-transparent `primary-fixed` track with a high-gloss, glassmorphic indicator that "melts" (gets shorter) as the date approaches.

---

## 6. Do’s and Don’ts

### Do:
*   **Do** use extreme white space. If a layout feels "full," add 20% more padding using the `10` (3.5rem) spacing token.
*   **Do** overlap images of food items over the edge of their containers to break the "boxed-in" feel.
*   **Do** use `backdrop-blur` on any element that sits over a colorful background.

### Don’t:
*   **Don’t** use pure black (#000000) for text. Use `on-surface` (#171C1F) to maintain the soft, chilled atmosphere.
*   **Don’t** use 1px dividers. If you feel the need to separate, use a `surface-variant` color block instead.
*   **Don’t** use sharp corners. Anything less than `sm` (0.25rem) is too aggressive for this system.