---
title: 'From Chatbots to AI Agents'
order: 1
level: 2
minutes: 22
summary: 'Starting from the chatbot you use every day, this chapter reveals the boundary between "answering" and "getting things done," introduces the four elements of an AI agent (goal, perception, action, and feedback), uses the autonomy spectrum to distinguish agents from fixed workflows, and explains why agents have only now come of age.'
---

:::note[📌 Chapter Highlights]
You have already used a chatbot to write emails, translate text, and explain code. But when you ask it to "organize this week's invoices, send them to the accountant, and add a reminder to my calendar," it will most likely only tell you *how* to do it rather than actually doing it for you. That boundary is the subject of this book: the **AI agent (autonomous agent)**. By the end of this chapter, you will be able to tell a chatbot from an agent, recognize the four elements that make an agent work, and judge whether a task is better suited to a fixed workflow or to an autonomous agent.
:::

## 1-1 What Chatbots Do — and What They Do Not

Let us start somewhere familiar. A chatbot is a conversational interface: you enter a message, and it returns text. Behind it is usually a large language model (LLM), plus a system prompt, safety filters, and conversation history.

The things it does well are almost all about **producing text**:

| What you ask it to do | What it delivers | Why it is up to the task |
| --- | --- | --- |
| Rewrite the tone of this email | A revised piece of text | Adjusting text never touches the outside world |
| Explain what this code does | An explanation | It relies on patterns learned during training |
| Summarize meeting notes into three points | Three bullet points | Both input and output stay inside the chat box |
| Give me a beef noodle soup recipe | Recipe text | Generation itself does not change the state of the world |

Now consider a different kind of request, to see where the boundary lies:

| What you want it to do | How a pure chatbot usually responds | Where it gets stuck |
| --- | --- | --- |
| Check whether my flight tomorrow is delayed | Tells you to look it up on the airline's website | Cannot access the internet for real-time data |
| Total the amounts in this spreadsheet and email them to my boss | Gives you a spreadsheet formula and an email template | Cannot read your files or send email |
| Compile a news digest for me every day at 9 a.m. | Explains how to set it up, but will not run it on a schedule | Stops when the conversation ends; no persistence |
| Automatically place an order when inventory runs low | Reminds you to "remember to check inventory" | Cannot connect to systems, decide, and execute |

Look closely and you will notice these impossible tasks share one trait: **they require stepping outside the chat box to read data, use tools, and change external state — while making a series of decisions along the way.** A chatbot passively responds "one question, one answer"; you ask one step, it answers one step, and you still have to do the rest yourself.

Here is a practical rule of thumb:

- **Only produces content, does not change the world**: a chatbot is sufficient.
- **Needs real-time data, tool operation, and a chain of steps to reach completion**: you need an agent.

:::tip[💡 Tip]
To decide whether a request calls for an agent, ask yourself: "Once it is done, has anything in the world changed besides this conversation?" If the answer is "the recipient got an email, a file was updated, an order was created," then it is an agent's job; if it is simply "I got a piece of text," a chatbot is usually enough.
:::

:::warning[⚠️ Common Mistake]
"Does adding a lot of plugins to a chatbot make it an agent?" Not necessarily. The key is not whether tools exist, but **who decides the next step**. If you have to click and command every single action manually, it is still a more advanced conversational tool. Only when it can plan its own steps, decide on its own which tool to use and when, and adjust based on results has it crossed the threshold into an agent.
:::

:::example[📝 Example 1: Who Does the Work?]
**Question**: Xiaohua wants AI to handle "this week's travel expense reimbursement." He lists four subtasks: (1) explain the reimbursement policy, (2) find flight and hotel receipts in email, (3) fill the amounts into the reimbursement form, and (4) submit the form to his supervisor. Which can a pure chatbot handle, and which require an agent?

**Steps**:

