---
title: 'Pivot Tables: Summarizing Data in One Click'
order: 9
level: 1
minutes: 20
summary: 'What a pivot table is, how to build your first pivot table, drag fields into rows and columns, switch between sum, average and count, group dates, and refresh and create pivot charts.'
---

:::note[📌 Chapter overview]
When your data has hundreds of rows and you want to answer questions like "how much did we sell in a month, and which product is best", a pivot table is the fastest tool. This chapter shows you how to make statistics just by dragging with the mouse.
:::

## 9-1 What is a pivot table

**A pivot table** (Pivot Table) is a tool that can "rearrange, group and summarize" data.

For example, you have a sales record:

| Month | Product | Amount |
| --- | --- | --- |
| January | Apple | 100 |
| January | Banana | 200 |
| January | Apple | 150 |
| February | Banana | 300 |
| February | Apple | 120 |

The pivot table turns it into a "cross table" like this:

| | Apple | Banana | Total |
| --- | --- | --- | --- |
| January | 250 | 200 | 450 |
| February | 120 | 300 | 420 |

Without writing a single formula, you can make it just by dragging fields.

**When a pivot table suits your work**

- You want to group by "some field" (month, region, product)
- You want to know the "total" or "average" of each group
- You want to see two dimensions at once (month × product)
- The data will grow or change, and you want it to update when you refresh

:::tip[💡 Quick tip]
If your hand is getting tired from writing `SUMIF`, first ask "could this be a pivot table?" The answer is usually yes — and much faster.
:::

:::warning[⚠️ Common mistake]
A pivot table needs "clean data": a header row, no merged cells, no blank rows. If the data isn't clean, the results come out low or grouped wrong (Chapter 2).
:::

:::example[📝 Example 1: When should you use a pivot table?]
**Task**: Mei has 500 sales records (date, salesperson, amount). She wants to see "the total amount for each salesperson". Should she use method A: add them up one by one, or method B: a pivot table?

**Steps**:

1. The question is "group by salesperson and calculate a total".
2. This is exactly what a pivot table is best at.
3. No need to add them up by hand.

**Answer**: Use a pivot table: put salesperson in "Rows" and amount in "Values".
:::

:::example[📝 Example 2: Reading the cross table]
**Task**: In the table above, "January × Apple" is 250. Where does that number come from?

**Steps**:

1. Find all the rows where the month is January and the product is Apple.
2. There are two rows: 100 and 150.
3. They add up to 250.

**Answer**: Add up the rows that meet the condition — which is the result of `SUMIF`.
:::

:::quiz[🧠 Quiz 9-1]
**1. What is the main function of a pivot table?**
- [x] Grouping data and calculating a summary for each group
- [ ] Removing the background from pictures
- [ ] Sending email

> Explanation: The main function of a pivot table is to group data and calculate a summary for each group.

**2. Which kind of data is best for a pivot table?**
- [x] A tidy data table with a header row
- [ ] A scanned picture
- [ ] A Word document

> Explanation: A pivot table needs a tidy table with a header row.

**3. If you were about to use `SUMIF` to total by category, what else could you consider using?**
- [x] A pivot table
- [ ] Conditional formatting
- [ ] Freeze Panes

> Explanation: When SUMIF is used to total by category, a pivot table can actually be faster.

:::

## 9-2 Building your first pivot table

**Steps** (Excel):

1. Click any cell inside the data range.
2. "Insert → PivotTable".
3. Choose where to put it (usually "New Worksheet") and click OK.
4. A "field list" appears on the right; drag the fields into the four areas.

| Area | What goes there | Example |
| --- | --- | --- |
| Rows | The field to group by | Month |
| Columns | The category to spread across | Product (optional) |
| Values | The numbers to calculate | Amount |
| Filters | The field to filter by | Region (optional) |

**Google Sheets**: select the data → "Insert → Pivot table" → put "Rows", "Columns" and "Values" on the right.

When you're done, a new table appears on a new worksheet to the right. **Drag a field and it updates immediately** — no need to start over.

:::tip[💡 Quick tip]
If you only want to know "how many entries each month", put "Date" in "Rows", then put "Date" in "Values" and choose "Count".
:::

:::warning[⚠️ Common mistake]
Putting a field in the wrong area is the most common problem for beginners. For example, putting "Amount" in "Rows" makes every amount its own row — not the total you wanted. Amount belongs in "Values".
:::

:::example[📝 Example 1: Arrange the fields]
**Task**: A sales table has three columns: month, product and amount. To see "the total amount for each month", how should the fields be placed?

**Steps**:

1. What to group by is month → put it in "Rows".
2. What to calculate is amount → put it in "Values".
3. Leave product, columns and filters empty.

