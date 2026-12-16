---
title: 'Sorting, Filtering and Subtotals'
order: 7
level: 1
minutes: 18
summary: 'Learn single-column and multi-column sorting, AutoFilter and filtering by condition, and SUBTOTAL — a total function that follows the filtered results.'
---

:::note[📌 Chapter overview]
When there is a lot of data, you often only want to see a few rows: the ten highest amounts, the records for one month, the people who haven't paid yet. This chapter teaches sorting, filtering, and the SUBTOTAL function that moves along with the filtered results.
:::

## 7-1 Sorting

**Sorting** rearranges whole rows of data according to the values in one column. How: click any cell inside the data range → "Data → Sort" (Excel) / "Data → Sort range" (Google Sheets).

The most important point: **when sorting, select the whole table (including all the columns)**. If you select only one column and sort, that column's numbers move while the other columns stay put, and the data no longer lines up.

**Multi-column sort**: sort by the first condition, and when the condition is the same, sort by the second.

For example, a grade sheet: first by "Class", and when the class is the same, by "Score" from high to low.

| Sorting goal | Primary condition | Secondary condition |
| --- | --- | --- |
| Score ranking | Score, high to low | When tied, by seat number |
| Spending list | Date, old to new | On the same day, by amount |

**Custom sort** is also possible: for example, in the order "North, Central, South" instead of alphabetical order.

When sorting, tick "**My data has headers**" so the header row doesn't get sorted into the middle of the data.

:::tip[💡 Quick tip]
Before sorting, add a "No." column next to the data (1, 2, 3...); if the sort gets messy you can sort back to the original order by the number — a very practical safety net.
:::

:::warning[⚠️ Common mistake]
Sorting after selecting only one column makes "Name" and "Score" out of step. If you see the data no longer lines up, press `Ctrl+Z` to undo, then select the whole table again.
:::

:::example[📝 Example 1: Find the highest score]
**Task**: Column A is the name and column B is the score. You want the highest score at the very top. How do you do it?

**Steps**:

1. Click any cell inside the data range.
2. "Data → Sort".
3. Choose "Score" as the primary condition, and "Largest to smallest" as the order.
4. Make sure "My data has headers" is ticked.

**Answer**: Select the whole table and sort by score from largest to smallest.
:::

:::example[📝 Example 2: The data got jumbled after sorting]
**Task**: Mei selected only the "Name" column and sorted, and the scores didn't move with it. Why?

**Steps**:

1. Sorting only moves the cells that are "selected".
2. With only one column selected, the other columns stay where they are.
3. You should select the whole table (or click a cell inside the data range, then Data → Sort).

**Answer**: When sorting, all the columns must be included; you can't select only one column.
:::

:::quiz[🧠 Quiz 7-1]
**1. Why should you select the whole table when sorting?**
- [x] To avoid the columns no longer lining up with each other
- [ ] Sorting is faster that way
- [ ] The spreadsheet requires it

> Explanation: Sorting moves whole rows; selecting only one column makes the data no longer line up.

**2. What does "multi-column sort" mean?**
- [x] Sort by the primary condition first, then by the secondary condition when they are the same
- [ ] Sort several sheets at once
- [ ] Swap the order of the columns

> Explanation: Sort by the primary condition first, then by the secondary condition when the primary values are the same.

**3. What is the benefit of ticking "header row" before sorting?**
- [x] The header won't get sorted into the middle of the data
- [ ] It makes the text bigger
- [ ] It adds things up automatically

> Explanation: Ticking the header row keeps the header from being sorted into the middle of the data.

:::

## 7-2 Filtering

**Filtering** doesn't delete data; it "temporarily shows only the rows that meet a condition".

How: click a cell inside the data range → "Data → Filter" (Google Sheets: "Create a filter"). Small arrows appear in the header row; click an arrow to choose a condition.

| What you want to do | Filter condition |
| --- | --- |
| Show only "Stationery" | Item column → tick only "Stationery" |
| Show only amounts greater than 500 | Amount column → Number Filters → Greater Than 500 |
| Show only December data | Date column → Date Filters → This Month |
| The top 10 largest amounts | Amount column → Top 10 |

**Clear the filter**: click "Data → Clear Filter" again (or click the arrow and choose "Select All").

Filtered row numbers turn blue (Excel); if the row numbers skip, a filter is currently on.

:::tip[💡 Quick tip]
When you copy a whole column after filtering, by default only the "visible" cells are copied (Excel). So you can filter first, then copy to a new worksheet for further tidying.
:::

:::warning[⚠️ Common mistake]
If the data has blank rows or a title row in the middle, the filter range stops automatically and misses the data after it. First make sure the filter range covers all the data.
:::

:::example[📝 Example 1: Show only one item]
**Task**: In a spending sheet, you want to see only the "Food" records. How do you do it?

**Steps**:

1. Click a cell inside the data range.
2. "Data → Filter".
3. Click the arrow in the "Item" column.
4. Tick only "Food" and click OK.