1. (1) Explaining the policy: produces only text and touches no external system → a chatbot suffices.
2. (2) Reading email attachments: requires connecting to a mailbox and parsing files → needs tools and an agent.
3. (3) Filling in the reimbursement form: requires modifying a real file or system → needs tools and an agent.
4. (4) Submitting the form: changes external state (the supervisor receives the request) → needs tools and an agent.

**Answer**: (1) can be handled by a chatbot; (2), (3), and (4) all require an agent that can read and write external systems and chain actions together.
:::

:::example[📝 Example 2: What Makes the Difference]
**Question**: Compare the two requests below and explain why the second one requires an agent: "(A) Write a payment reminder email to a customer" versus "(B) Find customers with overdue, unpaid invoices, email each of them a reminder, and record the list of customers already contacted in a spreadsheet."

**Steps**:

1. In (A), the input (customer details) is already provided by a person, and the output is only email text with no follow-up action.
2. (B) must first query billing data, filter the list, generate and send an email to each customer, and then update the records, spanning multiple systems.
3. (B) also involves data-driven judgments such as "what counts as overdue" and "who to send to," as well as updating state after execution.

**Answer**: (A) is a single instance of text generation; (B) requires autonomously retrieving data, using tools in sequence, and updating external state — the quintessential job of an agent.
:::

:::quiz[🧠 Quiz 1-1]
**1. What is the most critical difference between a chatbot and an AI agent?**
- [x] An agent can plan its own steps, use tools, and change external state, while a chatbot mainly produces text replies
- [ ] An agent always answers more fluently than a chatbot
- [ ] Chatbots cannot handle Chinese, while agents can

> Explanation: The difference is whether it can step outside the chat box and autonomously use tools to complete a chain of actions — not writing style or language support.

**2. Which of the following tasks can usually be handled by a pure chatbot?**
- [x] Rewriting an English contract in plain Chinese
- [ ] Fetching stock prices on a schedule every day and updating a spreadsheet
- [ ] Automatically restarting a service when a server anomaly is detected

> Explanation: Rewriting text stays inside the chat box; scheduled data fetching, file updates, and service restarts all involve external systems and continuous execution.

**3. When deciding whether you need an agent, which question is the most useful?**
- [x] Once it is done, has any external data or state changed beyond the conversation itself?
- [ ] Does the question exceed one hundred characters?
- [ ] Has the user paid for a subscription?

> Explanation: Whether it reads and writes the outside world and works through to completion is the core criterion distinguishing text generation from an autonomous agent.
:::

## 1-2 What Is an AI Agent: Goal, Perception, Action, and Feedback

Next, let us give the AI agent a clear working definition:

**An AI agent is a system with a large language model at its decision-making core that can autonomously perceive its environment, select and execute actions to achieve a goal, and adjust its next step based on the results.**

Four elements in this sentence are worth examining one by one:

| Element | What it does | How it maps to implementation |
| --- | --- | --- |
| **Goal** | The final outcome to be achieved, not a single question | The task assigned by the user, or the mission set by the system prompt |
| **Perception** | Gathers information about the current environment | Reading conversations, files, databases, web pages, and API responses |
| **Action** | Acts on the outside world | Calling tools, reading and writing files, sending email, issuing commands |
| **Feedback** | Observes the result of an action and judges whether it is closer to or farther from the goal | Tool return values, error messages, and validation checks |

Chaining the four elements together gives the most basic agent loop: **toward the goal → perceive the current state → decide and execute an action → observe feedback → decide the next step**, repeating until the goal is reached or it is determined that progress cannot continue. Chapter 2 breaks this loop down in greater detail.

Two concepts that are often confused need to be clarified first.

First, **the model is the "brain"; the agent is the "whole system."** A lone LLM only predicts the next token from its input; it is the surrounding layer of loop, tools, memory, and stopping conditions that turns it into an agent capable of getting things done. So the same model, fitted with different tools and workflows, can differ greatly in capability.

Second, **an agent is neither fully automatic nor omnipotent.** It is still limited by the model's judgment, tool permissions, and context window; if poorly designed, it may take detours, use the wrong tool, or even repeat itself in the wrong direction. For that reason, "how to constrain and supervise an agent" is a recurring theme throughout this book.

