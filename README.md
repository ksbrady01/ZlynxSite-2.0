# ZLynx Enterprise

Next.js App Router, TypeScript, Tailwind CSS 4, GSAP and ScrollTrigger. The site uses local fonts, WebP photos and SVG logos. The six public pages correspond to the original HTML pages. Legacy URLs redirect to their new equivalents.

## Run

Use Node 22 or 24 with npm. Install dependencies with `npm ci`. Run `npm run dev` for local development. Use `npm run lint`, `npm run build` and then `npm start` for a production build. A Node server is required for the inquiry endpoint.

## Inquiries

The service and employment forms POST to `/api/inquiries`. By default the server appends each accepted record to `.data/inquiries.ndjson`. For a self-hosted server, set `INQUIRY_DIR` to a private, writable, persistent directory outside the public tree. Restrict access to the people handling inquiries. The local file does not send notifications.

For hosted deployments with ephemeral storage, set `INQUIRY_WEBHOOK_URL` on the server to a trusted HTTPS endpoint. This replaces local storage. The receiver must accept a JSON object with id, created, kind, name, email, topic and message, and return HTTP 2xx within eight seconds. Keep the URL private. Test receipt before launch. Configure rate limits, retention and your privacy notice for production.

## Content and motion

- The home intro plays once per tab. The footer offers a replay. Reduced motion skips automatic playback and animated transitions.
- Service text and photography references are in app/services.ts. Company information, partners, phone, fax and address were adapted from zlynxenterprise.com. Confirm current contact information, certifications and partner details before publishing.
- Public assets include the Z symbol and light and dark vector wordmarks. All seven photos are AI-generated illustrations and do not document actual teams, clients or properties.

## Guided forms and assistant

Both inquiry paths use six steps including a final review. Visitors can select a choice or type its letter once the form has focus. Enter advances text questions. Shift + Enter adds a line to the details. The review screen allows individual edits. Only explicit submission on review sends the inquiry. Drafts live in browser memory.

The virtual assistant uses the bundled MiniLM sentence embedding model through ONNX Runtime for semantic matching against ZLynx examples, plus explicit rules for contact, scheduling, jobs and service names. It selects approved answers and takes a service selection into the inquiry. Update answers and examples in app/api/assistant/route.ts and service information in app/services.ts. It does not offer live availability or prices. Assistant messages go to the site's own API and are not stored by the assistant or forwarded to an external AI service. The virtual assistant is separate from the inquiry endpoint.

Deploy with the models/minilm folder, its license, and onnxruntime-node native binaries available to the Node process. Use a compatible Node host, not an edge runtime. Run a test after deployment by asking about temporary front desk coverage, following up about price, and starting a service request. Add request throttling at your reverse proxy before opening to public traffic.
