# UNIT_ECONOMICS.md

Every figure below is an assumption chosen to show the maths, not a measurement. Replace each with real data once the tool has traffic.

## What a converted customer is worth

Assumptions: a typical converted customer routes **$5,000 a month** of API spend through Meterline. Meterline keeps about **6% of managed spend** as gross margin (it buys committed capacity at a discount and resells below list). Gross profit per customer: $5,000 x 6% = $300 a month, **$3,600 a year**. Expected life 2 years, so lifetime value is about **$7,200**.

## Funnel for 1,000 visitors

| Step | Rate (assumed) | Result |
|---|---|---|
| Visitor to completed report | 40% | 400 |
| Report to email saved | 12% | 48 |
| Leads with over $1,000/month savings | 30% | 14 |
| High-savings leads who book a call | 25% | 3.6 |
| Call to paying customer | 20% | 0.72 |

So about **1,390 visitors produce one customer**.

## Customer acquisition cost per channel

Founder time is the only cost, valued at $50 an hour.

| Channel | Cost | Expected visitors | Customers | CAC |
|---|---|---|---|---|
| Show HN | 8 hours = $400 | 3,000 | 2.2 | about $180 |
| Reddit posts | 12 hours = $600 | 2,500 | 1.8 | about $330 |
| Direct outreach | 20 hours = $1,000 | 400 (higher intent, 3x conversion) | 0.9 | about $1,100 |
| Newsletters and Discords | 5 hours = $250 | 800 | 0.6 | about $420 |
| Share links from reports | about 1 hour of upkeep = $50 | 500 | 0.4 | about $125 |

All are below one third of lifetime value ($2,400), so all are profitable at these rates. Direct outreach is the most expensive, but it finds the larger accounts.

## Conversion needed for profit

The rates needed, from the funnel above and a $2,400 CAC limit: report to email at least 5% (we assume 12%), email to booked call at least 3% of all leads (we assume 7.5%, which is 25% of the 30% with high savings), and call to paying customer at least 3% (we assume 20%). Below these the cheapest channels stop paying back.

To keep CAC under $2,400 on $50-an-hour time, a channel has to produce a customer for under 48 hours of work. At 1,390 visitors per customer, that means roughly 29 visitors per hour of effort, a low bar for HN and Reddit. The risky step is call to customer: at the assumed 20%, Reddit costs about $330 per customer, and it only passes the $2,400 limit if call-to-customer falls below roughly 3%.

## What must be true for $1M ARR in 18 months

At $3,600 gross profit per customer a year, $1M needs about 278 customers, or roughly 15 new customers a month. At 0.72 customers per 1,000 visitors that is about **21,000 visitors a month**, sustained by search ("reduce OpenAI API cost"), share links and a repeat audience. It also requires that the estimated savings turn into actual commitments, that Meterline can really deliver the 20% discount, and that average managed spend is nearer $5,000 than $500. If average spend is $1,000, the customer count needed rises fivefold and the plan fails.

## What we do not know

Real conversion rates, Meterline's true margin and contract size, and whether visitors trust a free tool from a vendor. The first 30 days of traffic should replace every assumed rate above.