:::tip[💡 Tip]
When evaluating a product that claims to be an "agent," check it against these four elements: Does it have a clear goal? Can it perceive external data? Can it actually execute actions? Does it correct itself based on results? Only when all four are present is it a complete agent; without feedback, it is usually just scripted automation.
:::

:::warning[⚠️ Common Mistake]
Assuming that "an agent thinks for itself, so it does not need a clear goal." The opposite is true: the vaguer the goal, the more easily an agent drifts off course or overreaches midway. "Help me handle customer issues" versus "find customers who have not received a reply within 24 hours today, send an apology email using the company template, and log it" — only the latter gives the agent clear acceptance criteria.
:::

:::example[📝 Example 1: Mapping the Four Elements]
**Question**: A "customer service assistant agent" is tasked with reading today's complaint emails, looking up order status, creating replacement orders for eligible orders, and replying to customers. Identify the goal, perception, action, and feedback of this system.

**Steps**:

1. Goal: Process all of today's eligible complaints (including creating replacement orders and sending replies).
2. Perception: Read the content of complaint emails and query the status in the order database.
3. Action: Create replacement orders and send reply emails.
4. Feedback: The database returns whether each replacement order was created successfully, the mail system returns whether each message was sent, and whether any unprocessed emails remain.

**Answer**: The goal is "all of today's eligible complaints fully processed"; perception comes from emails and order data; actions are creating replacement orders and replying; and feedback consists of each tool's execution results plus the count of remaining items, which determines whether to move on to the next email.
:::

:::example[📝 Example 2: Model, Product, and Agent]
**Question**: Xiaomei says, "The chat app I use switched to a new model, so now it has become an agent." What is inaccurate about this inference?

**Steps**:

1. Switching models only changes the reasoning capability of the "brain"; it does not automatically add a loop of perception, action, and feedback.
2. To become an agent, it also needs access to external tools, a goal and stopping conditions, and the ability to adjust based on tool results.
3. If the app merely gives smarter replies, it may still be a chatbot; whether something is an agent depends on the system architecture, not the model's name.

**Answer**: Upgrading the model does not equal becoming an agent. Only a complete system with a goal, tools for perception, action execution, and feedback-driven correction qualifies as an agent.
:::

:::quiz[🧠 Quiz 1-2]
**1. Among the four elements of an AI agent, which one is responsible for judging "whether we are closer to or farther from the goal"?**
- [x] Feedback (observation / feedback)
- [ ] Goal
- [ ] The font size of the system prompt

> Explanation: Feedback is the result observed after an action, used to assess the current state and decide the next step; the goal sets the direction but provides no information about the current state.

**2. Which statement is most accurate?**
- [x] The LLM is the agent's decision-making core, but an agent also includes tools, memory, and a control loop
- [ ] An agent is simply a larger language model with no other components
- [ ] As long as there is a system prompt, a chatbot is automatically an agent

> Explanation: The model is the brain; the agent is the complete system that wraps around the brain and enables it to perceive and act.

**3. Why does a more specific goal usually make an agent more stable?**
- [x] A specific goal provides clear acceptance criteria, reducing room for drift and overreach
- [ ] A specific goal increases the number of model parameters
- [ ] A specific goal makes tools disappear automatically

> Explanation: Vague goals make it hard for an agent to tell when it is done, so it tends to take detours or do too much; a clear goal paired with checkable conditions allows it to converge reliably.
:::

## 1-3 The Spectrum of Autonomy: From Fixed Workflows to Autonomous Agents

"Agent" is not an on/off switch; it is better understood as a **spectrum of autonomy**. From least autonomous to most autonomous, four common forms can be arranged:

