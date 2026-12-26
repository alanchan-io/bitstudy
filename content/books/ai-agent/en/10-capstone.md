---
title: 'Capstone Project: Building an Autonomous Work Agent'
order: 10
level: 3
minutes: 24
summary: 'Bringing everything in this book together into a follow-along end-to-end project: start by choosing a topic and drawing boundaries, design the loop, tools, and memory, add guardrails, human-in-the-loop approval, and logs, and finally go live through evaluation, gradual delegation, and human–agent collaboration.'
---

:::note[📌 Chapter Highlights]
By now you have met the agent's loop, tools, memory, prompts and guardrails, planning, and multi-agent collaboration, and have also learned to connect an agent into a workflow and defend it with evaluation and safety measures. But knowledge only becomes capability when you build something with your own hands. Rather than discussing abstract concepts, this chapter walks you through building a concrete "travel expense reimbursement assistant agent" from scratch: first pick one small, clearly defined job, then layer on the loop, tools, memory, guardrails, human-in-the-loop approval, logging, and launch evaluation step by step. Following this design process will give you an implementation blueprint you can port to any business scenario, and finally let you answer the most practical question of all — "How do I actually build an agent that really does work for me?"
:::

## 10-1 Choosing a Topic and Drawing Boundaries: Start with One Thing

The most common mistake in a first project is not insufficient technology, but **a topic that is too big**. "Handle all my customer issues" or "build a universal assistant for the company" sounds ambitious, but it runs straight into four walls at once — permissions, evaluation, exception handling, and debugging — and usually stalls at the demo stage.

A good starter topic satisfies three conditions at once:

| Condition | How to judge | Example: travel expense reimbursement assistant |
| --- | --- | --- |
| **Highly repetitive** | Occurs repeatedly every week or month, worth automating | Every colleague files an expense report after each business trip |
| **Clear acceptance criteria** | You can clearly state "what counts as done right" | Receipts complete, amounts within policy, form fields correct |
| **Recoverable errors** | Mistakes can be remedied without irreversible loss | Produce a draft for approval; never disburse funds directly |

Once you have chosen the topic, write a **task brief** to pin down the boundaries. It should contain at least six fields:

1. **Goal**: State the final outcome in one sentence, such as "organize the travel receipts uploaded by employees into a reimbursement draft awaiting approval."
2. **Input**: Allowed data types and sources, such as "PDF or image receipts, trip start and end dates, and department."
3. **Output**: The concrete deliverable and its format, such as "a completed reimbursement draft plus an exception list," rather than "a reply."
4. **Non-goals**: Explicitly excluded scope, such as "do not disburse funds directly, do not adjudicate disputes outside company policy, and do not handle foreign invoices."
5. **Success metrics**: Quantifiable acceptance, such as "field accuracy ≥ 95%, proportion requiring manual edits ≤ 20%."
6. **Cost of error and autonomy placement**: For example, "a wrong amount creates financial disputes, so stop at a draft and reserve disbursement for human approval," corresponding to a "semi-autonomous agent" on the spectrum in Chapter 1.

"Non-goals" are often more important than "what to do." They keep scope from ballooning during implementation, and let you know which requests should be flatly declined or routed to a person.

:::tip[💡 Tip]
Set the tone for version one with "**workflow first, then gradually delegate**": let the agent only "read receipts, extract fields, and produce a draft," while a deterministic flow handles sorting, deduplication, and submission; once enough correct records accumulate, slowly hand judgment over to it. Do not chase full automation from the very first attempt.
:::

:::warning[⚠️ Common Mistake]
Making the first project "a general assistant that handles everything." Once the scope is broad, you cannot define acceptance criteria, build an evaluation set, or draw permission boundaries; every fix risks affecting unrelated features. Rather than building an agent that knows a little of everything and is unreliable everywhere, first make one small thing 95% reliable, then expand to the next.
:::

:::example[📝 Example 1: Narrowing a Vague Request into a Task Brief]
**Question**: A supervisor says, "Build an agent that saves the finance team time." Narrow this into an implementable task brief, writing out the goal, input, output, non-goals, and success metrics.

**Steps**:

