/**
 * Materials page: the fabric introduction and its specifications.
 *
 * Each specification stays hidden on the site until it is filled in (set it
 * to text, for example `weight: "280 g/m²"`). Add only confirmed values.
 */
export const fabricIntroduction = {
  heading: "About our banana fibre fabric",
  body: `Our fabric starts with the banana stems that farmers cut down after every harvest and would otherwise burn or throw away. We buy the stems from local farmers in Rwanda.

A fibre extractor designed by local engineers separates the long fibres from the stems. The fibres are dried in the sun and then woven by hand by our artisans. The result is a natural, textured fabric.

We use it for our own bags and shoes, and we supply it to designers and businesses for fashion, home decor, upholstery and packaging. It is sold in pieces of 1 m × 50 cm, and larger or custom orders are welcome.`,
};

export const fabricSpecifications: Record<"weight" | "width" | "colours" | "minimumOrder" | "samples", string | null> = {
  weight: null,
  width: null,
  colours: null,
  minimumOrder: null,
  samples: null,
};
