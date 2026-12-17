import { match } from "./model";
import { services, options } from "../../services";
export const runtime = "nodejs";
const examples: Record<string, string[]> = {
  grounds: [
    "Landscaping and grounds maintenance",
    "Can you cut the grass, trim bushes and maintain our yard?",
    "Our campus needs a gardening crew",
    "outdoor maintenance for our building",
  ],
  cleaning: [
    "Cleaning services",
    "custodial or janitorial staff",
    "Does your team sanitize hospitals?",
    "aseptic cleaning and disinfection",
    "I need someone to keep our offices clean",
    "housekeeping for healthcare facilities",
  ],
  floors: [
    "Floor care",
    "How do I get lobby floors cleaned?",
    "maintain tile and hallways",
    "polish the floors",
  ],
  office: [
    "Front desk and administrative staffing",
    "Can you provide temporary workers?",
    "We are short staffed at reception",
    "We need a receptionist to cover someone's leave",
    "admin help for my office",
  ],
  jobs: [
    "how do I apply for a job?",
    "join your team",
    "employment and career opportunities",
    "Are you hiring?",
    "I want to work for you",
    "send my resume",
  ],
  estimate: [
    "How much does it cost?",
    "What are your prices?",
    "Request a price quote",
    "Can I get a bid for our contract?",
    "Give me an estimate",
    "what is the rate",
  ],
  schedule: [
    "How often can you visit?",
    "can you work nights or on weekends?",
    "What schedules do you offer?",
    "around the clock coverage",
    "how about once a week",
    "How often?",
    "Can we get daily service?",
  ],
  hours: [
    "when is your office open",
    "business hours",
    "when can I visit or call you",
  ],
  address: [
    "Where is your office located?",
    "Give me directions",
    "What is your address?",
    "Where are you based?",
  ],
  area: [
    "What states do you work in?",
    "Do you serve Dallas?",
    "Do you service my city?",
    "Which areas do you serve?",
    "Can I get work done outside of Texas?",
    "How far do you travel?",
  ],
  contact: [
    "phone number",
    "how can I contact a person?",
    "I want to talk to a human",
    "how do I reach your office",
    "email address",
    "fax",
  ],
  certifications: [
    "What certifications do you have?",
    "Are you a minority or veteran owned business?",
    "SBA small business credentials",
    "Is this company certified?",
  ],
  about: [
    "Tell me about ZLynx Enterprise",
    "Who started this company?",
    "when were you founded?",
    "ownership and history",
    "Who is Clarence Williams?",
  ],
  partners: [
    "Who are your partners?",
    "APEX limited",
    "What does Zeitgeist Expressions do?",
    "Vocational rehabilitation, medical staffing or counseling",
  ],
  government: [
    "Which businesses do you work with?",
    "government contracts",
    "do you work with local authorities or federal agencies?",
    "Do you do public sector work?",
    "Who do you serve?",
  ],
  training: [
    "how do you screen employees?",
    "Are workers trained in safety?",
    "how do you ensure quality?",
  ],
  mission: [
    "what is your mission?",
    "do you hire veterans?",
    "Tell me about local hiring",
    "How do you support the community?",
  ],
  services: [
    "What do you guys do?",
    "What does your company do?",
    "Can you help?",
    "What do you offer?",
    "List all your services",
    "what kind of work do you do?",
    "What services do you provide?",
    "help me find a service",
    "what can you help me with?",
    "I need help with my facility",
  ],
};
const answers: Record<string, string> = {
  jobs: "We hire locally and prioritize returning veterans. I can start an employment inquiry where you can share your interests, experience and availability. The team can confirm current openings.",
  estimate:
    "Pricing depends on the location, scope and frequency of work. Include the facility size, schedule and preferred start date in your request so the team can prepare an estimate.",
  schedule:
    "ZLynx can arrange daily, weekly or monthly visits and 24/7 staffing. Include your preferred days and shifts in the request so the team can confirm availability.",
  hours:
    "Office hours aren’t published. Please call 512.451.8828 before visiting. Round-the-clock staffing is available by arrangement.",
  address:
    "ZLynx Enterprise is based at 6448 Highway 290 East, Suite E107, Austin, Texas 78723. Please call before visiting.",
  area: "We’re based in Austin and hire locally where contracts are fulfilled. To check coverage, share the city and location in your request or call 512.451.8828.",
  contact:
    "Call ZLynx at 512.451.8828 or fax 512.467.9808. To leave a message with your email address, use the inquiry form below.",
  certifications:
    "ZLynx lists Veteran Owned, Service Disabled Veteran Owned and SBA Minority Small Business Entity credentials, plus Texas DBE and Austin MBE certifications. Contact the team for current documents.",
  about:
    "Clarence Williams, a service-disabled veteran with over 30 years of government contracting experience, founded ZLynx Enterprise in 2004. His focus was building and grounds maintenance.",
  partners:
    "APEX Limited provides registered executive housekeepers for quality control. Zeitgeist Expressions extends our work into medical staffing, vocational rehabilitation and counseling.",
  government:
    "We support federal, state and local contracts with facility care and administrative staff. For a specific solicitation, include the scope, location and response deadline in your inquiry.",
  training:
    "ZLynx pre-screens workers for technical skills and provides ongoing training in job performance and safety. For healthcare cleaning, our housekeeping partner supports quality control.",
  mission:
    "We aim to create meaningful jobs in the communities where we work. Returning veterans receive priority in hiring.",
  services:
    "We provide landscaping and grounds maintenance, custodial and aseptic cleaning, floor care, and administrative staffing. Which service would you like to explore?",
  hello:
    "Hello! I can explain our services, help you request a quote, or get you started on a job inquiry. What do you have in mind?",
  thanks:
    "You’re welcome. Is there anything else you’d like to know about ZLynx?",
  unknown:
    "I don’t have verified information about that. I can help with ZLynx services, contracts, jobs and contact details. For anything else, call our Austin office at 512.451.8828.",
};
const tests = [
  /\b(landscap\w*|grounds?|lawn|mowing|grass|gardening|hedges?)\b/i,
  /\b(clean(ing|ers?)?|custodia\w*|janitor\w*|housekeeping|aseptic|disinfect\w*|sanitiz\w*)\b/i,
  /\bfloors?\b/i,
  /\b(admin(istrative)?|reception\w*|front desk|temp(orary)? (help|staff\w*)|office staff\w*)\b/i,
];
export async function POST(req: Request) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 403 });
  const data = await req.json().catch(() => null);
  const q = typeof data?.message === "string" ? data.message.trim() : "";
  if (!q || q.length > 600) return new Response(null, { status: 400 });
  const previous = options.includes(data.topic) ? data.topic : "";
  const found = tests
    .map((re, i) => (re.test(q) ? i : -1))
    .filter((i) => i >= 0);
  if (
    found.includes(1) &&
    found.includes(2) &&
    /floor(s)? cleaning|clean(ing)? (the |our )?floors?/i.test(q) &&
    !/(janitor|custodia|aseptic)/i.test(q)
  )
    found.splice(found.indexOf(1), 1);
  let intent = "";
  if (
    /^(hi|hello|hey|how are you|good (morning|evening|afternoon))[?!. ]*$/i.test(
      q,
    )
  )
    intent = "hello";
  else if (
    /\b(medical staffing|counseling|APEX|Zeitgeist|vocational rehabilitation)\b/i.test(
      q,
    )
  )
    intent = "partners";
  else if (
    /\b(service area|what states|which cities|areas do you|serve (in )?(?!government|federal|state|local|agencies|businesses)|work in (?!government|healthcare)|available in |travel to |service in )/i.test(
      q,
    )
  )
    intent = "area";
  else if (/^(thanks|thank you|thx)[! .]*$/i.test(q)) intent = "thanks";
  else if (
    /\b(pric\w*|quotes?|estimat\w*|costs?|rates?|how much|budget|expensive|pricing)\b/i.test(
      q,
    )
  )
    intent = "estimate";
  else if (
    /\b(phone|fax|call|speak|email|human|representative|contact|talk to)\b/i.test(
      q,
    ) &&
    !/(hours|when)/i.test(q)
  )
    intent = "contact";
  else if (
    /\b(positions?|openings?|careers?|employment|jobs?|apply|resume|join (the|your) team|hiring)\b/i.test(
      q,
    ) &&
    !/(hiring veterans|local hiring)/i.test(q)
  )
    intent = "jobs";
  else if (
    /\b(hours|open now|office open)\b/i.test(q) &&
    !/(24|staff|coverage|after hours)/i.test(q)
  )
    intent = "hours";
  else if (
    /\b(week(ly|ends?)?|monthly|daily|night\w*|often|schedule|24\/7|shifts?|after hours)\b/i.test(
      q,
    )
  )
    intent = "schedule";
  else if (
    /\b(certifi\w*|sdvosb|dbe|mbe|sba|minority|veteran.owned)\b/i.test(q)
  )
    intent = "certifications";
  else if (/\b(hire|hiring) veterans?\b/i.test(q)) intent = "mission";
  else if (
    /(what (about|else)|more|details|tell me more|yes)[?.! ]*$/i.test(q) &&
    previous &&
    !found.length
  )
    intent = services.find((s) => s.name === previous)?.image || "services";
  if (!intent) {
    const result = await match(q, examples);
    intent = result.score >= 0.52 ? result.label : "unknown";
    if (
      found.length &&
      ![
        "training",
        "partners",
        "government",
        "area",
        "mission",
        "certifications",
      ].includes(intent)
    )
      intent = services[found[0]].image;
  }
  const id = services.findIndex((s) => s.image === intent);
  const topic =
    found.length > 1
      ? "Multiple services"
      : found.length
        ? services[found[0]].name
        : id >= 0
          ? services[id].name
          : [
                "services",
                "jobs",
                "mission",
                "unknown",
                "hello",
                "partners",
                "about",
              ].includes(intent)
            ? ""
            : previous;
  const active = services.find((s) => s.name === topic);
  let text = answers[intent];
  if (id >= 0)
    text =
      found.length > 1
        ? "We can combine " +
          found.map((i) => services[i].name.toLowerCase()).join(" and ") +
          " in a single request. Include the scope and schedule for each service."
        : services[id].text;
  if (active && ["estimate", "schedule"].includes(intent))
    text =
      "For " +
      active.name.toLowerCase() +
      ", " +
      (intent === "schedule"
        ? text
        : text.charAt(0).toLowerCase() + text.slice(1));
  const action =
    intent === "jobs" || intent === "mission"
      ? "Employment"
      : ["contact", "hours", "address", "unknown", "certifications"].includes(
            intent,
          )
        ? "Call"
        : ["hello", "thanks", "services"].includes(intent)
          ? "Explore"
          : "Services";
  return Response.json({ text, topic, action, intent });
}
