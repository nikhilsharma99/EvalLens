# Local API

Open /docs for generated OpenAPI forms or /openapi.json for schemas. Send a known Content-Length and application/json to POST routes. Use loopback only.

- GET /api returns cases, runs, bugs, features, model and key-presence flag.
- GET /api/docs returns the user guide, evaluation guidelines, FAQ, installation notes and limitations.
- POST /api/cases accepts 1–500 case objects. POST /api/edit/{id} replaces case fields. POST /api/delete/{id} accepts {}.
- POST /api/run evaluates one case. Omit case for a standalone response. Gemini can incur charges.
- POST /api/file/{id} takes a failed run ID and {}. POST /api/bugs/{id} updates ticket metadata.
- POST /api/review/{id} accepts verdict, comment, preference and rubric entries.
- POST /api/reset with {} recreates seeded records.

Example manual request body

```json
{"title":"Fare","feature":"Translation","language":"German","expected":"Preis €40","actual":"Preis €14","provider":"Manual","model":"Candidate A","threshold":80}
```

Expect Fail with a Numbers score of zero. Error classes include 404 missing record, 409 unmet precondition, 422 invalid payload, 429 rate limiting and 502 provider failure or malformed generation.