**Answer**: Turn on the filter and tick only "Food" in the Item column.
:::

:::example[📝 Example 2: Show only the ten highest amounts]
**Task**: You want to find the ten highest spending entries. How do you do it with a filter?

**Steps**:

1. Turn on the filter.
2. Click the arrow in the Amount column.
3. Choose "Top 10" (or "Number Filters → Top 10").

**Answer**: Choose "Top 10" in the Amount column's filter menu.
:::

:::quiz[🧠 Quiz 7-2]
**1. Does filtering delete the data?**
- [x] No — it only hides the rows that don't match for now
- [ ] Yes — the hidden ones are gone
- [ ] It deletes half of it

> Explanation: Filtering only hides the rows that don't match for now; it does not delete data.

**2. To show data where the amount is greater than 500, which filter do you use?**
- [x] Number Filters → Greater Than
- [ ] Text Filters
- [ ] Filter by Color

> Explanation: Number Filters let you set "Greater Than 500".

**3. To get all the data showing again, what should you do?**
- [x] Clear the filter
- [ ] Delete the worksheet
- [ ] Reopen the file

> Explanation: Clear Filter cancels all filter conditions.

:::

## 7-3 SUBTOTAL: a total that follows the filter

When you add up with `SUM`, **rows hidden by a filter are included too**. If you only want to add up what is "currently visible", you need `SUBTOTAL`:

```
=SUBTOTAL(9, C2:C100)
```

The `9` in front means "total the SUM way"; other codes:

| Code | Function |
| --- | --- |
| `9` | SUM (total) |
| `1` | AVERAGE (average) |
| `2` | COUNT (count numbers) |
| `3` | COUNTA (count non-blank cells) |
| `4` | MAX |
| `5` | MIN |

So `=SUBTOTAL(9, C2:C100)` adds up only the column C values that are "visible after filtering". When you change the filter condition, the result changes immediately.

:::tip[💡 Quick tip]
When you click "AutoSum" in the subtotal cell, Excel tends to pick SUBTOTAL automatically; if you want to include hidden rows too, just change it to `SUM`.
:::

:::warning[⚠️ Common mistake]
If the SUBTOTAL range is written "inside" the filtered column, it may be counted twice. Putting the total below the data range or in another column is safest.
:::

:::example[📝 Example 1: The total after filtering]
**Task**: Column C is the amount. You want the total amount for "Food" to be calculated automatically when you "show only Food". Which function should you use?

**Steps**:

1. Use `SUBTOTAL`, which counts only the visible rows.
2. Use 9 as the first argument (meaning SUM).
3. Write `=SUBTOTAL(9, C2:C100)`.

**Answer**: `=SUBTOTAL(9, C2:C100)`.
:::

