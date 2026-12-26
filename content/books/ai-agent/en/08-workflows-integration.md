---
title: 'Integrating Agents into Real Workflows'
order: 8
level: 3
minutes: 22
summary: 'Starting with "who speaks first," this chapter introduces the three trigger types — event, schedule, and conversation — then connects agents to existing systems such as email, spreadsheets, documents, and calendars, clarifies data flow and permission boundaries, and establishes observation, logging, and recovery so an agent becomes part of daily operations.'
---

:::note[📌 Chapter Highlights]
The previous chapters took apart the agent's decision loop, tools, memory, guardrails, and multi-agent collaboration, but mostly stayed at the level of "issuing commands inside a chat box." In the real world, work does not wait for someone to ask before it begins: a new customer sends an email, a report is due every morning at nine, and inventory drops below the safety line — all of these actively set something in motion. This chapter solves the problem of "how to plug an agent into a conveyor belt that is already running" — who starts it, which systems it reads and writes, where data should be stopped, and how to see and recover when something goes wrong. By the end, you will be able to turn a demo agent into a production-grade operational component.
:::

## 8-1 Triggers: Events, Schedules, and Conversations

An agent does not wake up out of thin air. It needs a "starting point," called a **trigger**. Choosing the right trigger determines whether the agent waits passively, follows a timetable, or responds immediately to changes in the outside world.

There are three main triggers in practice:

| Trigger type | Who initiates | Typical mechanism | Best for | Watch out for |
| --- | --- | --- | --- | --- |
| **Event trigger** | An external system notifies proactively | Webhook, message queue, new-mail notification | Order received, form submitted, alert raised | Possible duplicate delivery; ordering is not guaranteed |
| **Schedule trigger** | Runs when the time arrives | Cron, scheduled jobs, workflow platform scheduler | Daily reports, weekly stocktaking, periodic audits | Time zones, missed runs, data not yet ready |
| **Conversation trigger** | A person gives a direct instruction | Chat interface, Slack command, conversational entry point | Ad-hoc queries, situations needing live context from a person | Inconsistent input, ambiguous intent |

These three are not mutually exclusive. A mature automation commonly combines them: **check once a day on a schedule, handle events immediately as they arrive, and let people step in or supply data through conversation at any time.** For example, a "daily inventory report" is started by a schedule, while "inventory falls below the safety line" is notified immediately by an event, and the procurement manager can also ask in the chat box, "Why was this item flagged as urgent today?"

Event triggers especially require understanding how **Webhooks** behave: they are designed so "the other system calls you," rather than you polling on a timer. The benefit is real-time response without wasted requests; the cost is that the same event may arrive twice due to network retries, or a later event may arrive before an earlier one. Therefore, every event should carry a unique **event ID**, and the receiver should perform **deduplication** based on it, paired with **idempotent** processing: running the same thing once and running it three times must produce the same result.

Schedule triggers, meanwhile, must handle the problem of "the time has arrived, but the data is not ready." For example, running last month's revenue report at midnight may find the accounting system still closing its books, yielding only half the data. A more robust approach is to schedule the run after the data is ready and check at the start whether "upstream data is complete," deferring and retrying if it is not, rather than proceeding with incomplete data.

:::tip[💡 Tip]
Before waking the LLM, add a cheap layer of **conditional filtering**. For example, when an event arrives, first use rules to decide "is this email an invoice?" and "does the amount exceed the threshold?" and only pass matching cases to the agent for reasoning. This saves substantial token cost and reduces the chance of the model being distracted by irrelevant content.
:::

:::warning[⚠️ Common Mistake]
Writing a Webhook receiver that "executes immediately on arrival," without deduplication or idempotency. A single resend from upstream can make the agent log the same invoice twice or send the same payment reminder to a customer twice. For any action with external side effects, use an event ID or a business key (such as an order number) as the idempotency key, and first check "has this already been processed?"
:::