1. First ask "which part is most repetitive, most time-consuming, and has clear acceptance criteria" → zero in on "keying travel receipts into the reimbursement sheet."
2. Goal: Extract fields from travel receipts uploaded by employees and produce a reimbursement draft awaiting approval.
3. Input: A single PDF / image receipt, travel dates, and department code; do not accept mixed multiple receipts or handwritten receipts with illegible handwriting.
4. Output: A structured draft (invoice number, date, amount, category, project) plus an exception list marked "needs human confirmation."
5. Non-goals: Do not disburse funds directly, do not approve policy exceptions, and do not connect to banking systems.
6. Success metrics: Field accuracy ≥ 95%, exception-recall rate ≥ 90%, and average processing time per item reduced by ≥ 50% versus manual work.

**Answer**: Narrow "save the finance team time" down to "turn receipts into reimbursement drafts," and pin the boundaries with non-goals and quantified metrics. In this way, design, tool selection, evaluation, and permissions all have a clear basis and will not diverge endlessly.
:::

:::example[📝 Example 2: Choosing Autonomy Placement Using Cost and Uncertainty]
**Question**: The travel reimbursement flow has four stages: (1) read the receipt and extract fields; (2) check against company reimbursement caps; (3) fill in the reimbursement sheet; (4) disburse funds after approval. Based on "cost of error" and "uncertainty," choose an autonomy placement for each stage.

**Steps**:

1. (1) Read receipt and extract fields: Medium uncertainty (many layouts), but low cost (a draft can be corrected) → hand to the agent, flagging extraction failures for human review.
2. (2) Check against caps: Clear rules, medium cost → use deterministic rules, not model judgment.
3. (3) Fill in the reimbursement sheet: Medium-to-high cost (a wrong amount enters the finance system) → agent produces a draft, with human-in-the-loop approval before writing to the formal sheet.
4. (4) Disburse funds after approval: Extremely high cost and irreversible → keep fully human; the agent does not touch it.

**Answer**: (1) semi-autonomous, (2) rules, (3) human approval gate, (4) fully human. Autonomy is not a single value shared across the whole batch, but configured stage by stage according to cost and uncertainty — precisely how the Chapter 1 spectrum is applied in a real project.
:::

:::quiz[🧠 Quiz 10-1]
**1. How should the first agent project best be chosen?**
- [x] Pick a concrete task that is highly repetitive, has clear acceptance criteria, and has recoverable errors
- [ ] Pick the most open-ended, most complex "universal company assistant"
- [ ] Pick a task with no clear completion conditions at all

> Explanation: A small, well-defined task lets you define acceptance criteria, build an evaluation set, and draw permissions — the key to a successful first project.

**2. What is the purpose of "non-goals" in a task brief?**
- [x] Explicitly exclude scope, preventing scope creep and defining requests that should be declined or routed to a person
- [x] Automatically give the model more tools
- [ ] Replace the audit log

> Explanation: Non-goals pin down the boundaries, giving design, evaluation, and permissions clear criteria and preventing scope from ballooning.

**3. In the travel reimbursement flow, which stage is least suited to autonomous execution by the agent?**
- [x] Actually disbursing funds after approval
- [ ] Extracting dates and amounts from receipts
- [ ] Flagging blurry receipts for human confirmation

> Explanation: Disbursement is extremely costly and irreversible, so human approval must be retained; extraction and flagging are information processing suited to an agent.
:::

## 10-2 Designing the Loop, Tools, and Memory

With boundaries set, we move to the core design. This section pulls together Chapters 2, 3, and 4 into a follow-along process: **draw the loop first, then define the tools, and finally arrange memory.**

**Step 1: Draw the agent loop.** Taking the travel reimbursement assistant as an example, its single cycle is:

**Perception** (receive a receipt and trip information) → **Planning** (decide which fields to extract and which data to look up) → **Action** (call the parsing tool, look up company policy, check for duplicates) → **Observation** (obtain field values, deduplication results, and rule-check results) → **Decide** (if fields are complete and reasonable, produce a draft; if insufficient or over the cap, flag an exception) → **Terminate** (return the draft and exception list).

Remember to set **a maximum step count and termination conditions** for the loop (echoing 2-4 and 6-4), so a parsing failure does not lead to endless retries.

