/** Reviewed copy for the seven exact product records in the December 7 cohort.
 * Titles and specifications are guarded against changed source records. */
export const INDEXED_PRODUCT_COPY: Readonly<Record<string, { original: string; title: string; anchor: string; copy: string }>> = {
  "6a45389b4a06e00a2f00683c": {
    "original": "Keep Texas Red Sticker | Texas Flag Outline, Patriotic Red White Blue",
    "title": "Keep Texas Red Texas Flag Vinyl Sticker",
    "anchor": "not waterproof",
    "copy": "Glossy vinyl sticker featuring a distressed red, white and blue Texas outline. Suitable for clean, dry, smooth surfaces such as a laptop or notebook. It is not waterproof; avoid outdoor exposure and wet surfaces. Permanent acrylic adhesive and scratch-resistant finish. Clean with a soft, dry cloth."
  },
  "6a500b2ff2038250b80cad63": {
    "original": "Keep Texas Red Tee | Longhorn Skull Western Cowboy Texas Flag Typography",
    "title": "Keep Texas Red Longhorn Skull Tee",
    "anchor": "4.3 oz",
    "copy": "A lightweight 4.3 oz cotton crew-neck tee with a vintage Keep Texas Red longhorn skull design. Ribbed collar, shoulder tape and side seams help retain shape. Machine wash cold, tumble dry low, do not bleach or dry-clean, and iron on low heat."
  },
  "6a442df46ffc0e3b360ce6bd": {
    "original": "Keep Texas Red T-Shirt | Texas Outline, Star, Political Slogan",
    "title": "Keep Texas Red Texas Outline & Star T-Shirt",
    "anchor": "6.1 oz",
    "copy": "Heavyweight 6.1 oz ring-spun US cotton tee with a garment-dyed finish, relaxed fit and Texas outline and star design. The construction includes tubular knit, a sewn-in label and double-needle stitching. Machine wash cold, tumble dry low, do not bleach or dry-clean, and iron on low heat."
  },
  "6a52e202fd678250810a14fd": {
    "original": "Texas Flag Longhorn Skull Tumbler 20oz | Rustic Western Rodeo",
    "title": "Texas Flag Longhorn Skull 20 oz Tumbler",
    "anchor": "20oz capacity",
    "copy": "20 oz double-wall, vacuum-insulated stainless steel tumbler with distressed Texas flag and longhorn skull artwork. It has a glossy full-wrap print, clear push-on lid and rubber gasket. Not advertised as leakproof. Dishwasher-safe; wash by hand with warm water and dish soap if preferred."
  },
  "6a550682b08986747003b066": {
    "original": "Keep Texas Red T-Shirt | Texas Sunset Typography Retro State Pride",
    "title": "Keep Texas Red Retro Texas Sunset T-Shirt",
    "anchor": "varies by color blends",
    "copy": "Lightweight softstyle crew-neck tee with a retro Texas sunset and Keep Texas Red lettering. Ring-spun cotton content varies by color blend. Tubular knit, ribbed collar and shoulder tape. Wash cold with similar colors, tumble dry low, do not bleach or dry-clean, and iron on low heat."
  },
  "6a45407bf91b2ba6ea0c1afc": {
    "original": "Keep Texas Red Cap | Texas State Outline, Patriotic Red Hat",
    "title": "Keep Texas Red Embroidered Texas Cap",
    "anchor": "100% cotton twill",
    "copy": "Low-profile, unstructured cap with Texas outline embroidery, cotton twill construction, reinforced inside seams and adjustable hook-and-loop closure. Spot clean with warm water and dish soap; use a soft-bristled brush for stubborn marks. Do not soak the entire cap."
  },
  "6a466888b706a0bfc50e0a2e": {
    "original": "Texas Flag Outline T-Shirt | Keep TX Red Texas State Graphic",
    "title": "Keep TX Red Texas Flag Outline T-Shirt",
    "anchor": "153 g/m²",
    "copy": "Lightweight ring-spun cotton tee with the Texas flag outline, steer skull and Keep TX Red lettering. The published fabric weight is 153 g/m². Tubular knit, ribbed collar and shoulder tape. Machine wash cold with similar colors, tumble dry low, do not bleach or dry-clean, and iron on low heat."
  }
};

/** Shop-authored buying guidance, derived from reviewed specifications, not simulated
 * first-hand testing. Exact products only; shown with the same source guard as copy. */