:::example[📝 Example 1: Choosing Triggers for Three Needs]
**Question**: Choose the most suitable trigger for each of the following three jobs and explain why: (1) begin processing within five minutes after a customer submits a refund request on the website; (2) every Monday at 9 a.m., compile last week's customer service satisfaction for a supervisor; (3) a salesperson wants an ad-hoc check of "whether this customer has any open tickets in the past three months."

**Steps**:

1. (1) Initiated by an external system and time-sensitive → event trigger (Webhook / form notification), deduplicated using the request ID.
2. (2) Fixed time, fixed format, no real-time need → schedule trigger (Cron), after confirming last week's data has been finalized.
3. (3) An ad-hoc question from a person requiring interaction and added context → conversation trigger, letting the person give the instruction directly.

**Answer**: (1) event trigger; (2) schedule trigger; (3) conversation trigger. The key is whether it is "an external notification, a time that has arrived, or a person speaking up," along with the requirements for immediacy and interaction.
:::

:::example[📝 Example 2: Designing Event Handling That Never Sends Duplicate Emails]
**Question**: A customer service system emits a Webhook when a new ticket arrives, but on unstable networks it is known to resend the same notification. Write out the receiver's steps to avoid "replying to the customer twice."

**Steps**:

1. Read `ticket_id` and `event_id` from the event payload and treat them as idempotency keys.
2. Query the state database for whether a "replied" or "in progress" record already exists for that `ticket_id`.
3. If already processed, return a success acknowledgment directly, without calling the LLM or sending another email.
4. If not processed, first mark the state as "in progress" (to prevent concurrent re-entry), then run the agent flow.
5. After the email is sent successfully, update the state to "replied" and record the `event_id`; if it fails midway, allow retries while still checking against the idempotency key.

**Answer**: The core is "check state first, claim the state, then commit on completion," using `ticket_id` / `event_id` to guarantee that even if the Webhook is resent many times, the customer receives only one reply. This is idempotency applied at the very start of the workflow.
:::

:::quiz[🧠 Quiz 8-1]
**1. Which trigger best fits "check inventory immediately after a new order arrives"?**
- [x] Event trigger (Webhook)
- [ ] A schedule trigger that runs at a fixed time every day
- [ ] A conversation trigger that can only be entered manually by a person

> Explanation: A new order is an event initiated proactively by an external system and needs an immediate response, so a Webhook fits best; schedules add delay, and conversations require human involvement.

**2. Why should event notifications carry an "event ID" and be deduplicated?**
- [x] Because Webhooks may be delivered twice due to network retries, and deduplication prevents duplicate side effects
- [ ] Because an event ID makes LLM replies more fluent
- [ ] Because without an ID, Traditional Chinese cannot be used

> Explanation: "At-least-once delivery" is the norm in distributed systems; unfiltered duplicate events cause real errors such as double emails and double entries.

**3. What is the most common pitfall of a schedule trigger "calculating last month's revenue at midnight"?**
- [x] Upstream data has not finished settling, so the agent proceeds with incomplete data
- [ ] Schedules cannot be set at night
- [ ] Schedules are always more expensive than event triggers

> Explanation: Arriving at a time does not mean the data is ready; place the schedule after data becomes available and verify upstream completeness at the start.
:::

## 8-2 Connecting to Existing Systems: Email, Spreadsheets, Documents, and Calendars

For an agent to enter a workflow, it must use the tools the enterprise already relies on. Rather than asking colleagues to switch to a new interface, have the agent connect to **email, spreadsheets, documents, and calendars** so automation fits naturally into existing habits.

| System | Common reads | Common writes | Typical integration | Main risk |
| --- | --- | --- | --- | --- |
| Email | Search messages, read attachments | Send email, add labels, draft messages | API / OAuth / MCP connector | Mis-sending, wrong recipient, attachment leakage |
| Spreadsheet | Read specified sheets and columns | Add rows, update cells | API / spreadsheet connector | Overwriting others' data, column misalignment, concurrent conflicts |
| Document | Read document content, search clauses | Create documents, produce drafts | File API / document platform connector | Version confusion, overly broad permissions, confidential leaks |
| Calendar | Query free slots, read events | Create invitations, reschedule, add reminders | Calendar API / OAuth | Time-zone errors, conflicts with existing events, wrong invites |