**Answer**: Month in "Rows", amount in "Values".
:::

:::example[📝 Example 2: Add a second dimension]
**Task**: Continuing from the previous question, you now want to see "each month × each product" total amount at the same time. How do you adjust it?

**Steps**:

1. Drag "Product" to "Columns".
2. Rows are month, columns are product, values are amount.
3. Totals for every row and column appear at the same time.

**Answer**: Put product in "Columns", and it becomes a month × product cross table.
:::

:::quiz[🧠 Quiz 9-2]
**1. Which area should a field you want to group by (for example month) go in?**
- [x] Rows
- [ ] Values
- [ ] Filters

> Explanation: A field you want to group by goes in "Rows".

**2. A number to be calculated, such as "Amount", should go in which area?**
- [x] Values
- [ ] Rows
- [ ] Columns

> Explanation: A number to be calculated goes in "Values".

**3. To see two dimensions at once in a pivot table (month and product), what should you do?**
- [x] Put one in "Rows" and the other in "Columns"
- [ ] Put them all in "Values"
- [ ] Make two tables

> Explanation: Put one in "Rows" and the other in "Columns", and it becomes a cross table.

:::

## 9-3 Changing the calculation, filtering and grouping

**How values are calculated**: click a field in the "Values" area and you can choose:

| Method | Result |
| --- | --- |
| Sum | Adds everything up |
| Average | The average |
| Count | How many entries |
| Max | The largest one |
| Min | The smallest one |

**Filtering and grouping**

- **Filter**: drag "Region" to "Filters" and you can look at just one region.
- **Date grouping** (Excel): right-click on the rows → "Group" → choose "Months", "Quarters" or "Years". For example, roll daily dates up into "each month".
- **Sort by a field**: right-click on the pivot table → "Sort", and you can sort by the size of the values.

:::tip[💡 Quick tip]
"Count" and "Sum" are very different: when you put "Amount" in the Values area, the default is "Sum"; if you only want to count entries, remember to change it to "Count".
:::

:::warning[⚠️ Common mistake]
If the date column is messy cell by cell (for example spaces or text), "Group" will fail. Fix the date format first, then group.
:::

:::example[📝 Example 1: Change to average]
**Task**: The "Amount" in the pivot table is currently a sum. How do you change it to the "average amount" for each salesperson?

**Steps**:

1. Click the amount field in the "Values" area.
2. Choose "Value Field Settings" (Excel: "Value Field Settings"; Google Sheets: Summarize by).
3. Choose "Average".

**Answer**: In the value field settings, change "Sum" to "Average".
:::

:::example[📝 Example 2: Roll dates up into "months"]
**Task**: The data has 365 daily dates, so the rows show far too many rows. You want to group the dates by "month". How do you do it?

**Steps**:

1. Right-click the date column in the pivot table.
2. Choose "Group".
3. Choose "Months".

**Answer**: Right-click the date field → "Group" → "Months".
:::

:::quiz[🧠 Quiz 9-3]
**1. To work out "how many orders each salesperson has", which calculation should you choose in the Values area?**
- [x] Count
- [ ] Sum
- [ ] Max

> Explanation: To count entries, use "Count".

**2. To roll daily dates up into "each month", which feature do you use?**
- [x] Group
- [ ] Filter
- [ ] Conditional formatting

> Explanation: "Group" can group dates by month, quarter or year.

**3. To see only the data for one region, where should you put the "Region" field?**
- [x] Filters
- [ ] Values
- [ ] Columns

> Explanation: Put the field in "Filters" and you can view only one region.

:::

## 9-4 Refreshing, pivot charts and reminders

**Refreshing the data**

- After you change the original data, an Excel pivot table doesn't necessarily update automatically: right-click the pivot table → "Refresh" (or "Data → Refresh All").
- Google Sheets pivot tables usually update automatically.
- If new rows are added to the original data, first check whether the pivot table's data range covers them (turning the data into a "table" first lets it expand automatically).

**Pivot charts**

On the pivot table, "Insert → PivotChart" (Excel), or select the pivot table range and insert a chart directly. When the pivot table changes, the chart changes with it.

**Small reminders for pivot tables**

- The data should start at the header row, with a title in every column.
- Don't merge cells, and don't leave blank rows in the middle.
- Clean the data first (Chapter 6), then make the pivot table.

:::tip[💡 Quick tip]
First turn the original data range into a "table" (Excel: Ctrl+T; Google Sheets: "Format → Convert to table"); after that, when you add data, the pivot table and formulas cover the new data automatically.
:::