export const INDEXED_PRODUCT_BUYING_GUIDES: Readonly<Record<string, {
  choice: string;
  check: string;
  comparison: { id: string; label: string };
}>> = {
  "6a45389b4a06e00a2f00683c": {
    choice: "Choose this distressed flag outline for a dry indoor surface where a permanent graphic is wanted. The glossy finish and permanent adhesive make it a different choice from a removable decal; do not buy it for a car exterior, outdoor cooler or dishwasher.",
    check: "Measure the flat area before selecting a size; leave room around seams, hinges and rounded edges. A larger decal may not lie flat on a curved device. Clean and dry the surface before applying.",
    comparison: { id: "6a466888b706a0bfc50e0a2e", label: "Texas flag outline tee — a wearable graphic instead of a permanent adhesive" },
  },
  "6a500b2ff2038250b80cad63": {
    choice: "The longhorn skull and vintage typography are the central design features. The published 4.3 oz fabric is this tee’s own specification. For a relaxed garment-dyed alternative, compare the outline-and-star design; its exact current fabric weight is not reconfirmed.",
    check: "Compare the selected size against a tee you already wear comfortably before ordering. Fabric weight does not establish the garment's measurements or guarantee a particular fit.",
    comparison: { id: "6a442df46ffc0e3b360ce6bd", label: "Garment-dyed outline-and-star tee" },
  },
  "6a442df46ffc0e3b360ce6bd": {
    choice: "This version pairs a simple state outline and star with the heavier 6.1 oz garment-dyed fabric and relaxed cut. If you want the outline motif but prefer a lighter ring-spun tee with additional graphic detail, compare the flag-outline version instead.",
    check: "The manufacturer's relaxed-fit description is not a numerical size chart. Select the size using a garment you know and check the color-specific mockup; the garment-dyed finish can look different from a standard solid-color shirt.",
    comparison: { id: "6a466888b706a0bfc50e0a2e", label: "Lightweight flag-outline tee with steer skull and lettering" },
  },
  "6a52e202fd678250810a14fd": {
    choice: "Choose the tumbler for a reusable 20 oz stainless steel vessel carrying the longhorn and distressed flag design around the sides. The gasket and push-on lid are not a sealed travel-bottle closure; do not choose it for carrying loose in a bag.",
    check: "Confirm 20 oz meets your usual drink volume. Cup-holder fit and heat-retention duration have not been independently measured by KTR; check the dimensions with us before ordering if either matters.",
    comparison: { id: "6a500b2ff2038250b80cad63", label: "Longhorn skull tee — a related Western graphic on apparel" },
  },
  "6a550682b08986747003b066": {
    choice: "The retro sunset lettering, rather than a plain Texas outline, is the main visual difference. Choose this softstyle construction for a lightweight tee, or compare the outline-and-star design for a relaxed garment-dyed alternative; its exact current fabric weight is not reconfirmed.",
    check: "Different colors can have different fiber blends. Choose the specific color first, then check its available sizes and price; do not assume every color combination has the same composition or cost.",
    comparison: { id: "6a442df46ffc0e3b360ce6bd", label: "Garment-dyed outline-and-star tee" },
  },
  "6a45407bf91b2ba6ea0c1afc": {
    choice: "This embroidered state outline is on a low-profile, unstructured cap, not a stiff high-crown trucker hat. The adjustable hook-and-loop closure is useful if you prefer to adjust the fit rather than pick a fixed cap size.",
    check: "One size is not a measured head-circumference range. If hat fit is a concern, ask for the closure range before ordering. Because the design is embroidery, spot cleaning is preferable to soaking the entire cap.",
    comparison: { id: "6a442df46ffc0e3b360ce6bd", label: "Texas outline-and-star tee for a coordinating state motif" },
  },
  "6a466888b706a0bfc50e0a2e": {
    choice: "This tee combines the flag-shaped state outline, steer skull and lettering in one graphic. Its own published 153 g/m² fabric weight is about 4.5 oz/yd². Compare the garment-dyed state-outline design for a different graphic and cut; its exact current fabric weight is not reconfirmed.",
    check: "Fabric weight is not a measure of print durability or fit. Review the chosen color's image for contrast with the flag design and check the available size before buying.",
    comparison: { id: "6a442df46ffc0e3b360ce6bd", label: "Garment-dyed outline-and-star tee" },
  },
};