Several engineering details recur when integrating, and it is worth building the right mental model up front.

First is **authorization and consent (OAuth)**. The vast majority of SaaS providers do not want you storing their usernames and passwords directly; instead, OAuth yields an **access token** with a restricted **scope**, such as "read email only" or "may create calendar events but not delete them." Request only the scope the task truly needs, and pay attention to token expiration and refresh mechanisms.

Second is **field mapping and format**. Models are good at reading text, but enterprise systems demand precise fields: is a date `2026-03-15` or `15/03/2026`? Does an amount include tax? Is a customer ID text or a number? Rather than letting the model guess freely, define this clearly at the tool layer with **structured parameters (such as JSON Schema)**, and have a program perform format validation and conversion. The tool descriptions discussed in Chapter 3 directly determine integration reliability here.

Third is **read before write, avoid overwriting**. When updating a spreadsheet, the safe approach is "read the current row → change only the fields that need changing → write back," rather than rewriting the whole sheet. When multiple people edit simultaneously, concurrency matters even more: if two people (or two agents) modify the same row at once, the later write overwrites the earlier one. Use "version number / timestamp checks" or "append new rows only, never modify existing rows" to reduce risk.

Fourth is **time zones and conflicts**. Calendar is one of the most error-prone systems: if attendees are spread across Taipei, Tokyo, and London, storing only "10 a.m." without a time zone will inevitably book the wrong time. Before creating an invitation, read attendees' free slots, attach an IANA time zone (such as `Asia/Taipei`), and let a rule check "whether there is a conflict" rather than relying on the model's eyeballing.

:::tip[💡 Tip]
In the early stage of deployment, adopt "**read-only first, then enable writes**": let the agent first only read email and spreadsheets and produce suggested drafts for people to review; once sufficient time has passed to confirm its interpretation is accurate, gradually open up "create draft" and "send formally" permissions. This adds a buffer to the integration.
:::

:::warning[⚠️ Common Mistake]
Giving the agent an admin token that "can do everything" to save the trouble of integrating systems one by one. If a prompt injection or misjudgment occurs, that master key can delete emails, alter tables, and write to every customer. Split authorization by system and by action, and leave high-risk writes such as "send / delete / pay" until last, with human-in-the-loop approval.
:::

:::example[📝 Example 1: Designing the Integration Flow for an Invoice-Processing Agent]
**Question**: A company wants an agent to automatically handle "e-invoices sent by vendors" each day: read email attachments, extract the invoice number and amount, write them into an expense spreadsheet, and add a "monthly reimbursement deadline" reminder to the calendar. List the read/write actions and necessary safeguards for each system.

**Steps**:

1. Email (read): Read only messages with a specific label or from specific sender domains, restrict the token scope to "read," and virus-scan and size-limit attachments first.
2. Attachment parsing (read): Use a fixed parser to extract invoice number, tax ID, amount, and date; if extraction fails, mark as "needs human" rather than guessing.
3. Spreadsheet (write): Deduplicate by "invoice number," confirm it is not already logged, then "append a new row" rather than overwriting existing rows; normalize amounts and dates to fixed formats.
4. Calendar (write): Create only a reminder event with the `Asia/Taipei` time zone, and first check whether an identical reminder already exists that month to avoid duplicates.
5. Notification (write): Send only a "processing summary" to the finance contact, without forwarding the full attachment content externally.

**Answer**: The key is that integration is not "open everything up"; instead, limit each system's read/write scope, deduplicate before writing, use structured formats and time zones, and hand parsing failures to people. Only then will you avoid logging an invoice twice or sending a sensitive attachment to the wrong place.
:::

:::example[📝 Example 2: Avoiding Time-Zone and Conflict Errors When Scheduling a Meeting]
**Question**: An agent needs to arrange a 30-minute meeting for three colleagues in Taipei, Tokyo, and Berlin. Write out its concrete steps for using the calendar API, and explain which step should not be left to the model's free judgment.

**Steps**:

