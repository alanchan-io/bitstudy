---
title: 'Entering and Formatting: Putting Data in the Right Place'
order: 2
level: 1
minutes: 20
summary: 'Three rules for a good table, the difference between numbers and text, entering dates, column widths and number formats, plus freezing the first row and conditional formatting.'
---

:::note[📌 Chapter overview]
With the same data, someone who lays it out neatly calculates faster and makes fewer mistakes. This chapter is about putting data "in the right place", then using formatting so the table can be understood at a glance.
:::

## 2-1 Three rules for a good table

A spreadsheet looks very free — you can type in any cell you like. But if you are going to analyze the data, it has to follow the rules. Just remember three rules:

| Rule | What it means | The right way |
| --- | --- | --- |
| Put the titles in the first row | Write what each column is at the top of the column | Row 1: Date, Item, Amount |
| One row represents one record | One record takes one row | Row 2 is the 12/1 breakfast |
| One kind of data per column | Similar data goes in the same column | All amounts are in column C |

**A good layout**

| Date | Item | Amount |
| --- | --- | --- |
| 12/1 | Breakfast | 45 |
| 12/1 | Lunch | 80 |
| 12/2 | Breakfast | 50 |

**A bad layout**

| Date | Item | Amount |
| --- | --- | --- |
| 12/1 | Breakfast Lunch | 45 80 |
| 12/2 Breakfast | | 50 |

The bad layout has two problems: one cell is stuffed with two kinds of data, and there is an empty row in between. Sorting, filtering or making a pivot table later will all go wrong.

Also, **do not merge cells**. Merged cells may look pretty, but they stop sorting, filtering and pivot tables from working properly; if you want a heading to stand out, just use bold or a background color.

:::tip[💡 Quick tip]
Think of the whole sheet as a "database": each column has only one kind of data type, and each row is a record in exactly the same format. Thinking this way makes it hard to put things in the wrong place.
:::

:::warning[⚠️ Common mistake]
Don't insert blank rows in the middle of the data "to make it look nice", and don't merge cells. These two things are the most common traps when analyzing data.
:::

:::example[📝 Example 1: Find the bad table]
**Task**: Mei wrote three expenses as "12/1 Breakfast 45 Lunch 80" in one row. Which rule did she break?

**Steps**:

1. One row should represent one record.
2. But this row records two (breakfast and lunch).
3. That breaks "one row, one record".

**Answer**: She broke the rule "one row represents one record".
:::

:::example[📝 Example 2: Turn the data into a good table]
**Task**: Hua's original table had "Name: Wang Xiaoming, Score: 88" written in one cell. Rewrite it as one row of a good table.

**Steps**:

1. First decide the column titles: Name, Score.
2. Put the name in one column and the score in another.
3. Row 1: "Name | Score"; row 2: "Wang Xiaoming | 88".

**Answer**: Row 1: Name, Score; row 2: Wang Xiaoming, 88.
:::

:::quiz[🧠 Quiz 2-1]
**1. What should go in the first row of a good table?**
- [x] The title of each column
- [ ] The total
- [ ] Nothing

> Explanation: The first row holds the title of each column, and each row below it represents one record.

**2. In a spreadsheet, what does one row usually represent?**
- [x] One record
- [ ] One worksheet
- [ ] One file

> Explanation: One row represents one record — the most basic rule of a data table.

**3. Why is merging cells not recommended?**
- [x] It makes sorting, filtering and pivot tables go wrong
- [ ] It makes the file smaller
- [ ] It makes the text smaller

> Explanation: Merged cells make sorting, filtering and pivot tables go wrong.

:::

## 2-2 Numbers, text and dates

A spreadsheet decides for itself whether what you typed is a "number", "text" or a "date". The first clue it looks at is **whether it lines up on the left or on the right**:

| Type | Example | Alignment |
| --- | --- | --- |
| Number | 45, 3.14, −20 | **Right**-aligned by default |
| Text | Breakfast, Taipei | **Left**-aligned by default |
| Date | 2026/12/16, 12/16 | Right-aligned (it is really a number) |