| Form | Who decides the steps | Typical example | Strength | Risk |
| --- | --- | --- | --- | --- |
| Fixed script | A person hard-codes every step in advance | Emailing the same report every day at 9:00 a.m. | Stable, predictable, inexpensive | Breaks at the slightest change |
| Workflow | A person designs the flowchart; the model fills in only a few boxes | Form received → model summarizes → human reviews → send | Controllable, easy to debug | Limited flexibility |
| Semi-autonomous agent | The model decides some steps, with human checkpoints at key points | Automatically looks up data and drafts, requiring human approval before sending | Balances efficiency and safety | Requires designing approval points |
| Autonomous agent | The model plans and executes all the way to completion | Given a goal, it researches, decomposes, executes, and verifies on its own | Handles open-ended tasks | Drift, accumulated errors, unpredictability |

In practice, **what most enterprises deploy is "workflows" and "semi-autonomous agents," not fully hands-off autonomous tasks.** The reason is practical: the higher the autonomy, the harder it is to guarantee that every step is correct, and the more you need permissions, audit, and stop-loss measures. This is not a shortfall of the technology, but a trade-off in risk management.

To choose where on the spectrum a task belongs, ask three questions:

1. **Is the task open-ended?** If every step can be listed in advance → use a fixed script or workflow; if decisions depend on what is discovered after the first step → you need an agent.
2. **How costly is a mistake?** A wrong email or a wrong order is expensive → add human approval at key points; merely drafting text → you can allow more autonomy.
3. **Is the environment stable?** Fixed formats and few system changes → process automation is enough; messy data and many exceptions → an agent's flexibility becomes valuable.

:::tip[💡 Tip]
A good starting point is "**start with a workflow, then gradually delegate more**": first turn the repetitive steps into a controllable process, placing a model only in the single box that most needs judgment; once you have built up enough trust and records, slowly hand adjacent steps to the agent as well. This is far safer than going fully automatic from day one.
:::

:::warning[⚠️ Common Mistake]
Believing that "more autonomy means more advanced, so it is always the better choice." In real business, a fixed script that runs reliably for three years is often more valuable than a fully autonomous agent that frequently breaks. The goal of a technical choice is to "solve the problem with controllable risk," not to maximize autonomy.
:::

:::example[📝 Example 1: Placing Tasks on the Spectrum]
**Question**: For each of the three tasks below, choose the most suitable form on the spectrum and give one reason: (1) email last month's revenue figures to shareholders on the 1st of each month, (2) judge from an incoming customer email whether a refund is needed and draft a refund explanation if so, (3) monitor servers, diagnosing and attempting repairs on its own when anomalies occur, and notifying an engineer only if it cannot fix them.

**Steps**:

1. (1) Fixed steps, fixed data format, high stakes → fixed script or workflow; no agent judgment needed.
2. (2) Requires interpreting meaning but stops at "drafting" → workflow plus model judgment, or a semi-autonomous agent (human approval before sending).
3. (3) Must diagnose before deciding on action, so the path cannot be hard-coded in advance → semi-autonomous to autonomous agent, with permissions and stop-loss measures (for example, no deleting data).

**Answer**: (1) fixed workflow; (2) workflow / semi-autonomous (draft requires human approval); (3) semi-autonomous to autonomous agent with more sandboxed environments and permission boundaries. Autonomy rises with "uncertainty" and "fault-tolerant design."
:::

:::example[📝 Example 2: Why Not Go Fully Automatic Right Away?]
**Question**: A bank wants to use an agent to automatically handle customers' billing disputes. The manager asks, "Since the agent can make its own judgments, why not let it debit or refund accounts directly?" Give two arguments against this.

**Steps**:

1. The cost of a misjudgment is extremely high: the model might misread intent or be influenced by prompt injection, and touching money directly would cause real losses and regulatory problems.
2. Accountability and audit: financial actions require traceable authorization and review, which fully autonomous decisions can hardly satisfy under regulatory and internal-control requirements.

**Answer**: Hand "looking up data and drafting recommendations" to the agent, while reserving "actually debiting / refunding" for human approval or strict rule gates — precisely the value of a semi-autonomous design on the spectrum.
:::