**Step 2: Define the tool list.** Fewer tools are better; each tool has a single responsibility and structured parameters. Version one can make do with just four:

| Tool | Responsibility | Read / Write | Permission scope | Failure handling |
| --- | --- | --- | --- | --- |
| `parse_receipt` | Extract invoice number, date, amount, and category from a receipt | Read | Only read the uploaded file | Return "cannot recognize" fields; forbid guessing |
| `get_policy` | Look up reimbursement caps and eligible categories for the department | Read | Read-only policy table | Return "needs human confirmation" if not found |
| `check_duplicate` | Check by invoice number whether it has already been reimbursed | Read | Read-only reimbursement index | Treat "not found" as unreimbursed; log the query |
| `create_draft` | Produce a structured reimbursement draft (do not send) | Write (draft) | Only write to the draft staging area | Reject writes if the format does not match |

Note that `create_draft` writes only a "draft" and does not touch the formal reimbursement sheet — this keeps side effects within a recoverable range. Every tool's **error message should be written so the model can act on it**: rather than returning "Error 500," return "the amount field could not be recognized; please flag it for human review," so the model knows to stop and hand off to a person rather than forcing a guess.

**Step 3: Arrange memory.** Do not stuff everything into the context (echoing Chapter 4):

- **Short-term memory**: The receipt content, already-extracted fields, and current step of this task live in the single-run context, with unnecessary raw image descriptions pruned after each step.
- **Long-term knowledge**: Company reimbursement policies and notes on common invoice layouts go into a RAG knowledge base, retrieving the clauses needed at the moment and labeling them as an "untrusted data layer" (see 9-3).
- **Structured state**: Already-processed invoice numbers, draft status, and `run_id` are stored in a database for deduplication, checkpoints, and audit — not left to the model's "memory."

With clear divisions among the three, the context holds only "the information needed to judge this step," saving tokens and reducing the chance of being led astray by old or malicious content.

:::tip[💡 Tip]
Once the tools are designed, do not rush to connect the LLM: run three real receipts by "manually calling the tools according to the spec" to confirm every tool's input, output, and error messages are clear and usable. If the tools themselves are awkward, no amount of model intelligence can save them; polish the tools until a person or program can understand them, then hand command to the model.
:::

:::warning[⚠️ Common Mistake]
Making one "do-everything" super-tool for convenience, such as `do_everything(action, params)`, letting the model fill in the action and parameters itself. This makes permissions impossible to split, inputs impossible to validate, and errors hard to locate — and effectively dismantles the injection defenses of Chapter 9. Split into multiple narrow tools so each tool's permissions and validation are independent.
:::

:::example[📝 Example 1: Writing Error Messages That the Model Will Not Misuse]
**Question**: `parse_receipt` encounters a blurry receipt and cannot extract the amount. Compare two returns: (A) `"error": "parse failed"`; (B) `"status": "needs_review", "missing": ["amount"], "hint": "The amount field could not be recognized; do not guess; mark as needing human confirmation"`. Explain why (B) is better.

**Steps**:

1. (A) is too vague, so the model may fill in a "plausible-looking" amount on its own → a hallucination producing a wrong draft.
2. (B) explicitly names the missing field, forbids guessing, and gives the next action, letting the model reliably hand off to a human.
3. A good error message combines "structured fields" with "an actionable hint," channeling uncertainty toward a safe exit rather than forcing the model to fabricate an answer.

**Answer**: (B) is better. A tool's return is the agent's feedback (Chapter 2); a clear error message guides the model to stop loss and hand off to a human, while a vague error encourages hallucination; this is the concrete application of tool description (3-2) in a project.
:::

:::example[📝 Example 2: Assigning the Three Kinds of Memory]
**Question**: The travel reimbursement assistant needs "the amount on this receipt," "the company's invoice cap this year," and "whether this invoice was already reimbursed last week." For each, state whether it belongs in short-term memory, long-term knowledge (RAG), or structured state, and explain why.

**Steps**:

