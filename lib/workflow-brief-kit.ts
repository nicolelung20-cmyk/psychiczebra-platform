export const WORKFLOW_BRIEF_KIT = String.raw`# Elevat AI — Workflow Brief Kit

**Version:** 1.1  
**Purpose:** Choose, scope, and test one practical business workflow.  
**Time:** About 60–90 minutes.  
**Format:** Self-guided workbook. No call or meeting is required.

## What you will finish with

- A ranked shortlist of candidate workflows.
- A map of how one workflow works today.
- Clear human-review, AI-assistance, and automation boundaries.
- A one-page Workflow Brief you can use internally or hand to an implementation partner.
- A 30-day test plan with measurable acceptance criteria.

This kit is a planning workbook. It does not include software, integrations, custom implementation, or a promise of revenue, savings, accuracy, or adoption. You can complete it independently.

---

## Part 1 — Choose the right workflow

A workflow is a repeatable piece of work with a clear start, an end, and an owner. “Customer support” is a department. “Draft a first response to a routine delivery question” is a workflow.

List five to eight candidate workflows.

| # | Workflow (verb + object) | Current owner | How often? | What gets stuck? |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |

Score each candidate from 1 (low) to 5 (high).

| Criterion | A score of 5 means |
|---|---|
| Frequency | Happens daily or weekly |
| Time cost | Consumes meaningful recurring time |
| Clear steps | The current process can be described today |
| Safe data | Does not require sensitive personal or regulated data |
| Checkable output | A person can quickly verify whether the result is correct |
| Low stakes | An error is easy to catch and reverse before customer impact |

| Workflow | Frequency | Time | Clear steps | Safe data | Checkable | Low stakes | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | | | | | | | |
| 2 | | | | | | | |
| 3 | | | | | | | |
| 4 | | | | | | | |
| 5 | | | | | | | |

**Selection rule:** Start with a high-scoring workflow only when Safe data and Low stakes are both at least 3. If the top two are close, choose the one with clearer steps. If nothing is clear enough, document the current process before automating it.

**Chosen workflow:** ________________________________________

## Part 2 — Map the process as it really works

Do not describe the ideal process. Include workarounds, re-entry, waiting, and exceptions.

| Step | What happens | Who owns it? | Tool or location | Approx. time | Common failure |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
| 6 | | | | | |

Then answer:

1. **Trigger:** What starts the work?
2. **Inputs:** What information is required?
3. **Output:** What must be produced, and where does it go?
4. **Handoffs:** Who receives the work next?
5. **Judgment:** Which steps require human judgment?
6. **Failure path:** Who notices and fixes an error?

## Part 3 — Set the human and AI boundaries

Use this table to define what is safe to test.

| Workflow activity | Human only | AI drafts; human reviews | Possible automation after testing |
|---|---|---|---|
| Gathering and validating inputs | | | |
| Summarizing or classifying information | | | |
| Drafting an internal response | | | |
| Making a final decision | | | |
| Sending, publishing, paying, or changing records | | | |

Keep these boundaries:

- Anything customer-facing starts with human review.
- Payments, refunds, contracts, legal commitments, and irreversible actions require explicit human approval.
- Decisions about hiring, pay, discipline, eligibility, or access to essential services stay with a qualified human.
- Do not paste passwords, payment-card data, private customer lists, health data, or other sensitive records into an AI tool.
- “Possible automation” is a hypothesis to test, not permission to deploy.

**Allowed data:** ________________________________________

**Prohibited data:** ________________________________________

**Person responsible for approving data use:** ________________________________________

## Part 4 — Create the one-page Workflow Brief

Copy and complete this page. Mark unknowns rather than inventing details.

### Workflow Brief: [name]

- **Owner:** [accountable person]
- **Date / version:** [date / version]
- **Goal:** [one sentence describing the intended improvement]
- **Trigger and inputs:** [what starts the workflow and what it needs]
- **Output:** [what is produced, in what format, and where it goes]
- **Current steps:** [three to six real steps]
- **Proposed split:** [human tasks / AI draft tasks / automation candidates]
- **Data rules:** [permitted data / prohibited data]
- **Baseline:** [measured value, or “unknown — measure first”]
- **Success measure:** [one number and its definition]
- **Target:** [a hypothesis to test, not a promise]
- **Test period:** [start and end dates]
- **Acceptance criteria:** [three checks a person can verify]
- **Known risks:** [what could fail and who will notice]
- **Out of scope:** [what this first version will not do]

A person unfamiliar with the process should be able to understand the goal, owner, inputs, output, boundaries, and definition of done from this page.

## Part 5 — Connect the workflow to lead-to-cash

If the workflow affects sales or fulfillment, map the customer journey too.

| Stage | What must happen | Evidence to record |
|---|---|---|
| Visitor | A person reaches the offer | Aggregate page visits |
| Lead captured | A person voluntarily provides a contact route | Consent and timestamp |
| Qualified | The need and fit are understood | Qualification criteria |
| Offer made | Scope, price, and next step are clear | Offer record |
| Checkout started | Buyer opens checkout | Checkout session |
| Payment confirmed | Processor confirms successful payment | Processor-paid status |
| Delivered | The purchased item is provided | Delivery timestamp |
| Accepted | The agreed receipt condition is met | Acceptance or support record |

**Money rule:** A click, checkout start, screenshot, or success-page visit is not revenue. Count a sale only after the payment processor confirms successful payment. Keep gross sales, fees, refunds, disputes, and payouts separate.

## Part 6 — Run a small 30-day test

| Period | Work | Evidence |
|---|---|---|
| Week 1 | Document the baseline and confirm the workflow owner | Current steps and baseline |
| Week 2 | Test the smallest reversible change with human review | Test log and errors |
| Week 3 | Compare results with the baseline using the same definition | Before/after measure |
| Week 4 | Decide to continue, revise, or stop | Decision and rationale |

Do not claim improvement if the baseline, sample, or measurement period is missing. Record what happened, including failures.

## Part 7 — Reusable prompts

Use only approved tools and non-sensitive information.

1. “Turn these process notes into a one-page Workflow Brief. Mark every assumption as [ASSUMPTION] and every missing fact as [UNKNOWN].”
2. “Review this workflow for privacy, security, customer-impact, and reversibility risks. Do not recommend automation where the data or consequences are unclear.”
3. “Suggest three acceptance criteria that a person can verify quickly without trusting the AI output.”
4. “Create a 30-day test plan with one baseline metric, one follow-up metric, and a clear stop condition.”

## Part 8 — Final readiness check

- [ ] One person owns the workflow and its outcome.
- [ ] The current steps are written down.
- [ ] Inputs and data restrictions are understood.
- [ ] Customer-facing output has a human review point.
- [ ] Payment and irreversible actions remain approval-gated.
- [ ] A baseline can be measured without building new analytics.
- [ ] A person can stop the test if it behaves unexpectedly.
- [ ] The success measure and test period are defined.

If several boxes remain unchecked, fix those gaps before adding automation.

## What this kit does not include

This is a self-guided digital workbook. It does not include consulting, custom audit, software, integrations, or implementation. No call or meeting is included or required. For download or purchase support only, contact Elevat AI at healthybird811@agentmail.to. No business result is guaranteed.

*Elevated Associates LLC · Elevat AI · Workflow Brief Kit v1.1*
`;