1. Query the calendar API for the three attendees' free slots on the candidate dates, storing and comparing everything in UTC.
2. Have a program find the common free slot, then convert it into each attendee's local time for display.
3. When creating the event, write both the UTC start time and the attendees' time zones, with explicit time-zone labels.
4. Before creating, run a rule check again for "overlap with existing events"; if there is an overlap, move to the next free slot.
5. What should not be left to the model's free judgment is "time overlap and time-zone conversion": these are deterministic calculations that should be done by a program or API, while the model only handles vague requests such as "find a time next week when everyone is free."

**Answer**: Assigning "vague intent" to the model and "time-zone conversion and conflict checking" to a deterministic program is the golden division of labor for calendar integration; otherwise the model can easily miscalculate the hour difference and book a meeting no one can attend.
:::

:::quiz[🧠 Quiz 8-2]
**1. When integrating an external system via OAuth, which authorization practice is safer?**
- [x] Request only the minimum scope the task needs, such as "read email only"
- [ ] Always request all permissions to avoid changing them later
- [ ] Log in directly using the user's account and password

> Explanation: Minimal scope limits the damage if a token is misused; you should never store plaintext passwords or grant a full permission set for convenience.

**2. Why is "rewriting the entire spreadsheet" not recommended when updating data?**
- [x] It easily overwrites other people's new data and causes data loss under concurrency
- [ ] Rewriting the whole sheet makes the model forget the goal
- [ ] The spreadsheet API does not support reading

> Explanation: Read the target row first, update only the necessary fields, and pair with deduplication or version checks to avoid overwriting others' changes.

**3. When arranging an international meeting, which task is least suited to the model doing "mental math"?**
- [x] Time-zone conversion and schedule conflict checks
- [ ] Understanding the request "find a time when everyone is free"
- [ ] Rewriting the meeting purpose into an invitation description

> Explanation: Time zones and overlaps are deterministic calculations that belong to a program or calendar API; the model suits ambiguous semantics and text generation.
:::

## 8-3 Data Flow and Permission Boundaries

Once an agent is connected to multiple systems, the real risk is often not "one step done wrong," but **data flowing along the workflow to places it should not go.** For example, to answer a question, a customer service agent reads a customer's national ID number, then stuffs the entire text including the secret into the model context, and even writes it into a shared spreadsheet visible to everyone. To prevent this, you must map out the **data flow** and **permission boundaries** clearly.

A typical agent workflow data flow is:

**Trigger source → input filtering and de-identification → agent decision (model + context) → tool call → write back to target system → feedback and state update**

Along this line, three boundaries are most critical:

| Boundary | Location | What it blocks | How to implement |
| --- | --- | --- | --- |
| **Trust boundary** | Before external content enters the context | Untrusted text treated as instructions | Label data sources; separate instructions from data (see 9-3) |
| **Sensitive-data boundary** | Before entering the model or being written to a shared system | Leakage of personal data, credentials, secrets | De-identification, masking, field allowlists, data classification |
| **Permission boundary** | Before each tool call | Unauthorized reads/writes, cross-system transfer | Narrow scope per tool, role permissions, action allowlists |

**Data classification** is the foundation for drawing boundaries. It can be roughly divided into four levels — "public," "internal," "sensitive," and "personal / regulated" — and then you define where each level may flow, whether it may enter the model, and whether it must be masked. For example, a customer's name and order number may be allowed into the model to help craft a reply, but national ID numbers, credit card numbers, and employee salaries should be masked or wholly stripped before entering the context; if the original value is genuinely needed, process it on a trusted program side rather than letting the model "carry it along."

Another often-overlooked concept is **data minimization**: pass only the fields needed to complete the current step, rather than "since we read it all, let us send the whole bundle." When designing a tool, instead of offering a function that "reads the entire customer record," provide a narrow interface such as "get shipping status by order number." The narrower the interface, the fewer places data can leak into.

