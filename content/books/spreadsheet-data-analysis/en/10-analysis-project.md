---
title: 'Hands-On: Completing an Analysis Report'
order: 10
level: 1
minutes: 22
summary: 'Using a small shop''s yearly sales case, tie together the data cleaning, formulas, pivot tables and charts learned earlier to produce the final analysis report.'
---

:::note[📌 Chapter overview]
In this last chapter, we put everything we have learned to use: start from a set of raw sales records, clean them up, calculate the results, make charts, and finally write a one-page analysis report with conclusions.
:::

## 10-1 The question and the data

**The problem**: Ye runs a small grocery store. He has sales records from January to June last year, and wants to answer three questions:

1. Which product makes the most money?
2. How did monthly sales change?
3. Which month needs special attention?

**Raw data** (a few rows shown; about 100 rows in total):

| Date | Product | Quantity | Unit price |
| --- | --- | --- | --- |
| January | Apple | 10 | 20 |
| January | Banana | 15 | 12 |
| January | Orange | 8 | 18 |
| February | Apple | 12 | 20 |
| February | Banana | 9 | 12 |
| February | Orange | 14 | 18 |

**Ask clearly before analyzing**: what is each row of this data? "One row = one sale of one product in one month." Is any column missing? To answer questions 1 and 2 we need the "amount", but for now we only have quantity and unit price — so we need to add a column ourselves: `=Quantity*UnitPrice`.

:::tip[💡 Quick tip]
First write the three questions to answer on paper or on the first worksheet. Keep comparing against the questions as you analyze, so you don't end up with a pile of charts that don't answer them.
:::

:::warning[⚠️ Common mistake]
If you chart the data the moment you get it, you often find the chart is empty or the numbers look odd. Spend two minutes first understanding what each column is and what its units are.
:::

:::example[📝 Example 1: Define the question first]
**Task**: Ye says "I want to know how the shop is doing." That sentence can't be turned into a chart directly. What kind of question should you rewrite it as first?

**Steps**:

1. "How is it doing" is too vague.
2. Rewrite it in a form that can be answered.
3. For example: "Which product has the highest sales amount?" "Which month has the highest sales amount?"

**Answer**: Rewrite a vague question as a specific question that can be answered with data.
:::

:::example[📝 Example 2: Check whether the data is enough]
**Task**: To work out the monthly sales amount, are the current columns (date, product, quantity, unit price) enough?

**Steps**:

1. Sales amount = quantity × unit price.
2. The data has quantity and unit price.
3. You just need to add a column with the formula `=Quantity*UnitPrice`.

**Answer**: Yes, but you need to add an "Amount" column and calculate it with a formula.
:::

:::quiz[🧠 Quiz 10-1]
**1. When you get a new set of data, what should be the first step of the analysis?**
- [x] Understand what each column is
- [ ] Make a pivot table right away
- [ ] Draw a chart right away

> Explanation: Understand what each column represents first, so you don't use the data the wrong way.

**2. What is wrong with a question like "how is it doing"?**
- [x] It is too vague and has to be rewritten as a question data can answer
- [ ] There is nothing wrong with it
- [ ] It is too simple

> Explanation: It is too vague; first rewrite it as a specific question that data can answer.

**3. Sales amount = quantity × unit price. The data only has quantity and unit price. What should you do?**
- [x] Add a column and calculate the amount with a formula
- [ ] There is no way
- [ ] Guess

> Explanation: Just add a column and calculate the amount with a formula such as `=C2*D2` (quantity × unit price).

:::

## 10-2 Cleaning and checking

Before starting the analysis, do three things:

**First: clean the data**

- Use `TRIM` to clear spaces at the start and end of the product names.
- Check whether there are duplicate rows (`COUNTIF`).
- Make sure "Quantity" and "Unit price" are both numbers (right-aligned).

**Second: add an Amount column**

In E1 type "Amount", and in E2 type:

```
=C2*D2
```

Then fill down to the last row.

**Third: check**

- Use `COUNTA(A2:A200)` to count the entries and see whether it matches the number of records in the original data.
- Use `SUM(E2:E200)` to work out the total amount. Does it match the store's cash register system?
- If it doesn't match, don't go on — find out why first.

:::tip[💡 Quick tip]
Checking doesn't have to be complicated: work out the total once with `SUM` and see whether the two numbers are the same — that catches most problems.
:::

:::warning[⚠️ Common mistake]
If you find the totals don't match, don't just treat it as "not much difference". The first step of data analysis is trusting the data; only when the data is correct do the conclusions mean anything.
:::

:::example[📝 Example 1: Add an Amount column]
**Task**: Quantity is in column C and unit price is in column D. To calculate the amount in column E, how do you write the formula in E2?

**Steps**:

1. Amount = quantity × unit price.
2. The multiplication sign is `*`.
3. In E2 write `=C2*D2`, then fill down.

**Answer**: `=C2*D2`.
:::

:::example[📝 Example 2: Check the number of entries]
**Task**: The original data says there are 100 records. How do you quickly confirm this with the spreadsheet after cleaning?

**Steps**:

1. In a blank cell write `=COUNTA(A2:A500)`.
2. See whether the result is 100.
3. If not, find the rows that are missing or extra.

**Answer**: Use `=COUNTA(A2:A500)` to count the non-blank entries.
:::

:::quiz[🧠 Quiz 10-2]
**1. When adding an "Amount" column, what should the formula in E2 be (quantity in column C, unit price in column D)?**
- [x] `=C2*D2`
- [ ] `=C2+D2`
- [ ] `=SUM(C2:D2)`

> Explanation: Quantity is in column C and unit price in column D, so the amount is `=C2*D2`.

**2. How do you confirm that the number of records matches the original?**
- [x] Use `COUNTA` to count non-blank cells
- [ ] Use `MAX` to find the largest value
- [ ] No need to check

> Explanation: `COUNTA` counts the number of non-blank cells.

**3. What should you do when the total amount doesn't match the cash register system?**
- [x] Find out why first, confirm the data is right, then continue
- [ ] Go straight on with the analysis
- [ ] Ignore the difference

> Explanation: Find out why first, confirm the data is right, then continue the analysis.

:::

## 10-3 Analysis: pivot tables and calculations

Once the data is clean, it's time to answer the questions.

**Question 1: Which product makes the most money?**

Make a pivot table: put "Product" in Rows and "Amount" in Values. You immediately see the total amount for each product; sort it from largest to smallest and you know.

**Question 2: How did monthly sales change?**

Make another pivot table: put "Month" in Rows and "Amount" in Values.

**Maybe add a bit more**: to work out the "growth rate", you can add a column next to it:

```
=(this month − last month)/last month
```

For example, if the sales amounts are in column B, B3 is February and B2 is January, write `=(B3-B2)/B2` in C3, then set the format of C3 to "Percentage".

:::tip[💡 Quick tip]
You can use "Sort" on the pivot table result to put the big ones first; or use "Conditional Formatting → Data Bars" to give the numbers little bars, so you can see high and low at a glance.
:::

:::warning[⚠️ Common mistake]
A negative "growth rate" isn't necessarily bad (for example in a slow season) — it depends on the context. If the percentage-formatted result shows "-20%", it means this month is 20% less than last month.
:::

:::example[📝 Example 1: Use a pivot table to find the most profitable product]
**Task**: The data columns are date, product, quantity, unit price and amount. To find which product has the highest total amount, how do you set up the pivot table?

**Steps**:

1. "Insert → PivotTable" on the data.
2. Put "Product" in Rows and "Amount" in Values.
3. Sort by amount from largest to smallest (or look at the largest number beside it).

**Answer**: Product in Rows, amount in Values, then sort by amount.
:::

:::example[📝 Example 2: Work out the monthly growth rate]
**Task**: B2 is January's amount, 1000, and B3 is February's amount, 1200. What is February's month-over-month growth rate? How do you write the formula?

**Steps**:

1. Growth rate = (this month − last month) ÷ last month.
2. `=(1200-1000)/1000` = 0.2 = 20%.
3. In C3 write `=(B3-B2)/B2` and set the format to Percentage.

**Answer**: 20%; the formula is `=(B3-B2)/B2`.
:::

:::quiz[🧠 Quiz 10-3]
**1. To find "which product makes the most money", how do you set up the pivot table fields?**
- [x] Product in Rows, amount in Values
- [ ] Date in Rows, product in Values
- [ ] Amount in Rows, product in Values

> Explanation: Put Product in "Rows" and Amount in "Values".

**2. To work out the "monthly growth rate", what should the formula look like?**
- [x] `=(this month − last month)/last month`
- [ ] `=this month + last month`
- [ ] `=this month * last month`

> Explanation: Growth rate = (this month − last month) ÷ last month.

**3. B2 is 1000 and B3 is 1200. What is the growth rate?**
- [x] 20%
- [ ] 200%
- [ ] 2%

> Explanation: (1200 − 1000) ÷ 1000 = 0.2, which is 20%.

:::

## 10-4 Charts and a one-page summary

After the numbers are calculated, make two charts:

1. **Column chart**: the total amount for each product (sorted from largest to smallest).
2. **Line chart**: how the monthly total amount changed.

**Write a one-page summary**. A good summary has three parts:

| Part | What to write | Example |
| --- | --- | --- |
| Finding | What the data tells us | "Apple has the highest sales, 40% of the total." |
| Evidence | Numbers or a chart | "Apple totals 12,000 dollars, followed by banana at 8,000 dollars." |
| Recommendation | What could be done | "Next month we could order more apples." |

**Don't forget to state the source and the time period of the data**: for example "Source: in-store cash register system; period: January–June 2025".

**Sharing and exporting**

- Share a link: in Google Sheets click "Share" and set who can view or edit; in Excel, save the file and send it to the other person.
- Export to PDF: File → Download / Export → PDF.
- Before printing, use "Print Preview" to make sure no column is cut off, and set it to landscape so it's easier to read.

:::tip[💡 Quick tip]
Put the charts and summary at the top of the same worksheet and the data below or on another worksheet, so readers see the conclusion as soon as they open it.
:::

