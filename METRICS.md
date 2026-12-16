# METRICS.md

## North Star: qualified reports per week

A **qualified report** is a completed report whose modelled savings exceed $1,000 a month **and** whose owner saved an email or booked a call. This counts the people Meterline can actually sell to, not raw traffic. It fits a tool that people use a few times a year: one visit can be worth a lot, and visits will never repeat daily. Daily active users would be the wrong measure.

## Three input metrics

1. **Report completion rate**: visitors who finish a report out of visitors who start the form. It tells us whether the intake is easy enough, and drives everything after it.
2. **Email-save rate after seeing results**: leads divided by completed reports. It measures whether the results are trusted and useful enough to keep.
3. **Share-link visits per report**: public report page visits that are not the creator. It measures the growth loop: how many new visitors each report brings in.

## What to instrument first

- Funnel events: form started, report created, results viewed, email saved, call requested, share button clicked.
- Whether the plain-English box was used and whether it fell back to manual (AI failure rate).
- Savings band of each report, so we can see how many exceed $1,000 a month.
- Daily AI spend against the cap, to catch abuse early.
- Referrer on first visit, to see which channel brings qualified reports and not just clicks.

Events carry no email or company, only the random report id.

## What number would make us change direction

- If report completion is **under 25%** after the first 200 visitors, the form is too hard and we fix the intake before spending time on distribution.
- If email-save rate stays **under 5%**, results are not trusted or the save step is badly placed, so we rework the results page.
- If under **10% of reports** show savings over $1,000 a month after 300 reports, the audience is wrong (too small), and we change who we target, for example teams with larger bills.
- If calls book but fewer than **5% become customers** (our model assumes 20%), the lead quality is off and we reconsider the offer, not the traffic.