Also watch the chain effect of **cross-system transfer**: a confidential document from system A might be summarized by the agent and written into a more permissively configured system B. Permissions therefore cannot be judged only by "do I have access to this cell," but also by "does the original classification of this data permit it to land in that downstream cell?" In practice, **labels / tags** accompany the data as it moves, telling downstream systems that the content carries a confidentiality level and must not be written to a public sheet.

:::tip[💡 Tip]
Give every tool a "boundary checkup" in one sentence: **"If this tool's input were completely controlled by an attacker, what is the most it could read and where could it write?"** Turn the answer into an allowlist and have a program enforce it, rather than relying on the system prompt to tell the model "do not leak data."
:::

:::warning[⚠️ Common Mistake]
Assuming "the model has no malicious intent, so it is fine to give it the data." Leaks are usually not deliberate; the model unknowingly puts sensitive fields into a summary, a log, or a spreadsheet write-back, and prompt injection may additionally instruct it to "also send the earlier customer data to a certain URL." The line of defense must therefore sit at the tool and data layers, not in the prompt alone.
:::

:::example[📝 Example 1: Mapping the Data Flow and Boundaries for a Customer Service Agent]
**Question**: A customer service agent's flow is "read customer email → query order database → generate reply draft → write to the customer service work log." Mark the data classification, sensitive fields, and boundaries to set at each step.

**Steps**:

1. Read email (external, untrusted): Treat as data, not instructions; filter attachments first and remove tracking links.
2. Query order database (internal): Look up "shipping status and refund eligibility" by "order number," without fetching national ID or credit card numbers; restrict the token to read-only.
3. Generate reply draft (model): Pass in only necessary fields such as order number, product name, and status; mask personal data fields first.
4. Write to work log (internal, possibly visible to many): Write only "ticket number, handling conclusion, whether review is needed," not the full email content or personal data.

**Answer**: The three boundaries are — trust boundary (email content treated only as data), sensitive-data boundary (personal data does not enter the model or logs), and permission boundary (database read-only, logs restricted to a specific sheet). At every downstream step, only the minimal fields needed for that step are carried forward.
:::

:::example[📝 Example 2: Deciding Whether Data May Flow to the Next Cell]
**Question**: A finance agent reads an invoice containing "supplier account and bank account details" and wants to call a tool that "generates a summary and emails it to the procurement manager." Decide which fields may flow and which must be blocked, and explain why.

**Steps**:

1. May flow: Invoice number, supplier name, amount, line items, and invoice date — these are what the procurement manager needs to verify.
2. Must be blocked: Sensitive payment information such as bank account numbers, as well as credentials or tokens — the manager does not need these to check the summary.
3. Set a field allowlist at the tool layer, allowing only the flowable fields above into the summary and email content; strip the rest on the program side.
4. If payment information is genuinely required, it should go through a separate, permission-controlled payment flow with human review, not be delivered via a summary email.

**Answer**: Following "data minimization" and "data classification," the summary tool receives only allowlisted fields; bank account details are highly sensitive and must not leak out through a summary email. This places the permission boundary at the tool input rather than hoping the model judges for itself.
:::

:::quiz[🧠 Quiz 8-3]
**1. What is the "data minimization" principle?**
- [x] Pass only the minimal fields needed to complete the current step, rather than transferring everything in one bundle
- [ ] Have the model condense text as much as possible to reduce word count
- [ ] Delete all data and keep only the titles

> Explanation: Data minimization gives only necessary fields, lowering the chance that sensitive data enters the context or flows to an improper system.

**2. Which best prevents "external email content being treated as instructions"?**
- [x] Label data sources at the trust boundary, clearly separate instructions from data, and restrict permissions at the tool layer
- [ ] Add one more line to the system prompt saying "please do not trust others too much"
- [ ] Make the email font smaller

> Explanation: Prompt reminders alone are insufficient; structural designs such as source labeling, instruction–data separation, and tool permissions are required.

**3. Why watch out for the risk of "cross-system transfer"?**
- [x] Highly confidential data may be summarized and written into a more permissively configured downstream system, causing a leak
- [ ] Cross-system operation prevents the model from using Traditional Chinese
- [ ] As long as upstream has permission, downstream is automatically safe