Why does it matter? Because **only numbers can be calculated**. If "45" is treated as text, it gets skipped when you add up.

Common situations:

- A space got typed in front of a number → it becomes text.
- Numbers copied from elsewhere carry thousands commas (for example "1,200") → clear the formatting first or type them again.
- "Numbers you don't want to calculate", such as phone numbers and ID numbers → deliberately set the format to Text.
- You type "001" but it becomes "1" → set the column to Text format, or put a single quote in front: `'001`.

**Dates** are numbers too, just displayed like "2026/12/16"; that is why dates can be subtracted to work out how many days apart they are.

:::tip[💡 Quick tip]
After typing a column of numbers, select the column and look at the "Sum" or "Average" in the bottom-right corner (status bar). If nothing appears, those cells are most likely being treated as text.
:::

:::warning[⚠️ Common mistake]
When some cells in a column are numbers and some are text, they look the same, but the total comes out wrong. Make the whole column consistent (use "Text to Columns" or convert the text to numbers — Chapter 6 shows how).
:::

:::example[📝 Example 1: Why don't they line up?]
**Task**: Ming entered a column of amounts, and one of the "45"s is left-aligned while the rest are right-aligned. What does that mean?

**Steps**:

1. Text is left-aligned by default; numbers are right-aligned by default.
2. Left-aligned means that cell is being treated as text.
3. There is very likely an extra space in front.

**Answer**: That "45" is stored as text; remove the extra space or type it again.
:::

:::example[📝 Example 2: The leading 0 of a phone number disappears]
**Task**: Fang typed "0912-345-678", but the leading 0 disappeared. Why? What should she do?

**Steps**:

1. The spreadsheet treats it as a number, and leading zeros in numbers are dropped.
2. A phone number doesn't need to be calculated; it should be text.
3. Set the column format to "Text", or type `'0912-345-678`.

**Answer**: Set the cell to the "Text" format, then type it again.
:::

:::quiz[🧠 Quiz 2-2]
**1. Which side are numbers aligned to by default in a spreadsheet?**
- [x] Right
- [ ] Left
- [ ] Center

> Explanation: Numbers are right-aligned and text is left-aligned by default; this is the first clue to a cell's data type.

**2. You type "001" and it becomes "1". How do you solve it?**
- [x] Set the column to Text format
- [ ] Restart the computer
- [ ] Make the font bigger

> Explanation: A leading 0 is dropped when the value is treated as a number; setting the column to Text format keeps it.

**3. What is a date, really, in a spreadsheet?**
- [x] A number
- [ ] A picture
- [ ] Text

> Explanation: A date is really a number in a spreadsheet, which is why you can subtract dates to get the number of days.

:::

## 2-3 Formatting: column width, fonts, borders and number formats

After the data is in the right place, make it easy to read. Common formatting:

| What to change | Where | Notes |
| --- | --- | --- |
| Column width | Drag the border of the column letter at the top | If too narrow, the content gets cut off |
| Wrap text | "Home → Wrap Text" | Long text wraps inside the cell |
| Bold, font size | "Home → Font" | The header row can be bold |
| Background color | "Home → Fill Color" | Coloring the header row is the most common |
| Borders | "Home → Borders" | Add an outline to the table |
| Number format | "Home → Number Format" | Thousands separator, decimal places, percentage, currency |
| Format Painter | "Home → Format Painter" | Copy one cell's look to other cells |

**Number formats matter**: a cell actually stores the full number; the format is only "how it is displayed".

| Format | Displayed result | Actual content |
| --- | --- | --- |
| Number (two decimal places) | 3.14 | 3.1415926 |
| Thousands separator | 1,234,567 | 1234567 |
| Percentage | 50% | 0.5 |
| Currency | $45.00 | 45 |

So if you set "0.5" to the percentage format it shows "50%"; but if you type "50%" directly, the cell stores 0.5.

:::tip[💡 Quick tip]
The easiest way to adjust column width: **double-click** the border of the column letter, and the width automatically fits the content (both Excel and Google Sheets support this).
:::

:::warning[⚠️ Common mistake]
Using font and color as "data" (for example using red text to mean "needs paying"). Colors don't help filtering or adding up; record important statuses in a separate column.
:::

:::example[📝 Example 1: How do you add thousands separators?]
**Task**: An amount of 1234567 is hard to read. How do you make it display as 1,234,567?

**Steps**:

1. Select the number cells in that column.
2. Open "Number Format".
3. Choose "Number" and tick "Use thousands separator".

**Answer**: Set the column to a number format with a thousands separator.
:::

:::example[📝 Example 2: The column is too narrow to see the content]
**Task**: Ying's "Item" column is too narrow and the text is cut off. How can she adjust it quickly?

**Steps**:

1. Move the mouse to the border of the column letter at the top; the cursor becomes a left-right arrow.
2. Double-click, and the column width adjusts automatically.
3. Or drag the border to the size you want.

**Answer**: Double-click the border of the column letter to adjust the width automatically.
:::

:::quiz[🧠 Quiz 2-3]
**1. A cell shows "50%". What is its actual content?**
- [x] 0.5
- [ ] 50
- [ ] 500

> Explanation: Percentage format only changes how a number is displayed; the cell actually stores 0.5.

**2. What is the fastest way to make a column just wide enough for its content?**
- [x] Double-click the border of the column letter
- [ ] Make the font smaller
- [ ] Delete the column

> Explanation: Double-click the border of the column letter and the column width adjusts automatically to fit the content.

**3. What is "Format Painter" used for?**
- [x] Copying one cell's appearance to other cells
- [ ] Clearing all the data
- [ ] Adding up the numbers

> Explanation: Format Painter copies a cell's appearance (font, color, borders) to other cells.

:::

## 2-4 Freezing the first row, gridlines and conditional formatting

When there is a lot of data, the titles disappear as you scroll down. That's when you can use:

- **Freeze Panes**: keep the header row fixed at the top so it is still visible as you scroll down. How: select the cell in the row below the one you want to freeze, then "View → Freeze Panes → Freeze Panes Up to Current Row".
- **Hide gridlines**: hide the default gray gridlines and add your own borders — the screen looks much cleaner.
- **Conditional formatting**: set a rule so that cells meeting a condition change color automatically. For example, "turn red if the amount is greater than 500".

Conditional formatting is often used to "spot problems at a glance":

| Problem to spot at a glance | Rule setting |
| --- | --- |
| Expenses that are especially high | Greater than 500 → red fill |
| Duplicate data | Duplicate values → color |
| Left blank | Blanks → color |
| Below average | Below average → yellow fill |

:::tip[💡 Quick tip]
Conditional formatting doesn't change the data itself; it just lets you see faster. Click "Conditional Formatting → Clear Rules" to undo it.
:::

:::warning[⚠️ Common mistake]
If you freeze the wrong row, the whole screen gets stuck. Choose "Unfreeze Panes" and start again — it won't damage your data.
:::

:::example[📝 Example 1: Keep the titles fixed in place]
**Task**: There are 200 rows of data, and row 1 is the header. When you scroll down to row 100, the header is no longer visible. What should you do?

**Steps**:

1. Select a cell in row 2 (to freeze row 1, select the row below it).
2. Go to "View → Freeze Panes".
3. Choose to freeze the rows up to the current row.

**Answer**: Select row 2 and use "Freeze Panes" to fix row 1.
:::

:::example[📝 Example 2: Highlight expenses greater than 500]
**Task**: Mei wants to mark the cells in the "Amount" column that are over 500 in red. How should she do it?

**Steps**:

1. Select the whole Amount column.
2. "Home → Conditional Formatting → Highlight Cells Rules → Greater Than".
3. Type 500 and choose red.

**Answer**: Use conditional formatting with a "Greater Than 500" rule.
:::

:::quiz[🧠 Quiz 2-4]
**1. Which feature keeps the header row visible while you scroll?**
- [x] Freeze Panes
- [ ] Wrap Text
- [ ] Format Painter

> Explanation: Freeze Panes keeps the header row fixed in place so it stays visible while you scroll.

**2. What does conditional formatting do?**
- [x] Makes cells that meet a condition change color automatically
- [ ] Adds up the amounts automatically
- [ ] Deletes duplicate data

> Explanation: Conditional formatting changes color automatically based on a condition, without changing the data itself.

**3. After hiding gridlines, which setting do you use to add borders to the table?**
- [x] Borders
- [ ] Font color
- [ ] Column width

> Explanation: Borders let you draw the edges your table needs.

:::

:::try[🧪 Try it]
In a new spreadsheet, enter 5 expenses and make three columns: "Date", "Item" and "Amount". Make the header row bold with a background color, add borders, set the Amount column to a number format with thousands separators, and finally freeze the first row.
:::

:::challenge[🔥 Challenge]
Find a list where you have 10 or more entries (for example a shopping record). First check whether it breaks any of the "three rules for a good table", then reorganize it into the standard format. Next, use conditional formatting to mark the cells where "the amount is greater than the average" in yellow.
:::

:::key[🔑 Key terms]
**Header row**: the first row of a table, with the name of each column. **Text**: data that cannot be calculated, left-aligned by default. **Number**: data that can be calculated, right-aligned by default. **Date**: data that is really a number, so dates can be subtracted to work out the number of days. **Number format**: decides how a number is displayed (thousands separator, percentage, decimal places). **Format Painter**: a tool that copies a cell's appearance. **Freeze Panes**: fixes certain rows or columns in place so they stay visible when scrolling. **Conditional formatting**: automatically colors cells that meet a rule.
:::

:::exam[🏆 Chapter 2 exam]
**1. What should be written in the first row of a good table?**
- [x] The title of each column
- [ ] The total
- [ ] Nothing

> Explanation: The first row holds the title of each column.

**2. Why is merging cells not recommended?**
- [x] It makes sorting, filtering and pivot tables go wrong
- [ ] It makes the file bigger
- [ ] It makes the numbers smaller

> Explanation: Merged cells make sorting, filtering and pivot tables fail.

**3. Which side are numbers aligned to by default?**
- [x] Right
- [ ] Left
- [ ] Center

> Explanation: Numbers are right-aligned by default.

**4. The leading 0 of a phone number you typed disappeared. What should you do?**
- [x] Set the column to Text format
- [ ] Switch to bold text
- [ ] Recalculate again

> Explanation: Set the column to Text format and a leading 0 is not dropped.

**5. A cell shows "50%". What number is actually stored?**
- [x] 0.5
- [ ] 50
- [ ] 500

> Explanation: Under percentage format, the value actually stored is 0.5.

**6. What is the fastest way to make a column just wide enough for its content?**
- [x] Double-click the border of the column letter
- [ ] Make the font smaller
- [ ] Hide the gridlines

> Explanation: Double-click the border of the column letter to adjust the column width automatically.

**7. Which feature keeps the header row visible when you scroll down?**
- [x] Freeze Panes
- [ ] Conditional formatting
- [ ] Wrap Text

> Explanation: Freeze Panes keeps the header row fixed.

**8. What is the main purpose of conditional formatting?**
- [x] Making cells that meet a condition change color automatically
- [ ] Calculating the average automatically
- [ ] Deleting duplicate data automatically

> Explanation: Conditional formatting makes cells change color automatically according to a rule.

**9. What does "Format Painter" do?**
- [x] Copies a cell's appearance to other cells
- [ ] Formats numbers
- [ ] Saves the file

> Explanation: Format Painter is used to copy a cell's appearance.

**10. Which of these is a rule of a "good table"?**
- [x] One row represents one record
- [ ] Cells may be merged for the sake of looks
- [ ] One kind of data may be spread across several columns

> Explanation: One row represents one record — the basic rule of a good table.

:::
