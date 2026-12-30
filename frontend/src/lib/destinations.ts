/**
 * "Destinations We Serve" on the International Delivery page.
 *
 * To add or remove a country, edit the `countries` list: one two-letter ISO country code per line
 * (TH Thailand, VN Vietnam, PH Philippines, HK Hong Kong, CN China, JP Japan, US United States...).
 * The map highlight, the route line and the country name all follow from the code.
 */
export const destinations = {
  origin: "SG",
  countries: [
    "MY", // Malaysia
    "ID", // Indonesia
    "AU", // Australia
    "GB", // United Kingdom
  ],
  /** Optional: show a different name from the one in the map data. */
  names: { GB: "United Kingdom" } as Record<string, string>,
  label: "Where we deliver",
  heading: "Destinations We Serve",
  intro: "We ship from Singapore to these countries and across Southeast Asia, by air, sea and land.",
  missing: "Don’t see your country?",
  missingLink: "Contact us",
  missingSubject: "International delivery: is my country covered?",
};