1. "The amount on this receipt" → short-term memory: relevant only to this run, no need to keep it in the context after processing.
2. "The company's invoice cap this year" → long-term knowledge (RAG): policies get updated; keeping it in a knowledge base allows unified maintenance and version control, retrieving it when needed.
3. "Whether this invoice was already reimbursed last week" → structured state (database): requires precise deduplication and audit, handled by an index lookup rather than the model's memory.

**Answer**: Short-term memory handles the current context, RAG handles evolving knowledge, and the database handles state that must be precise and traceable. Distinguishing the three balances accuracy, maintainability, and cost.
:::

:::quiz[🧠 Quiz 10-2]
**1. What is the more appropriate principle when designing the first version of an agent's tools?**
- [x] Few and narrow: each tool has a single responsibility, structured parameters, and independent permissions
- [ ] Make one universal tool and let the model fill in the action and parameters itself
- [ ] The more tools the better, with write permissions opened on all of them

> Explanation: Narrow tools are easy to validate, restrict, and debug, and preserve injection defenses; a universal tool defeats permission and input validation.

**2. When a tool returns an error message, which approach best avoids hallucination?**
- [x] Explicitly name the missing field and hint "do not guess; hand off to a human"
- [ ] Return only "Error" and let the model figure out how to fill the gap
- [ ] Return an empty string so the model treats it as no problem

> Explanation: Actionable structured errors guide the model to stop loss and hand off to a human; vague errors instead encourage the model to force a plausible value.

**3. Where is "whether this invoice has already been reimbursed" best stored?**
- [x] In a structured state database for precise deduplication and audit
- [ ] In the model's own memory
- [ ] In the system prompt

> Explanation: Deduplication requires precise, traceable state handled by a database index, not the model's memory.
:::

## 10-3 Adding Guardrails, Human-in-the-Loop Approval, and Logs

The loop, tools, and memory let an agent "run," but what makes it "safe enough to deploy" is the protection layer in this section. Pulling together Chapters 5, 8, and 9, add three gates to the project.

**Gate 1: Input and output guardrails.** Place a deterministic check before and after the agent:

- Input: An allowlist of file types and sizes (accept only PDF / images, no larger than 10 MB), file scanning, and required-field checks; reject non-conforming input outright without sending it to the model.
- Output: Use JSON Schema to validate every field's type and format in the draft (date, amount, invoice number), plus plausibility checks (amount is not negative, does not exceed the department's cap, invoice number is correctly formatted). Only allow writing to the draft area if these pass.

**Gate 2: Rule gates and human-in-the-loop approval.** Whatever can be written as a rule should not be handed to the model: reimbursement caps, eligible categories, and duplicate invoices are all decided by programs. Human-in-the-loop approval should trigger only when genuinely needed, avoiding "ask every time, so users habitually click approve":

| When to trigger human approval | Example | Purpose |
| --- | --- | --- |
| High-risk action | Formally writing to the reimbursement sheet, submitting a request | Block irreversible side effects |
| Low confidence or parsing failure | Blurry amount, missing fields | Let a person supply correct information |
| Rule exception | Amount over the cap, suspected duplicate | Let a person decide whether to allow it |
| Abnormal pattern | One account uploading many receipts in a short time | Prevent mistakes and abuse |

**Gate 3: Logs and stop-loss.** Each run carries a `run_id`, recording the trigger source, model and prompt versions, tool-call sequence and parameter summaries, rule hits, whether human approval occurred, and the final state; personal data and tokens are masked, and logs are immutable (see 8-4 and 9-4). Also set stop-loss measures: a maximum step count per run, a timeout, a retry cap, and a per-batch amount cap — triggering any of these aborts and routes the case to a human takeover queue.

Layered together, the agent's actual path becomes: **input guardrails → loop (tools + memory) → output verification → rule gate → human approval (conditionally) → write draft → complete log.** The model handles "interpretation and organization," while rules and people handle "gating and accountability," each doing its own job.

:::tip[💡 Tip]
Make a "**do not hand to the model** list" at the very top of your design document: any judgment that can be written as if/else (spending caps, date formats, blocklists, permissions) should be moved out of the prompt and into a program. Every item you move away removes one source of uncertainty and one place where injection could have an effect.
:::

