# UNIT_ECONOMICS.md

All numbers below are estimates from the code and public price pages, not measured results. The product has no paying customers yet, so nothing here is revenue data.

## Cost to serve one report

- **Compute and hosting**: the report page is a database read plus arithmetic. On Vercel's free tier this is effectively zero at low volume.
- **LLM intake** (only if the visitor uses plain English): one Gemini Flash-Lite call of roughly 1,300 input and 300 output tokens. At that model's list price this is a fraction of a cent (Gemini 3.1 Flash-Lite lists $0.25 in and $1.50 out per 1M tokens). We reserve a deliberately pessimistic cost per call against the daily cap, so the real spend is well below the reserved amount.
- **Database**: one small row per report and per lead; negligible.
- **Email**: one Resend message per lead. Free tier at small volume; roughly a tenth of a cent per email on paid plans.

Rough all-in marginal cost: under one cent per report with intake, effectively zero without it.

## Cost of abuse

The worst case is capped by design: a hard daily LLM spend cap (default $1, never above $5), per-IP rate limits and a 1,500-character input limit. The most a determined visitor can cost us in one day is the cap.

## Value of a lead

The report is a lead magnet for Meterline, which sells committed API capacity. The report shows the CTA only when modelled savings exceed $1,000 a month, so the leads who see it are the ones with a real bill.

An illustrative model, to be replaced with real data:

| Assumption | Value (guess) |
|---|---|
| Visitors who finish a report | 100 |
| Report to lead conversion | 10% |
| Leads with over $1,000/month savings | 30% of leads |
| Call-to-customer conversion | 10% |
| Customer lifetime value | unknown, set by Meterline |

At these guesses 100 reports yield about 10 leads, 3 qualified, and roughly 0.3 customers. Marginal cost for those 100 reports is a few dollars at most. Even a low customer value pays this back, so the open question is traffic and conversion, not cost to serve.

## What we do not know

- The real report-to-lead conversion rate.
- Meterline's margin and lifetime value per customer.
- Whether the estimated savings convert into actual commitments, since our levers use list prices and judgement-based quality tiers.
- How many visitors will use the plain-English intake.

## What to measure first

Reports completed, lead conversion, share of leads above $1,000/month, and actual LLM spend per day against the cap. Replace the guesses above with these once there is traffic.
