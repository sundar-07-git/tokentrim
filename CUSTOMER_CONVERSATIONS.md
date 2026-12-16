# Customer conversations

Notes from 16 December 2026. I spoke to seven people: five completed the questions, one declined and one was unsure. The three conversations below are the most relevant; the others are summarised at the end. Tokentrim was already built when these happened.

## Conversation 1

- **Who:** Ch. Tarun (call)
- **Role / company stage:** Founder, startup
- **Approx. monthly LLM spend:** $700–900
- **Used for:** Customer support automation, document summaries and generating responses
- **Direct quotes:**
  - "Document processing is probably the most expensive part, but I don't have an exact number."
  - "We don't want customers getting worse answers."
  - "Show the actual usage data, model comparison, and estimated monthly savings."
- **What they have tried:** Cheaper models on a few features. Costs fell, but every change needed output quality testing.
- **Most surprising thing they said:** They would pay for help (maybe $200–300 for a proper audit), but only with proof that quality holds. Quality worried them more than the bill.
- **What it changed in the product:** No code change yet. It supports two existing choices: each workload line has its own quality requirement, and the report says to test a recommended model on real requests before switching. The gap it shows: Tokentrim cannot prove quality is unchanged, because it does not run any of the user's requests.

## Conversation 2

- **Who:** I. Meghana (call)
- **Role / company stage:** Technical lead, small software company
- **Approx. monthly LLM spend:** $1,200–1,500
- **Used for:** Chatbots, extracting information from documents and internal automation
- **Direct quotes:**
  - "We use provider dashboards, but comparing different projects is a little difficult."
  - "We can't use cheaper models everywhere because some tasks need better reasoning."
  - "We wouldn't upload customer information or API credentials to an unknown tool."
- **What they have tried:** Cheaper models and caching for repeated requests, which helped in some places.
- **Most surprising thing they said:** They already monitor costs, yet still struggle to compare spending across projects.
- **What it changed in the product:** No code change yet. It supports asking for typed-in workload numbers instead of API keys or customer data, and setting the quality requirement per line, not once for the whole bill. Comparing several projects is not supported and is the clearest next feature.

## Conversation 3

- **Who:** M. S. Sundeep (text)
- **Role / company stage:** Freelance web developer, independent
- **Approx. monthly LLM spend:** $40–60 of their own; client usage varies
- **Used for:** Client projects, AI chatbots and some content generation
- **Direct quotes:**
  - "No point using an expensive model for every small request."
  - "It should compare the actual model prices and my usage."
  - "If it asks me to connect my API account immediately. I wouldn't be comfortable with that."
- **What they have tried:** Smaller models for simple tasks, which worked well.
- **Most surprising thing they said:** They already optimise by hand and would not pay anyone to do it, though a free tool would be useful.
- **What it changed in the product:** No code change yet. It supports keeping the tool free and self-service, with no account to connect and official list prices behind every number. It also suggests freelancers are users of the free report more than buyers of a consultation.

## The other conversations

- **K. Rahul, backend developer, $100–150 a month:** did not know which feature cost the most ("I think the chatbot takes most of the money"). Would trust an estimate that shows current cost against another model, and distrusts a bare "40% savings".
- **L. Vyshu, student and indie developer, $10–20 a month:** wants something simple with no payment or long form before a result. Would only use a free version.
- **R. Manoj, frontend developer:** unsure; does not use paid LLM APIs.
- **One more student:** declined to discuss API spending.

## Patterns across the five

- Smaller developers prefer a free tool; the larger teams might pay if savings are demonstrated.
- Switching simple tasks to cheaper models was the most common thing already tried, so the report has to offer more than that.
- Doubts centred on unexplained savings figures, data or key sharing, and lower output quality.