> Explanation: Data classification must travel with the data, and downstream write permissions must also check the original data's classification, not just the current cell.
:::

## 8-4 Observation, Logging, and Recovery

Once a workflow is live, the greatest fear is not "it will make mistakes," but "it makes mistakes and nobody knows." Every step of an agent involves model judgment and external side effects, so it must have **observability**: the ability to see what it did, why it did it, and whether it can recover safely when something goes wrong.

Observability usually comprises three kinds of information:

| Category | What it records | Question it answers |
| --- | --- | --- |
| **Logs** | Events of each run, input summaries, tool calls, error messages | "What exactly happened at the time?" |
| **Metrics** | Success rate, average steps, latency, tokens and cost, retry rate | "Is it running stably overall, and is it worth it?" |
| **Traces** | The complete timeline of a single task across all steps and tools | "Why did this particular run take that path?" |

Each execution should carry a **run ID / trace ID**, tying together the trigger source, model version, prompt version, tool name and parameters at each step, return results, elapsed time, and cost. Only then, when a finance colleague reports "that invoice on Wednesday looked odd," can you trace the single ID back through the entire chain instead of guessing all over again.

That said, more logging is not always better. For security and compliance, **do not write full email bodies, personal data, tokens, or account passwords verbatim into logs**; record field summaries, identifiers, and masked content instead, and set access permissions and retention periods on the logs themselves. In other words, logs should be "sufficient to replay the decision," yet "insufficient to leak secrets."

Now on to **recovery**. Failures in agent workflows commonly come from three sources: temporarily unstable model judgment, external API timeouts or errors, and side effects only half-completed. The corresponding strategies differ:

- **Retry**: For transient errors (timeouts, 429 rate limits), paired with exponential backoff and a retry cap, and must be idempotent.
- **Checkpoint**: Save state before key steps; on failure, resume from the last checkpoint rather than starting over, without repeating completed side effects.
- **Compensation**: If "email sent successfully but spreadsheet update failed," you cannot "take back" the email, so compensate instead — for example, mark the entry as pending manual entry and notify the contact, rather than pretending it did not happen.
- **Dead-letter queue**: Route cases with repeated failures or uncertain interpretation into a to-do list for a person, avoiding endless retries that burn money.

:::tip[💡 Tip]
For every tool that "changes external state," answer one question: **"What happens if it is called twice?"** If something bad happens, add an idempotency key or a "check whether already completed" guard. This is the foundation that makes retries and recovery safe, and far cheaper than writing compensation code after the fact.
:::

:::warning[⚠️ Common Mistake]
Logging only the words "success / failure" without the original input, tool parameters, and model version. Afterward you cannot replay the event, nor tell whether the model changed, an external format changed, or the API had a temporary glitch; you end up comparing records line by line by hand, with maintenance costs far higher than logging properly from the start.
:::

:::example[📝 Example 1: Handling "Email Sent but Spreadsheet Update Failed"]
**Question**: An expense agent has successfully sent an approval notice to an employee, but the next step — writing to the spreadsheet — failed due to API rate limiting. Design a recovery flow that neither loses data nor sends a duplicate email.

**Steps**:

1. Before each email, generate a business idempotency key (such as `report_id`) and write "email sent" to a checkpoint.
2. When the spreadsheet update fails, retry a limited number of times with exponential backoff; retries perform only the "write spreadsheet" step, not the email step.
3. If retries still fail, mark the entry as "notified, pending manual entry," place it in a dead-letter queue with the `run_id` and error details.
4. Notify the finance contact to complete the entry by `run_id`, and clear the to-do once done.
5. In metrics, count such cases under "partial completion rate" rather than lumping them together as plain failures.

**Answer**: The key is "checkpoint plus splitting side effects": separate the irreversible email from the retryable write so retries happen only on the safely repeatable segment; if it ultimately cannot be completed, close the loop with compensation and human takeover rather than letting the transaction vanish or sending a duplicate email.
:::