:::warning[⚠️ Common Mistake]
Popping up a human approval at "every single step." It looks safe on the surface, but users quickly form the habit of "clicking approve without thinking," making the human gate a formality while slowing everything down. The right approach is to show confirmation **only for high-risk, low-confidence, or rule-exception cases**, and clearly display "why your confirmation is needed" so the person can truly understand and judge accurately.
:::

:::example[📝 Example 1: Designing Three Layers of Gates for a Reimbursement Draft]
**Question**: Design complete guardrails for the travel reimbursement assistant: input checks, output verification, rule gate, and human approval, and explain what each layer blocks.

**Steps**:

1. Input guardrails: Accept only PDF / images ≤ 10 MB that pass file scanning, blocking malicious files and oversized uploads.
2. Output verification: JSON Schema checks field types, and rules check amount > 0, reasonable date, and correct invoice number format, blocking hallucinations and misaligned fields.
3. Rule gate: Compare against policy caps and the deduplication index; flag over-cap or duplicate cases as exceptions rather than letting them pass through.
4. Human approval: Trigger only for "formal write to the reimbursement sheet," "rule exceptions," and "parsing failures," showing the reason and the extracted basis for the person to verify.

**Answer**: Input blocks malicious files, output blocks format errors and hallucinations, rules block policy violations, and humans block high-risk and ambiguous cases. The model only interprets and organizes, while all deterministic and high-cost judgments go to the gates, balancing efficiency and safety.
:::

:::example[📝 Example 2: Designing Stop-Loss and an Auditable Log]
**Question**: On one run, the agent retried parsing 12 consecutive times on a blurry receipt and still failed. Design a stop-loss mechanism and list the log fields this run should leave behind.

**Steps**:

1. Stop-loss: Set a parsing-retry cap of 3, a maximum of 10 steps per run, and a 60-second timeout; abort upon hitting any limit instead of letting the model try endlessly.
2. Handoff to human: Mark the receipt "needs manual entry," place it in the human takeover queue with the blurriness reason and the partial fields already extracted.
3. Log fields: `run_id`, timestamp, uploader code, file hash, model and prompt versions, a summary of each parsing call and its return, retry count, stop-loss trigger reason, and final status "handed to human."
4. Sensitive handling: Do not record full personal data or tokens, only masked codes; make logs append-only with a retention period.

**Answer**: Stop-loss prevents endless retries from burning money and compounding errors, while human takeover keeps the flow from stalling; a complete, masked log lets you later replay "why it was handed to a human," supporting audit and subsequent evaluation.
:::

:::quiz[🧠 Quiz 10-3]
**1. Which judgment is most suitable to move out of the prompt and hand to a deterministic program?**
- [x] Whether the reimbursement amount exceeds the department cap
- [ ] The meaning of a handwritten note on the receipt
- [ ] How to write a clear progress summary

> Explanation: A spending cap is an explicit rule that belongs in a program for stability and immunity to injection; semantic reading and text summarizing suit the model.

**2. What is the ideal design for human-in-the-loop approval?**
- [x] Trigger only for high-risk, low-confidence, or rule-exception cases, with the reason explained
- [ ] Pop up a confirmation at every step for maximum safety
- [ ] Set no confirmation at all for maximum speed

> Explanation: Confirming everywhere makes people habitually approve without reading, defeating the purpose; precise triggering with clear explanations makes the human gate genuinely meaningful.

**3. What do stop-loss mechanisms (retry caps, timeouts, maximum steps) mainly prevent?**
- [x] Infinite loops, runaway cost, and error accumulation
- [ ] The model being unable to output Traditional Chinese
- [ ] Log files being too large, which is unrelated to reliability

> Explanation: Stop-loss lets the agent abort and hand off to a human when stuck, a necessary gate for controlling latency, cost, and risk.
:::

## 10-4 Deployment, Evaluation, and the Future of Human–Agent Collaboration

Assembling the project does not mean it can be switched on all at once. The sound approach is **phased delegation**, using evaluation data at each gate to decide whether to move forward.