:::quiz[🧠 Quiz 1-3]
**1. Regarding the "spectrum of autonomy," which statement is correct?**
- [x] From fixed scripts to autonomous agents is a continuous trade-off; higher autonomy requires more permissions and risk controls
- [ ] An agent has only two states: present or absent
- [ ] Higher autonomy is always better suited to every task

> Explanation: Autonomy is a matter of degree, not presence or absence; in practice, teams choose workflows or semi-autonomous designs based on task uncertainty and the cost of errors.

**2. Which situation is best suited to a "workflow" rather than a fully autonomous agent?**
- [x] Every step can be specified in advance, and the model only needs to summarize in one of the steps
- [ ] The goal is open-ended and the solution path cannot be anticipated
- [ ] The model must decide on its own which tools to use

> Explanation: When steps are fixed and flexibility is rarely needed, a workflow is more stable and easier to debug and control.

**3. What is the main idea behind "start with a workflow, then gradually delegate more"?**
- [x] Begin with a controllable, low-risk design and raise autonomy slowly after building trust
- [ ] Give the agent maximum permissions from the start and take them back if something goes wrong
- [ ] Never use an agent

> Explanation: This is a progressive approach to risk management that balances the benefits of automation with predictability.
:::

## 1-4 Why Now: The Maturity of Models, Tools, and Cost

The concept of an agent is not new. Why has it only become genuinely usable in the last two or three years? It can be understood as three threads maturing at the same time.

**First, models have improved in reasoning and instruction-following.** Early language models struggled to follow multi-step instructions reliably, often forgetting the goal or format midway. Recent models have made clear progress in "decomposing tasks according to instructions, deciding when to call a tool, and extracting key points from tool results," giving them the ability to serve as an agent's decision-making core.

**Second, tool interfaces have standardized.** In the past, every system needed its own custom connector; now "function calling" has become a standard model capability, and common protocols such as the Model Context Protocol (MCP) have emerged, making it much easier for agents to connect to files, databases, APIs, and various applications. Chapter 3 explains this in detail.

**Third, cost and latency have fallen to affordable levels.** Putting multi-step autonomous execution into a real workflow requires each call to be cheap and fast enough. Falling model prices, the rise of smaller models, and routing strategies have made "letting the agent think a few more steps and try a few more times" economically viable.

| Condition | A few years ago | Now | Impact on agents |
| --- | --- | --- | --- |
| One more step of model reasoning | Often drifted from instructions | Reliably follows multi-step instructions | Supports planning and correction |
| Connecting external tools | Custom-built per system, fragile | Function calling plus common protocols | Can quickly connect to real systems |
| Cost per call | High; dared not retry | Dropped sharply; smaller models available | Allows loops, retries, and checks |
| Ecosystem and frameworks | Fragmented | Mature frameworks and observability tools | Easier development, debugging, and audit |

However, "technological maturity" does not mean "safe to use however you like." Precisely because agents really do operate on and change the outside world, a new class of risks comes with them: they may misuse tools, be lured by malicious content (prompt injection), or accumulate a string of small mistakes without anyone noticing. Chapter 9 is devoted to evaluation and safety.

To sum up this chapter in one sentence: **chatbots brought AI into the chat box; agents bring AI into the workflow.** In the chapters that follow, we will take apart step by step this machine that turns goals into actions.

:::tip[💡 Tip]
To feel the difference between an agent and a chatbot, find an AI product that supports "tools / plugins" and give it two commands: one asking it only to "write out the steps," and one asking it to "actually carry them out." Comparing how much you have to do by hand in each case will teach you more than reading ten definitions.
:::

:::warning[⚠️ Common Mistake]
Interpreting the recent agent boom as "all earlier ideas were wrong." In fact, the agent architecture (perception — planning — action — feedback) has existed for a long time; what changed is whether the underlying models are reliable enough, the tools standardized enough, and the costs low enough. Rather than chasing buzzwords, grasp this core structure that does not change with passing trends.
:::

:::example[📝 Example 1: Which Bottleneck Did Each Maturity Thread Solve?]
**Question**: Match the three advances — "better reasoning," "standardized interfaces," and "lower cost" — to one problem that early agents commonly got stuck on.