:::example[📝 Example 2: Diagnosing the Cause of a Failure from Logs]
**Question**: One morning, an agent's task success rate dropped from 98% to 70%. Logs show "the number of tool calls is unchanged, errors are concentrated in the attachment-parsing step, and most error messages are field-format mismatches." Determine the most likely class of problem and state what to check next.

**Steps**:

1. Unchanged tool-call count → trigger volume and the model loop are roughly normal, not a traffic surge or endless retries.
2. Errors concentrated in "attachment parsing" as "field-format mismatches" → points to an input format change rather than a model reasoning or permission problem.
3. Check whether the PDF layout or field names of invoices sent by suppliers that day were updated, and inspect the parser version.
4. Also verify the model version and prompt version recorded in the logs, confirming neither changed that day, to rule out model drift.

**Answer**: Most likely an upstream change to the attachment format caused the parser to fail to find the expected fields. This is precisely why logs should record "the failing step, error type, and version information": with those, you can quickly pinpoint the problem to the input format rather than blindly tweaking the prompt.
:::

:::quiz[🧠 Quiz 8-4]
**1. Which practice regarding agent logs is more appropriate?**
- [x] Record run_id, tool-parameter summaries, versions, and errors, while masking personal data and tokens
- [ ] Record full email bodies and access tokens verbatim for easier replay
- [ ] Record only "success / failure" and nothing else

> Explanation: Logs must be sufficient to replay decisions without becoming a new leak point, so sensitive content is masked and access is controlled.

**2. What is the most suitable recovery strategy when "the email is sent but the spreadsheet update fails"?**
- [x] Resume from the checkpoint and retry only the spreadsheet write, with human-takeover compensation, without resending the email
- [ ] Rerun the entire flow from the start and send the email again to ensure delivery
- [ ] Simply ignore it and pretend nothing happened

> Explanation: Irreversible side effects should not be rerun; split the steps, retry only the safely repeatable part, and close the loop with compensation.

**3. What is the most important prerequisite for a safe retry mechanism?**
- [x] The operation must be idempotent, with a retry cap and backoff
- [ ] Retry as many times as possible until it succeeds
- [ ] Swap out the prompt on each retry

> Explanation: Without idempotency, retries can duplicate side effects; uncapped retries also burn money and overwhelm downstream APIs, so backoff and a cap are needed.
:::

:::try[🧪 Try It]
Pick something you repeat every week that touches two or more tools (for example, organizing receipts, updating a tracker, or scheduling a regular meeting). First write down its current "trigger point": is it receiving a certain email, a certain time arriving, or you remembering to do it manually? Next, draw the data flow: write down which fields each step reads and where it writes them, and circle any personal or confidential fields. Finally, for every action that "produces an external side effect," write one sentence checking "what happens if it runs twice?" This small diagram is your starting point for implementing this chapter.
:::

:::challenge[🔥 Challenge]
Suppose you are deploying an agent for a 20-person team that "automatically organizes customer feedback and updates a shared spreadsheet." Design it completely: (1) how to combine the three triggers (new feedback arriving, a weekly digest, and ad-hoc queries); (2) the OAuth scope, field allowlist, and deduplication key for integrating email and the spreadsheet; (3) which two fields in the data flow must be masked and why; and (4) your checkpoint and compensation flow when "the spreadsheet write succeeds but the notification email fails to send." Finally explain: which permissions would you open first, and after accumulating how much confidence would you release the next layer?
:::

:::key[🔑 Key Terms]
**Trigger**: the starting point that launches an agent's execution, divided into event, schedule, and conversation types. **Webhook**: an event-push mechanism in which an external system notifies you proactively, requiring attention to resends and ordering. **Idempotent**: the property that running the same operation once or multiple times produces the same result, the basis of safe retries. **Deduplication**: filtering duplicate events by event ID or business key. **OAuth / scope**: using tokens with limited permission scopes in place of usernames and passwords so third parties can safely access resources. **Field allowlist**: allowing only specified fields to flow, enforcing data minimization. **Data flow**: the path and transformations data undergoes from trigger to write-back. **Trust boundary**: the line separating trusted instructions from untrusted external content. **Data classification**: categorizing data by sensitivity and deciding where it may flow. **Observability**: seeing a system's internal state through logs, metrics, and traces. **Trace**: the complete record of a single task across all steps. **Checkpoint**: saving intermediate state so execution can safely resume. **Compensation**: making up for an already-occurred side effect with a follow-up action rather than rolling back. **Dead-letter queue**: a to-do mechanism that routes repeatedly failing cases to a human.
:::