| Phase | Agent permissions | Metrics to watch | Condition to advance |
| --- | --- | --- | --- |
| **1 · Shadow mode** | Produce suggestions only; write to no system | Disagreement rate with human results, field accuracy | Accuracy meets target, no unauthorized access |
| **2 · Draft mode** | May write to the draft area; still needs human approval to send | Human edit rate, time saved, exception rate | Edit rate steadily declines, no major errors |
| **3 · Limited delegation** | Auto-approve small amounts within rules; route the rest to humans | Auto-approval rate, exception-interception rate, complaint count | Zero major incidents in the auto-approved segment |
| **4 · Routine operation** | Handle most cases by rule; escalate exceptions to people | End-to-end success rate, cost, review rate | Continuous monitoring, periodic regression |

**Shadow mode** deserves special emphasis: let the agent and a human "process the same batch of receipts in parallel," but the agent's results do not take effect — they are used only for comparison. This accumulates real evaluation data in the safest possible state and reveals the gap between its judgments and human ones, making it the most cost-effective gate before launch.

After launch, maintain a **feedback loop**: every time a person edits a draft or adjudicates an exception, that is valuable labeling. Periodically add these cases to the golden dataset (9-2), together with production incidents, to form regression tests, so the system grows more accurate with use rather than stalling the moment it goes live. Do not forget to **version** the model, prompts, and tools, and keep a one-click rollback; if a major external format change or model update causes the success rate to drop, you can immediately revert to the previous path.

The monitoring dashboard should continuously track: task success rate, human review rate, average steps and cost, stop-loss triggers, unauthorized-access or injection alerts, and "human work hours saved." That last item matters most — whether automation truly creates value must ultimately be tested against the people involved.

Looking to the future, the direction of agent development is not "completely replacing people," but a more mature **human–agent collaboration**: agents take on large volumes of repetitive, clearly-acceptable routine work, freeing people from keying and checking; people focus on exception judgment, policy rulings, relationship building, and final accountability. A company's competitiveness will depend less and less on "whether it uses agents" and more on "whether it draws boundaries clearly, grounds evaluation and audit solidly, and puts people in the right places."

Looking back over these ten chapters: from telling chatbots apart from agents (Chapter 1), to breaking down the loop, tools, memory, guardrails, planning, and collaboration, to integrating into workflows and upholding reliability and safety, and finally landing on this follow-along project — you now hold a complete set of methods for turning "able to answer" into "able to act." The next step is to pick one genuinely repetitive small task around you and work through Sections 10-1 to 10-4 hands-on.

:::tip[💡 Tip]
At launch, first give the agent a "**read-only, no-write**" shadow period, and condense each day's disagreement cases into five minutes for the contact to review. This builds trust and lets you use real data to persuade a supervisor to grant more permissions, far more easily than directly demanding "let it run fully automatically."
:::

:::warning[⚠️ Common Mistake]
Stopping updates to the evaluation set and monitoring the success rate once the system is live. A model provider's revision, a vendor changing its invoice format, or a company policy adjustment can quietly erode accuracy until staff complain and you notice. Launch is the start of another cycle: continuous monitoring, collecting feedback, periodic regression, and rollback when needed — that is what real operation means.
:::

:::example[📝 Example 1: Planning a Four-Phase Launch and Rollback]
**Question**: Design a launch plan for the travel reimbursement assistant from shadow mode to routine operation, stating what data to watch at each phase and when to roll back.

**Steps**:

1. Shadow mode (2 weeks): Run in parallel with humans, comparing field accuracy and disagreement cases; if accuracy < 95% or unauthorized access occurs, hold off on launch and go back to fix tools and prompts.
2. Draft mode (4 weeks): May write to the draft area, with human approval before sending; track human edit rate and time saved; if the edit rate does not decline, inspect the extraction logic.
3. Limited delegation: Auto-approve only "small amounts, within policy, with no duplicates"; route the rest to humans; monitor exceptions and complaints in the auto-approved segment.
4. Routine operation: Handle most cases by rule, escalate exceptions to people; continuously monitor success rate, cost, stop-loss triggers, and injection alerts.
5. Rollback: If any phase shows a major accounting error, unauthorized read, or sharp drop in success rate, immediately revert to the previous phase's permissions and preserve versions and logs for investigation.

**Answer**: Advance with "build trust in a shadow period, then delegate phase by phase, with rollback always available," breaking risk into tolerable small steps; every gate has explicit conditions for moving forward and backing off, rather than staking everything on one bet.
:::