**Steps**:

1. Better reasoning → early models drifted or forgot the goal halfway through multi-step instructions; now they can plan and correct more reliably.
2. Standardized interfaces → early on, each external system required bespoke integration; now function calling and common protocols greatly reduce wiring costs.
3. Lower cost → early on, trying a few more steps or verifying once more was too expensive; now loops, retries, and checks are affordable.

**Answer**: The three respectively removed the bottlenecks of "unstable decisions," "hard wiring," and "afraid to run more," and only their combination allowed agents to become practical.
:::

:::example[📝 Example 2: New Responsibilities After Maturity]
**Question**: Why does making agents "usable" make safety more important than in the chatbot era? Give two reasons.

**Steps**:

1. A chatbot's mistake is usually just "one wrong sentence," and the reader still has a chance to judge for themselves; an agent's mistake may already have sent an email, modified a file, or placed an order — the consequence has already happened.
2. Agents read external content (web pages, emails, files), which may hide malicious instructions that lure the agent into unintended actions.

**Answer**: Because agents can "change the state of reality" and are exposed to untrusted external data, the impact of errors and attacks escalates from "saying the wrong thing" to "doing the wrong thing," making permissions, audit, and stop-loss measures critical.
:::

:::quiz[🧠 Quiz 1-4]
**1. Which of the following is NOT one of the reasons mentioned in this section for agents maturing in the last two or three years?**
- [x] A major increase in screen resolution
- [ ] More reliable multi-step reasoning and instruction-following in models
- [ ] The rise of function calling and common tool protocols

> Explanation: The three threads of maturity are model reasoning, standardized tool interfaces, and falling cost and latency; screen resolution is unrelated to agent capability.

**2. What role does the Model Context Protocol (MCP) play in the agent ecosystem?**
- [x] A common protocol that lets agents connect to external data and tools in a consistent way
- [ ] A training method for making models larger
- [ ] An algorithm for encrypting conversation history

> Explanation: MCP is a standardized protocol for communication between models / agents and external tools and data sources, reducing the cost of per-system customization.

**3. Why do agents need more attention to safety than chatbots?**
- [x] Because they actually execute actions, change external state, and encounter untrusted external content
- [ ] Because they use more words
- [ ] Because they cannot handle Traditional Chinese

> Explanation: An agent's errors turn into real consequences, and it may be exposed to prompt injection from external content, so permissions and audit are indispensable.
:::

:::try[🧪 Try It]
Open an AI service that supports tools or plugins and give it this command first: "List the steps for planning a week of healthy dinners." Then give it: "Look up the price of chicken breast at nearby supermarkets and save a grocery list as a note." Compare the two: did the second one require the AI to actually read data and use tools? At which points did you have to confirm or take over yourself? Make two checklists: "what the AI did on its own" and "what you still had to do."
:::

:::challenge[🔥 Challenge]
Pick something you repeat every week that involves two or more tools (for example, organizing invoices, preparing a weekly report, or scheduling a meeting). First write a "workflow version" in which every step can be determined in advance. Then write down, "if this were handed to a semi-autonomous agent, which steps could be delegated and which must keep human approval." Finally, explain why you drew the boundary where you did.
:::

:::key[🔑 Key Terms]
**AI agent (autonomous agent)**: a system with an LLM at its decision-making core that can autonomously perceive, act, and adjust based on feedback in pursuit of a goal. **Goal**: the final outcome an agent is to achieve. **Perception**: gathering information about the environment, such as reading files, querying databases, or calling APIs. **Action**: an operation performed on the outside world, such as sending email, modifying a file, or placing an order. **Feedback (observation)**: the result of an action, used to decide the next step. **Autonomy spectrum**: the continuum from fixed scripts and workflows to semi-autonomous and autonomous agents. **Workflow**: a process whose steps and branches are defined in advance, with the model participating in only some parts. **Human-in-the-loop**: a design that preserves human approval before key actions. **Function calling**: the standard mechanism that lets a model request calls to external functions / tools. **MCP (Model Context Protocol)**: a common protocol connecting models to external tools and data sources. **Prompt injection**: an attack in which external content carries malicious instructions that lure an agent away from its original goal.
:::