:::exam[🏆 Exam: Chapter 8]
**1. Which trigger best fits "start processing immediately after a form is submitted"?**
- [x] Event trigger (Webhook)
- [ ] Daily schedule trigger
- [ ] Manually opening a conversation by hand

> Explanation: A form submission is an event initiated proactively by an external system and needs an immediate response, so an event trigger fits best.

**2. Why does a Webhook receiver need an idempotent design?**
- [x] Because events may be delivered more than once, and idempotency prevents duplicate emails or duplicate entries
- [ ] Because idempotency improves model reasoning accuracy
- [ ] Because a Webhook can only be sent once

> Explanation: Network retries commonly produce "at-least-once" delivery, so the receiver needs an idempotency key to ensure duplicate events do not create duplicate side effects.

**3. What should be checked first when a schedule trigger runs "settlement at midnight on the first of the month"?**
- [x] Whether upstream data has finished settling and the format is ready
- [ ] Whether the model supports Traditional Chinese
- [ ] Whether the user has opened the chat window

> Explanation: The arrival of the scheduled time does not mean the data is ready; verify upstream completeness first so you do not proceed with incomplete data.

**4. Which is the safer way to update data when integrating a spreadsheet?**
- [x] Read the target row first, deduplicate, and update only the necessary fields
- [ ] Overwrite the entire worksheet every time
- [ ] Let the model freely decide which cell to change without validation

> Explanation: Read-before-write, field-level updates, and deduplication avoid overwriting others' data and concurrent conflicts.

**5. What is the appropriate scope strategy when authorizing via OAuth?**
- [x] Request the minimum permissions needed for the task, such as read email only
- [ ] Always request all permissions for future expansion
- [ ] Hand the account and password directly to the agent

> Explanation: Minimal scope limits the harm if a token is misused, and you should never store plaintext passwords.

**6. When scheduling a cross-time-zone meeting, which item should be handled by a deterministic program rather than the model?**
- [x] Time-zone conversion and schedule overlap checks
- [ ] Interpreting the request "find a time when everyone is free"
- [ ] Writing the descriptive text of the meeting invitation

> Explanation: Time zones and conflicts are exact calculations best handled by a program / API to avoid mental-math errors; the model suits semantics and text.

**7. What does the data minimization principle advocate?**
- [x] Pass only the minimal fields needed for the current step
- [ ] Stuff all data read into the context in case it is needed later
- [ ] Use no data at all

> Explanation: Giving only necessary fields reduces the chance that sensitive data enters the model or flows to an improper system.

**8. Which of the following is the main target of the "trust boundary"?**
- [x] External content carrying malicious instructions that get mistaken for system instructions and executed
- [ ] Server hardware aging
- [ ] Spreadsheet columns that are too narrow

> Explanation: The trust boundary separates trusted instructions from untrusted external data and is a structural defense against prompt injection.

**9. Regarding agent logs, which statement is correct?**
- [x] Record enough to replay decisions, while masking personal data and tokens
- [ ] Keep all full email bodies and credentials for verification
- [ ] Only record success or failure

> Explanation: Logs must balance replayability with security, so sensitive content is masked and access and retention periods are controlled.

**10. When "the email is sent but the spreadsheet update fails," what is the most appropriate recovery design?**
- [x] Resume from the checkpoint to retry only the write, and close the loop with compensation and human takeover, without resending the email
- [ ] Rerun the entire flow from the start to ensure both steps complete
- [ ] Delete the error log and retrigger the event

> Explanation: Irreversible side effects should not be rerun; split the steps, retry only the safely repeatable part, and close the loop with compensation when necessary.
:::