:::example[📝 Example 2: Designing Post-Launch Monitoring and Feedback]
**Question**: Three months after launch, a supervisor asks, "How much has it actually saved us, and has it gotten worse?" Design a monitoring dashboard and feedback loop to answer this question.

**Steps**:

1. Effectiveness metrics: End-to-end success rate, field accuracy, and human edit rate, segmented by receipt layout to uncover weaknesses hidden by averages.
2. Efficiency metrics: Average processing time, tokens and cost per item, and total work hours saved versus manual processing.
3. Safety metrics: Stop-loss trigger count, rule-exception count, and unauthorized-access or injection alert count.
4. Feedback loop: Periodically convert human-edited drafts and adjudicated exceptions into new golden-dataset cases; run regression before every model / prompt / tool update.
5. Presentation: Show time saved per person per week alongside the "proportion requiring human intervention," honestly depicting the boundaries of automation rather than reporting only flattering numbers.

**Answer**: Monitoring must cover effectiveness, efficiency, and safety together, and turn human corrections into evaluation assets; this answers both "how much was saved" and "whether it has gotten worse," enabling continuous improvement.
:::

:::quiz[🧠 Quiz 10-4]
**1. What is the main value of shadow mode?**
- [x] Let the agent run in parallel with humans without taking effect, safely accumulating evaluation data and trust from real cases
- [ ] Let the agent go live fully automated right away
- [ ] Replace the audit log

> Explanation: Shadow mode compares differences without producing side effects, making it the safest and most practical validation gate before launch.

**2. Why maintain a feedback loop and regression testing after launch?**
- [x] External formats, policies, and models change, so human corrections must be added to the evaluation set to sustain accuracy
- [ ] Because an agent cannot be modified once it goes live
- [ ] To increase the number of daily notifications

> Explanation: Launch is the beginning of continuous operation; collecting feedback, running periodic regression, and rolling back when needed prevent accuracy from quietly eroding.

**3. Regarding the future of human–agent collaboration, which statement comes closest to this chapter's view?**
- [x] Agents take on repetitive routine work, while people focus on exception judgment, policy rulings, and final accountability
- [x] Agents will eventually completely replace all human decisions and responsibility
- [ ] Human–agent collaboration means using no automation at all

> Explanation: A mature design draws boundaries clearly and puts people in the right places so efficiency and accountability reinforce each other, rather than pursuing a human-free system.
:::

:::try[🧪 Try It]
Pick a small task you will genuinely do this week and that repeats (for example, organizing meeting notes, compiling weekly figures, or sorting receipts). Following 10-1, write out a six-field task brief, paying special attention to "non-goals"; then, following 10-2, list 3 to 4 narrow tools, each with clear read/write permissions and one "actionable error message"; finally, following 10-3, mark which judgments belong to rules and which action requires human approval. There is no need to write code right away — this design sheet alone already turns a vague idea into an implementable project.
:::

:::challenge[🔥 Challenge]
Turn the "travel expense reimbursement assistant agent" into a complete implementation plan: (1) write a six-field task brief and the autonomy placement for each stage; (2) design 4 tools (with names, structured parameters, read/write permissions, and error messages) and the placement of the three kinds of memory; (3) draw the input guardrails, output verification, rule gate, human approval, and stop-loss, and list auditable log fields; and (4) design 15 golden-dataset cases and four-phase launch / rollback conditions. Finally, explain in one page: if accuracy drops from 96% to 82% after launch, how would you pinpoint the cause from logs and decide whether to fix or roll back?
:::

:::key[🔑 Key Terms]
**Task brief**: a design document pinning down the goal, input, output, non-goals, success metrics, and cost of error. **Non-goals**: explicitly excluded scope that prevents scope creep. **Narrow tool**: a tool with a single responsibility, structured parameters, and independent permissions, easy to validate and restrict. **Actionable error message**: a tool return that identifies the problem and guides toward a safe next step, preventing the model from guessing. **Three kinds of memory**: the division among short-term memory (current context), long-term knowledge (RAG), and structured state (database). **Input / output guardrails**: deterministic format and plausibility checks before and after the model. **Rule gate**: handing if/else judgments to programs rather than the model. **Human-in-the-loop**: bringing in a person to guard only high-risk, low-confidence, or exception cases. **Stop-loss**: abort mechanisms such as retry caps, timeouts, maximum steps, and amount caps. **Shadow mode**: a safe validation phase that produces suggestions in parallel without taking effect. **Feedback loop**: turning human corrections into evaluation cases to continuously improve the system. **Rollback**: a contingency mechanism that reverts to a previous version or permission level on anomaly. **Human–agent collaboration**: a division of labor in which agents handle routine work and people handle exceptions and accountability.
:::