:::warning[⚠️ Common mistake]
Typing numbers directly into a pivot table doesn't work and may cause errors. A pivot table is only a "tidied view"; to change the data, go back to the original data and then refresh.
:::

:::example[📝 Example 1: The data was updated]
**Task**: Hua added May records to the original data, but May doesn't show up in the pivot table. What should he do?

**Steps**:

1. Check whether the new rows are inside the original data range.
2. Right-click the pivot table → "Refresh".
3. If the range doesn't cover them, select the range again or turn the data into a table.

**Answer**: Check the range, then click "Refresh".
:::

:::example[📝 Example 2: Turn the pivot table into a chart]
**Task**: Mei has already made a "total amount for each month" pivot table and wants to turn it into a line chart. How does she do it?

**Steps**:

1. Select the pivot table's range.
2. Insert → Chart → Line chart.
3. When the original data changes and she refreshes, the chart updates too.

**Answer**: Select the pivot table range and insert a line chart (or a pivot chart).
:::

:::quiz[🧠 Quiz 9-4]
**1. After the original data changes, how do you update an Excel pivot table?**
- [x] Right-click → Refresh
- [ ] Reopening the file updates it automatically
- [ ] No need to do anything

> Explanation: After the data changes, right-click the pivot table → Refresh.

**2. What happens if you type numbers directly into a pivot table cell?**
- [x] It can't be changed; go back to the original data to change it
- [ ] It syncs automatically
- [ ] It deletes the whole table

> Explanation: A pivot table is a summarized view; make changes in the original data.

**3. To make a pivot table expand automatically with new data, it is best to first turn the original data into...?**
- [x] A table
- [ ] A copy
- [ ] Hidden

> Explanation: First turn the original data range into a "Table", and the pivot table will expand with it.

:::

:::try[🧪 Try it]
Use the columns of the spending sheet from Chapter 7 (date, item, category, amount) to build a pivot table: put "Category" in Rows and "Amount" in Values, and see which category costs the most. Then change the Values calculation to "Average" and compare the difference.
:::

:::challenge[🔥 Challenge]
Make a "each salesperson × each product" pivot table and add a filter (for example region). As you switch the filter, watch how the numbers in the cross table change; finally turn the pivot table into a column chart.
:::

:::key[🔑 Key terms]
**Pivot table**: a tool that groups data and calculates summaries. **Field list**: the panel on the right side of a pivot table where you drag fields. **Rows**: the field used for grouping in a pivot table. **Values**: the field to be calculated in a pivot table. **Filters**: the field that limits what a pivot table shows. **Summarize by**: how values are calculated in the Values area, for example Sum, Average or Count. **Group**: automatically categorizes fields such as dates into months, quarters or years. **Refresh**: the action of updating a pivot table after the data changes.
:::

:::exam[🏆 Chapter 9 exam]
**1. What is a pivot table best at?**
- [x] Grouping and summarizing large amounts of data
- [ ] Making slides
- [ ] Editing pictures

> Explanation: Grouping and summarizing large amounts of data.

**2. The "Month" field is to be used for grouping. Which area should it go in?**
- [x] Rows
- [ ] Values
- [ ] Filters

> Explanation: Put Month in "Rows".

**3. The "Amount" field is to be calculated. Which area should it go in?**
- [x] Values
- [ ] Rows
- [ ] Columns

> Explanation: Put Amount in "Values".

**4. To see a "month × product" cross table, where should the product field go?**
- [x] Columns
- [ ] Values
- [ ] Filters

> Explanation: Put Product in "Columns" to form a cross table.

**5. To work out "how many orders each salesperson has", which calculation should the Values area use?**
- [x] Count
- [ ] Sum
- [ ] Max

> Explanation: Use "Count".

**6. To roll daily dates up into "each month", which feature do you use?**
- [x] Group
- [ ] Filter
- [ ] Data validation

> Explanation: Use "Group".

**7. To see only the data for one region, where should "Region" go?**
- [x] Filters
- [ ] Values
- [ ] Columns

> Explanation: Put Region in "Filters".

**8. After the original data is updated, how do you update an Excel pivot table?**
- [x] Right-click → Refresh
- [ ] Type everything in again
- [ ] Shut down and restart

> Explanation: Right-click → Refresh.

**9. Before making a pivot table, what condition should the data meet?**
- [x] A header row, no merged cells, no blank rows
- [ ] It must be colored
- [ ] It must have a chart

> Explanation: A header row, no merged cells and no blank rows.

**10. What happens if you type numbers directly into a pivot table cell?**
- [x] You can't change them; go back to the original data
- [ ] It syncs automatically
- [ ] It changes color

> Explanation: You can't change them; change the original data first.

:::