:::exam[🏆 Exam: Chapter 1]
**1. What is the most fundamental difference between a chatbot and an AI agent?**
- [x] An agent can plan autonomously and use tools to change external state, while a chatbot mainly produces text replies
- [ ] An agent's answers are always longer
- [ ] Chatbots cannot understand the user's language

> Explanation: The key is whether it steps outside the chat box, autonomously uses tools, and completes a chain of actions that change reality.

**2. Which of the following is best suited to a pure chatbot rather than an agent?**
- [x] Rewriting a technical document as an explanation for beginners
- [ ] Monitoring inventory daily on a schedule and reordering automatically when it runs low
- [ ] Reading email attachments, entering them into an accounting system, and submitting

> Explanation: Rewriting text only produces content and does not change external systems; the other two involve reading and writing external data and executing actions.

**3. What are the four basic elements of an AI agent?**
- [x] Goal, perception, action, and feedback
- [ ] Input, output, font, and color
- [ ] Training, fine-tuning, compression, and deployment

> Explanation: The agent loop is "toward the goal → perceive → act → observe feedback → decide again"; all four elements are indispensable.

**4. In the agent loop, what is the main function of "feedback"?**
- [x] Providing the result of an action so the agent can assess the current state and adjust its next step
- [ ] Making the reply sound more polite
- [ ] Increasing the number of model parameters

> Explanation: Without feedback, the agent cannot confirm whether an action succeeded or converge on the goal; feedback lets it correct course instead of running blindly.

**5. Regarding the relationship between a "model" and an "agent," which statement is correct?**
- [x] The model is the decision-making core, while the agent is the complete system including tools, memory, and a control loop
- [ ] The two words are completely synonymous
- [ ] An agent is a program that works without a language model

> Explanation: A lone LLM only predicts the next token; adding perception, action, and feedback forms a system that constitutes an agent.

**6. On the spectrum of autonomy, which form best fits a task with "fixed steps that occasionally need a model summary"?**
- [x] Workflow
- [ ] Fully autonomous agent
- [ ] A completely unautomated manual process

> Explanation: When the steps can be defined in advance, a workflow is stable, easy to debug, and low-risk, with no need for high autonomy.

**7. Why do real-world deployments often use "semi-autonomous agents" or "human-in-the-loop"?**
- [x] To balance efficiency and risk by having a person guard key actions
- [ ] Because the model cannot generate any text
- [ ] Because tools cannot access the network

> Explanation: Reserving human approval for high-cost actions (such as sending email or making payments) prevents autonomous decisions from causing real losses.

**8. Which of the following is NOT a main reason agents have matured in the last two or three years?**
- [x] Improved exterior design of graphics cards
- [ ] Improved multi-step reasoning and instruction-following in models
- [ ] Widespread adoption of function calling and common tool protocols, plus lower cost

> Explanation: Maturity comes from three threads advancing together — model capability, tool standardization, and cost — and has nothing to do with hardware appearance.

**9. Compared with chatbots, what is the fundamental reason agents pose greater safety risks?**
- [x] They actually execute actions, change external state, and may read external content containing malicious instructions
- [ ] They write more lines of code
- [ ] They can only use English

> Explanation: An agent's mistakes become accomplished real-world consequences, and it is exposed to attacks such as prompt injection, so permissions and audit are needed.

**10. If you were designing a "billing dispute handling agent" for a bank, which design is most appropriate?**
- [x] The agent handles looking up data, making judgments, and drafting recommendations, while actual refunds still require human approval
- [ ] Let the agent debit customer accounts directly with no human involvement
- [ ] Use no tools at all and have it answer in text only

> Explanation: High-risk key actions should retain human gates and traceable audit, letting the agent handle information processing and drafts to balance efficiency with internal control.
:::