:::warning[⚠️ Common mistake]
Don't just call a chart title "Chart 1". Give it content, for example "Sales by product, first half of 2025". Let readers know what the chart is about without reading the text.
:::

:::example[📝 Example 1: Write a conclusion]
**Task**: The pivot table shows Apple has the highest sales, 40% of the total. Write one sentence using "finding + evidence".

**Steps**:

1. Finding: Apple has the highest sales, 40% of the total.
2. Evidence: Apple totals 12,000 dollars.
3. Put it into one sentence: "Apple is the product with the highest sales, totaling 12,000 dollars, 40% of the total."

**Answer**: "Apple is the product with the highest sales, totaling 12,000 dollars, 40% of the total."
:::

:::example[📝 Example 2: State the scope of the data]
**Task**: Ye sent the report to a friend, and the friend only saw one line chart. What information should he add?

**Steps**:

1. What is this chart about? → A title.
2. Where does the data come from? → The data source.
3. What period does it cover? → The date range.

**Answer**: Add a chart title, the data source, and the date range the data covers.
:::

:::quiz[🧠 Quiz 10-4]
**1. What three parts should a good analysis summary contain?**
- [x] Finding, evidence, recommendation
- [ ] Cover, contents, appendix
- [ ] Color, font, picture

> Explanation: A good summary contains finding, evidence and recommendation.

**2. How should a chart title be written?**
- [x] Write out the content, for example "Sales by product, first half of 2025"
- [ ] Just "Chart 1"
- [ ] No need to write one

> Explanation: The title should state what the chart shows, so readers understand it without reading the body text.

**3. When sharing an analysis report, what should you add so readers can judge how reliable it is?**
- [x] The data source and the data range
- [ ] Your age
- [ ] The brand of your computer

> Explanation: State the data source and the data range so readers can judge how reliable it is.

:::

:::try[🧪 Try it]
Using this sales table (at least 20 rows), go through the complete flow: clean → add an Amount column → pivot table (product × amount) → column chart and line chart → three-line conclusion. When you're done, name the file "Sales analysis" and export it as a PDF.
:::

:::challenge[🔥 Challenge]
Find a set of real data of your own (for example receipts, how many times you exercised, your reading time) and go through the complete flow again: ask three clear questions first, clean the data, check it, analyze it, draw charts, and finally write one page of "finding + evidence + recommendation".
:::

:::key[🔑 Key terms]
**Analysis report**: a document that organizes the results of a data analysis into findings and recommendations. **Amount**: the value you get by multiplying quantity by unit price. **Growth rate**: (this period − last period) ÷ last period, usually shown as a percentage. **Summary**: a few sentences stating the most important conclusions. **Data source**: where the data comes from. **Export**: saving a spreadsheet in another format such as PDF. **Reconciliation**: comparing counts and totals to check they are correct.
:::

:::exam[🏆 Chapter 10 exam]
**1. When you get a new set of data, what should be the first step?**
- [x] Understand what each column is
- [ ] Draw a chart right away
- [ ] Send it to someone right away

> Explanation: Understand what each column is first.

**2. How should you handle a question like "how is it doing"?**
- [x] Rewrite it as a specific question that data can answer
- [ ] Don't deal with it
- [ ] Just go ahead

> Explanation: Rewrite it as a specific question that data can answer.

**3. Quantity is in column C and unit price in column D. Where should the amount formula go?**
- [x] `=C2*D2`
- [ ] `=C2+D2`
- [ ] `=SUM(C2:D2)`

> Explanation: `=C2*D2`.

**4. How do you quickly confirm the number of records?**
- [x] Use `COUNTA` to count non-blank cells
- [ ] Use `AVERAGE` to calculate the average
- [ ] Use `MAX` to find the largest

> Explanation: `COUNTA` counts non-blank cells.

**5. What should you do when the total amount doesn't match the cash register system?**
- [x] Find the reason first, confirm the data is right, then continue
- [ ] Keep going
- [ ] Change the numbers

> Explanation: Find out why first; confirm the data is right before continuing.

**6. To find "which product has the highest total amount", how do you set up the pivot table?**
- [x] Product in Rows, amount in Values
- [ ] Date in Rows, amount in Values
- [ ] Amount in Rows, unit price in Values

> Explanation: Put Product in Rows and Amount in Values.

**7. B2 is 1000 and B3 is 1200. What is the monthly growth rate?**
- [x] 20%
- [ ] 200%
- [ ] 2%

> Explanation: The growth rate is 20%.

**8. What three parts does a good analysis summary contain?**
- [x] Finding, evidence, recommendation
- [ ] Title, cover, contents
- [ ] Color, font, page number

> Explanation: Finding, evidence, recommendation.

**9. How should a chart title be written?**
- [x] Write out the chart's content, for example "Sales by product, first half of 2025"
- [ ] Just "Chart 1"
- [ ] Don't write one

> Explanation: State what the chart shows, for example sales by product for the first half of the year.

**10. When sharing a report, what should you add so readers can judge how reliable it is?**
- [x] The data source and the data range
- [ ] Your birthday
- [ ] The size of your computer screen

> Explanation: The data source and the data range.

:::