:::exam[🏆 Exam: Chapter 10]
**1. Which characteristic best suits a first agent project?**
- [x] Highly repetitive, with clear acceptance criteria and recoverable errors
- [ ] Open-ended, with no clear completion conditions and irreversible errors
- [ ] Requiring no interaction with any external system at all

> Explanation: A small, well-defined task lets you define acceptance criteria, build an evaluation set, and draw permissions — the key to a successful starter project.

**2. What is the main function of "non-goals" in a task brief?**
- [x] Exclude scope, prevent scope creep, and define requests to route to a person
- [ ] Increase the number of tools
- [ ] Replace the logs

> Explanation: Non-goals pin down the boundaries, giving design, evaluation, and permissions clear criteria.

**3. In the travel reimbursement flow, which stage should remain fully human?**
- [x] Actually disbursing funds after approval
- [ ] Extracting dates and amounts from receipts
- [ ] Flagging blurry receipts for confirmation

> Explanation: Disbursement is extremely costly and irreversible, so human approval must be retained; extraction and flagging are information processing.

**4. Which tool design best balances safety and debuggability?**
- [x] A single-responsibility `create_draft` with structured parameters, independent permissions, and no touch of formal systems
- [ ] One `do_everything` universal tool whose action the model fills in itself
- [ ] A single tool granted direct write access to the formal reimbursement sheet

> Explanation: Narrow tools are easy to validate, restrict, and diagnose; separating drafts from formal writes keeps side effects under control.

**5. Where should "whether this invoice has already been reimbursed" be stored?**
- [x] In a structured state database for precise deduplication and audit
- [ ] In the model's short-term memory
- [ ] In the system prompt

> Explanation: Deduplication requires precise, traceable state handled by a database index, not the model's memory.

**6. Which tool error message best avoids hallucination?**
- [x] Naming the missing field and hinting "do not guess; hand off to a human"
- [ ] Returning only "Error"
- [ ] Returning an empty value for the model to fill in itself

> Explanation: Actionable structured errors guide the model to stop loss and hand off to a human; vague errors instead encourage forcing a plausible value.

**7. What is the ideal way to trigger human-in-the-loop approval?**
- [x] Trigger only for high-risk, low-confidence, or rule-exception cases, with the reason explained
- [ ] Pop up a confirmation at every step
- [ ] Set no confirmation at all

> Explanation: Confirming everywhere makes people habitually approve without reading, defeating the purpose; precise triggering makes the gate truly meaningful.

**8. Which is most suited to a deterministic program rather than the model?**
- [x] Whether an amount exceeds the department reimbursement cap
- [ ] Interpreting the meaning of a handwritten note on a receipt
- [ ] Writing the processing progress as a fluent summary

> Explanation: Explicit rules belong in a program for stability and immunity to injection; semantics and text suit the model.

**9. What role does shadow mode play in a project's launch?**
- [x] Producing suggestions in parallel without taking effect, safely accumulating real evaluation data and trust
- [ ] Opening all write permissions immediately
- [ ] Replacing human review and audit

> Explanation: The shadow period compares differences without side effects, making it the most robust pre-launch validation gate.

**10. Regarding post-launch operation and human–agent collaboration, which is most appropriate?**
- [x] Continuous monitoring, collecting human-correction feedback, periodic regression, and retaining rollback, with people handling exceptions and accountability
- [x] Launch completes the work; no further updates to the evaluation set are needed
- [ ] Let the agent completely replace all human decisions and responsibility

> Explanation: Launch is the start of a continuous cycle; mature collaboration has agents handle routine work and people manage exceptions and accountability, sustained by feedback and rollback.
:::