:::example[📝 Example 2: Why didn't the total change?]
**Task**: Hua put `=SUM(C2:C100)` at the bottom, and after filtering he found the total didn't change. Why?

**Steps**:

1. `SUM` adds all the rows, whether they are hidden by a filter or not.
2. To change with the filter you need `SUBTOTAL`.
3. Change it to `=SUBTOTAL(9, C2:C100)`.

**Answer**: `SUM` ignores the filter; switch to `SUBTOTAL`.
:::

:::quiz[🧠 Quiz 7-3]
**1. What does the first argument 9 in `=SUBTOTAL(9, C2:C100)` mean?**
- [x] Add up using SUM
- [ ] Column 9
- [ ] Find 9 entries

> Explanation: The first argument of SUBTOTAL, 9, means to add up using SUM.

**2. Which function counts only the rows visible after filtering?**
- [x] `SUBTOTAL`
- [ ] `SUM`
- [ ] `MAX`

> Explanation: SUBTOTAL ignores rows hidden by a filter.

**3. You make a total with `SUM` and then apply a filter. What happens?**
- [x] The total doesn't change and still includes the hidden rows
- [ ] It counts only the visible rows
- [ ] It becomes 0

> Explanation: SUM ignores the filter and includes the hidden rows too.

:::

## 7-4 Tips for making filters easier to use

- **Filter for blanks**: choose "Blanks" or "(Blanks)" in the column arrow to quickly find cells that were left empty.
- **Highlight with conditional formatting**: filter first, then use conditional formatting to color the rows that match.
- **Copy the filtered results**: after filtering, select the visible range and copy it to a new worksheet, then "Clear Filter" to go back to normal.
- **Use sorting and filtering together**: filter first, then sort — you're looking at the same set of data.
- **Freeze the first row**: after filtering, scrolling down without the header is a pain (you learned this in Chapter 2).

**A quick introduction: pivot tables**. If what you want is "group the data and total each group", a pivot table is much faster than filtering by hand (Chapter 9 teaches this).

:::tip[💡 Quick tip]
Before doing any filtering, click "Clear Filter" to get back to the complete data, so you don't stack a new condition on top of an old one.
:::

:::warning[⚠️ Common mistake]
Editing visible cells directly while a filter is on may affect other visible rows (for example when drag-filling). Check the filter state before editing.
:::

:::example[📝 Example 1: Find who didn't fill in a phone number]
**Task**: In a sign-up sheet, several cells in the "Phone" column are empty. How do you quickly find who they are?

**Steps**:

1. Turn on the filter.
2. Choose "(Blanks)" in the arrow on the "Phone" column.
3. The rows that remain are the people who didn't fill in a phone number.

**Answer**: Filter the Phone column to "Blanks".
:::

:::example[📝 Example 2: Copy the filtered results out]
**Task**: You want to copy the "Food" records to another worksheet, but you don't want to copy the whole sheet. How do you do it?

**Steps**:

1. Filter to "Food".
2. Select the visible range and press `Ctrl+C`.
3. Go to the new worksheet and paste (`Ctrl+V`).
4. Go back to the original sheet and clear the filter.

**Answer**: After filtering, copy only the visible range and paste it into a new worksheet.
:::

:::quiz[🧠 Quiz 7-4]
**1. To quickly find the rows in the "Phone" column that are not filled in, what should the filter be set to?**
- [x] (Blanks)
- [ ] Greater than 0
- [ ] Top 10

> Explanation: Choosing "(Blanks)" in the filter finds the rows that were not filled in.

**2. After filtering, what should you do before pasting the data into a new worksheet?**
- [x] Copy the visible range first
- [ ] Delete the original sheet first
- [ ] Save and close first

> Explanation: Copy the visible range first, then paste it into the new worksheet.

**3. For "group the data and total each group", which feature is more convenient than filtering by hand?**
- [x] Pivot table
- [ ] Conditional formatting
- [ ] Data validation

> Explanation: A pivot table is much more convenient than filtering by hand.

:::

:::try[🧪 Try it]
Take a list with at least 15 entries: first sort by amount from largest to smallest, then filter to the top ten amounts, and finally use `=SUBTOTAL(9, ...)` to work out the total amount of the top ten.
:::

:::challenge[🔥 Challenge]
Design a "class fund income and spending sheet" with the columns date, item, category and amount. Add filter buttons and freeze the first row, and below the table use `SUBTOTAL` to make a "total of the currently visible rows". Try switching between categories and watch how the total changes.
:::

:::key[🔑 Key terms]
**Sorting**: rearranging whole rows of data by the values in one column. **Multi-column sort**: sort by the primary condition first, then by the secondary condition when they are the same. **Filtering**: temporarily showing only the rows that meet a condition. **Clear Filter**: cancels all filter conditions. **Top 10**: filters for the largest (or smallest) few values. **SUBTOTAL**: a function that counts only the rows currently visible. **Filter arrow**: the small button in the header row used to set a filter.
:::

:::exam[🏆 Chapter 7 exam]
**1. What happens if you select only one column when sorting?**
- [x] The other columns don't move with it, so the data no longer lines up
- [ ] The file gets corrupted
- [ ] It backs up automatically

> Explanation: The other columns don't move with it, so the data no longer lines up.

**2. To sort by "Score" from largest to smallest, what should you choose?**
- [x] Primary condition Score, order "Largest to smallest"
- [ ] Primary condition Name
- [ ] No sorting needed

> Explanation: Choose Score as the primary condition and "Largest to smallest" as the order.

**3. How does a multi-column sort work?**
- [x] By the primary condition first, then by the secondary condition when they are the same
- [ ] Only one column can be sorted at a time
- [ ] It swaps the columns with each other

> Explanation: By the primary condition first, then by the secondary condition when they are the same.

**4. What does filtering do?**
- [x] Temporarily shows only the rows that meet a condition
- [ ] Permanently deletes the data
- [ ] Hides the columns

> Explanation: Filtering only temporarily shows the rows that meet a condition.

**5. To find data where the amount is greater than 500, which filter should you use?**
- [x] Number Filters → Greater Than
- [ ] Text Filters
- [ ] Data validation

> Explanation: Use Number Filters → Greater Than 500.

**6. What does 9 mean in `=SUBTOTAL(9, C2:C100)`?**
- [x] Add up using SUM
- [ ] Column 9
- [ ] The top 9 entries

> Explanation: 9 means to add up using SUM.

**7. Which function changes with the filtered results?**
- [x] `SUBTOTAL`
- [ ] `SUM`
- [ ] `COUNT`

> Explanation: SUBTOTAL changes with the filtered results.

**8. To find the rows where the "Phone" column is not filled in, what should the filter condition be?**
- [x] (Blanks)
- [ ] Greater than 0
- [ ] Does not contain "0"

> Explanation: Choose "(Blanks)" as the filter condition.

**9. How do you cancel all filter conditions?**
- [x] Data → Clear Filter
- [ ] Delete the header row
- [ ] Reopen the file

> Explanation: Data → Clear Filter.

**10. What is a "pivot table" best used for?**
- [x] Grouping data and calculating the total for each group
- [ ] Coloring cells
- [ ] Setting a password

> Explanation: A pivot table is best for grouping data and calculating the total for each group.

:::
