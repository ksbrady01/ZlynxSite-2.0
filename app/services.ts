export const services = [
  {
    name: "Grounds maintenance",
    image: "grounds",
    alt: "A groundskeeper carefully shaping a hedge in late afternoon sunlight",
    text: "Landscaping and routine grounds care keep outdoor areas welcoming, from the hedges at your entrance to the grounds across your campus.",
  },
  {
    name: "Custodial & aseptic cleaning",
    image: "cleaning",
    alt: "A cleaner sanitizing a glass panel",
    text: "Our teams handle daily janitorial work and specialized aseptic cleaning. For healthcare facilities, we work with registered executive housekeepers to maintain quality standards.",
  },
  {
    name: "Floor care",
    image: "floors",
    alt: "A walk-behind scrubber cleaning a polished lobby floor",
    text: "Dedicated crews clean and maintain the floors in your lobbies, corridors and shared spaces. We schedule work around your operating hours and foot traffic.",
  },
  {
    name: "Administrative staffing",
    image: "office",
    alt: "A front desk professional welcoming a visitor",
    text: "Pre-screened front office and administrative staff greet visitors and support your team. Arrange temporary coverage for an absence or ongoing help for a busy department.",
  },
];
export const options = [
  ...services.map((s) => s.name),
  "Multiple services",
  "Other",
];
