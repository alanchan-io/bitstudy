---
title: 'Everyday Functions: Conditions, Text and Dates'
order: 4
level: 1
minutes: 22
summary: 'Learn IF for conditional tests, COUNTIF and SUMIF for conditional counting and summing, text functions such as LEFT, LEN and TRIM, and useful date calculations such as TODAY and subtracting dates.'
---

:::note[📌 Chapter overview]
Last chapter we learned about totals and averages. This chapter goes one step further: getting the spreadsheet to "decide for itself" — pass or fail, totaling the amount for one kind of product, handling text and dates. These functions are the most common basic tools in data analysis.
:::

## 4-1 Conditional tests with IF

`IF` first tests a condition, then decides what to show:

```
=IF(condition, value if true, value if false)
```

**Comparison symbols**

| Symbol | Meaning | Example |
| --- | --- | --- |
| `>` | Greater than | `B2>60` |
| `>=` | Greater than or equal to | `B2>=60` |
| `<` | Less than | `B2<60` |
| `<=` | Less than or equal to | `B2<=60` |
| `=` | Equal to | `B2=60` |
| `<>` | Not equal to | `B2<>60` |

For example, B2 is a student's score, and C2 should show "Pass" or "Fail":

```
=IF(B2>=60, "Pass", "Fail")
```

Text must be wrapped in **double quotation marks**.

**Nested IF**: putting another IF inside the condition lets you have three or more possible results.

```
=IF(B2>=90, "Excellent", IF(B2>=60, "Pass", "Fail"))
```

:::tip[💡 Quick tip]
When you write the condition `B2>=60`, the equals sign comes second (not `=>`). Write it the other way round and you'll get an error message.
:::

:::warning[⚠️ Common mistake]
Text inside IF must be wrapped in double quotes (`"Pass"`). If you forget them, you get `#NAME?`, because the spreadsheet thinks it is a function name.
:::

:::example[📝 Example 1: Decide pass or fail]
**Task**: B2 is a score, and C2 should show "Pass" or "Fail". How do you write the formula in C2?

**Steps**:

1. Condition: the score is greater than or equal to 60.
2. When true show "Pass", when false show "Fail".
3. Write `=IF(B2>=60, "Pass", "Fail")`.

**Answer**: `=IF(B2>=60, "Pass", "Fail")`.
:::

:::example[📝 Example 2: 10% off over 1000]
**Task**: A2 is the amount spent. Spend 1000 or more and you get 10% off; spend less and you pay full price. How do you write the formula?

**Steps**:

1. Condition: `A2>=1000`.
2. When true: `A2*0.9`.
3. When false: `A2`.
4. Put it together: `=IF(A2>=1000, A2*0.9, A2)`.

**Answer**: `=IF(A2>=1000, A2*0.9, A2)`.
:::

:::quiz[🧠 Quiz 4-1]
**1. What does `=IF(B2>=60, "Pass", "Fail")` mean?**
- [x] Show "Pass" when B2 is 60 or more, otherwise "Fail"
- [ ] Add 60 to B2
- [ ] Find out whether B2 equals 60

> Explanation: `IF` tests the condition first: if it is true it shows "Pass", otherwise it shows "Fail".

**2. Inside IF, how should the word "Pass" be written?**
- [x] Wrapped in double quotation marks
- [ ] Written directly, with no symbols
- [ ] Wrapped in parentheses

> Explanation: Text inside IF must be wrapped in double quotation marks to be treated as text.

**3. Which symbol means "not equal to"?**
- [x] `<>`
- [ ] `!=`
- [ ] `><`

> Explanation: The "not equal to" symbol in a spreadsheet is `<>`.

:::

## 4-2 Conditional statistics: COUNTIF, SUMIF, AVERAGEIF

When you only want to count or sum data that "meets a condition", use these three functions:

| Function | Purpose | Example |
| --- | --- | --- |
| `COUNTIF` | Count how many match | `=COUNTIF(B2:B20, ">=60")` |
| `SUMIF` | Add up the ones that match | `=SUMIF(A2:A20, "Apple", C2:C20)` |
| `AVERAGEIF` | Average the ones that match | `=AVERAGEIF(A2:A20, "Apple", C2:C20)` |

The arguments of `SUMIF` and `AVERAGEIF` are, in order: **the range to check, the condition, the range to calculate**.

For example: column A is the product name, column C is the amount.

`=SUMIF(A2:A20, "Apple", C2:C20)` means "find every 'Apple' in A2 to A20, and add up the matching amounts in column C".

A condition can also use comparison symbols, but **you must add double quotes**: `">=60"`, `"<100"`.

:::tip[💡 Quick tip]
When the condition is "the whole cell equals", you can just write `"Apple"`; for a comparison, remember to put the whole expression inside the quotes, for example `">=60"` with no spaces.
:::

:::warning[⚠️ Common mistake]
Writing `>=60` without quotes makes the spreadsheet report an error. As soon as a condition contains a comparison symbol, it must be wrapped in double quotes.
:::

:::example[📝 Example 1: Count how many passed]
**Task**: B2 to B30 are the whole class's scores. To count how many students passed (60 or above), how do you write the formula?

**Steps**:

1. Use `COUNTIF`: it counts only the ones that meet the condition.
2. Range: `B2:B30`.
3. Condition: `">=60"`.

**Answer**: `=COUNTIF(B2:B30, ">=60")`.
:::

:::example[📝 Example 2: Work out the total amount for one kind of product]
**Task**: Column A is the product name and column C is the amount. To work out the total amount for all the "Apple" entries, how do you write the formula?

**Steps**:

1. Use `SUMIF`.
2. Condition range: `A2:A20`; condition: `"Apple"`; range to calculate: `C2:C20`.
3. Write `=SUMIF(A2:A20, "Apple", C2:C20)`.

**Answer**: `=SUMIF(A2:A20, "Apple", C2:C20)`.
:::

:::quiz[🧠 Quiz 4-2]
**1. Which function should you use to count how many students scored 60 or above?**
- [x] `COUNTIF`
- [ ] `AVERAGE`
- [ ] `MAX`

> Explanation: `COUNTIF` counts how many items meet a condition.

**2. What does `=SUMIF(A2:A20, "Apple", C2:C20)` do?**
- [x] Adds up the column C amounts for the rows where column A is "Apple"
- [ ] Adds all of column A and column C together
- [ ] Counts how many "Apple" entries there are

> Explanation: `SUMIF` takes, in order, the condition range, the condition and the range to add up; it totals the amounts for "Apple".

**3. When the condition is written `">=60"`, why are double quotes needed?**
- [x] Because the condition contains a comparison symbol and has to be treated as a text condition
- [ ] There is no special reason
- [ ] Because 60 is a number

> Explanation: When a condition contains a comparison symbol, it has to be wrapped in double quotes as a text condition, or it will produce an error.

:::

## 4-3 Text functions: joining, extracting and cleaning

A spreadsheet doesn't only work with numbers; it can handle text too.

| Function | Purpose | Example | Result |
| --- | --- | --- | --- |
| `&` | Joins text together | `=A2&" "&B2` | First name and last name joined |
| `LEFT` | Take the characters on the left | `=LEFT(A2, 3)` | The first 3 characters |
| `RIGHT` | Take the characters on the right | `=RIGHT(A2, 2)` | The last 2 characters |
| `MID` | Take from the middle | `=MID(A2, 2, 3)` | 3 characters starting from the 2nd |
| `LEN` | Count the characters | `=LEN(A2)` | How many characters there are |
| `TRIM` | Remove extra spaces | `=TRIM(A2)` | Clears spaces at the start and end |
| `UPPER` | Convert to uppercase | `=UPPER(A2)` | Turns letters into capitals |

**A note on counting characters**: the "position" in `LEFT` and `MID` starts at 1; the 1st character is the one furthest left.

`TRIM` is especially useful: text copied from elsewhere often has invisible spaces at the front and back, and `=TRIM(A2)` cleans them off. When you later look things up in a table (Chapter 5), clearing the spaces first is very important.

:::tip[💡 Quick tip]
When joining with `&`, to put a space in the middle write `" "` (one space between the quotes). For example `=A2&" "&B2` puts one space between the contents of the two cells.
:::

:::warning[⚠️ Common mistake]
`LEN` counts "characters"; one Chinese character counts as 1, but spaces are counted too. If the count is bigger than you expected, first check whether there are extra spaces.
:::

:::example[📝 Example 1: Join the first name and the last name]
**Task**: A2 is "Wang" and B2 is "Xiaoming". You want to make "Wang Xiaoming". How do you write the formula?

**Steps**:

1. Join them with `&`.
2. No space between them: `=A2&B2` gives "WangXiaoming".
3. If you want "Wang Xiaoming": `=A2&" "&B2`.

**Answer**: `=A2&B2`.
:::

:::example[📝 Example 2: Clean off the extra spaces]
**Task**: A name copied from a system came out as "  Wang Xiaoming  ". How do you remove the spaces at the front and back?

**Steps**:

1. Use the `TRIM` function.
2. Write `=TRIM(A2)`.
3. The result is the clean "Wang Xiaoming".

**Answer**: `=TRIM(A2)`.
:::

:::quiz[🧠 Quiz 4-3]
**1. Which operator can join the text in two cells into one piece?**
- [x] `&`
- [ ] `+`
- [ ] `*`

> Explanation: `&` joins the text from two cells into one piece.

**2. What does `=LEFT(A2, 3)` take out?**
- [x] The 3 characters furthest to the left in A2
- [ ] The 3 characters furthest to the right in A2
- [ ] The 3rd character in A2

> Explanation: `LEFT(A2, 3)` takes the 3 characters furthest to the left.

**3. Which function removes extra spaces at the front and back of text?**
- [x] `TRIM`
- [ ] `UPPER`
- [ ] `LEN`

> Explanation: `TRIM` removes extra spaces at the front and back of text.

:::

## 4-4 Dates and times

Dates are numbers in a spreadsheet, so they can be used in calculations.

| Function | Description | Example |
| --- | --- | --- |
| `TODAY()` | Today's date | `=TODAY()` |
| `NOW()` | Today's date and time | `=NOW()` |
| `YEAR` | Take out the year | `=YEAR(A2)` |
| `MONTH` | Take out the month | `=MONTH(A2)` |
| `DAY` | Take out the day | `=DAY(A2)` |
| `DATEDIF` | The difference between two dates | `=DATEDIF(A2, TODAY(), "Y")` |

**Subtracting dates**: `=TODAY()-A2` works out "how many days have passed from the date in A2 until today".

**Working out age**: `=DATEDIF(A2, TODAY(), "Y")` works out how many full years have passed from the date of birth until today (the `"Y"` at the end stands for years).

You can choose the date format yourself: "Home → Number Format → Date". Common ones are `2026/12/16`, `12/16` and `December 16, 2026`. Note that **changing the format does not change the actual date number**.

:::tip[💡 Quick tip]
`TODAY()` and `NOW()` must always have empty parentheses `()` after them; nothing goes inside. Without the parentheses they give an error.
:::

:::warning[⚠️ Common mistake]
If you type a date as plain text like "December 16", the spreadsheet can't subtract it. Type dates in the format `2026/12/16` or `2026-12-16`.
:::

:::example[📝 Example 1: Work out how many days are left until the deadline]
**Task**: A2 is the payment deadline. To work out how many days are left from today until the deadline, how do you write the formula?

**Steps**:

1. Use today's date, `TODAY()`.
2. Subtract today from the deadline: `=A2-TODAY()`.
3. If the result is positive, that's how many days are left.

**Answer**: `=A2-TODAY()`.
:::

:::example[📝 Example 2: Work out age]
**Task**: A2 is a date of birth. To work out how old someone is this year, how do you write the formula?

**Steps**:

1. Use `DATEDIF(start date, end date, "Y")`.
2. The start date is `A2`, and the end date is `TODAY()`.
3. Write `=DATEDIF(A2, TODAY(), "Y")`.

**Answer**: `=DATEDIF(A2, TODAY(), "Y")`.
:::

:::quiz[🧠 Quiz 4-4]
**1. Which function shows today's date?**
- [x] `TODAY()`
- [ ] `NOW`
- [ ] `DATE`

> Explanation: `TODAY()` returns today's date; the parentheses cannot be left out.

**2. What does `=A2-TODAY()` work out?**
- [x] The number of days between the date in A2 and today
- [ ] The year in A2
- [ ] Today's date

> Explanation: A date is a number in a spreadsheet, so subtracting dates gives the number of days between them.

**3. Which function takes the "month" out of a date?**
- [x] `MONTH`
- [ ] `YEAR`
- [ ] `DAY`

> Explanation: `MONTH` takes the month out of a date.

:::

:::try[🧪 Try it]
Make an "exhibition sessions" sheet: column A date, column B session name. In column C use `=A2-TODAY()` to work out how many days are left, then use `=IF(C2<0, "Ended", "Coming soon")` to show the status.
:::

:::challenge[🔥 Challenge]
Make a "product sales record": column A product, column B amount, column C date. Use `SUMIF` to work out the total amount for "Stationery", use `COUNTIF` to count how many "Stationery" entries there are, then use `AVERAGEIF` to work out the average amount. Finally, think of one way you would use this.
:::

:::key[🔑 Key terms]
**IF**: a function that tests a condition and shows different results. **COUNTIF**: counts how many cells meet a condition. **SUMIF**: adds up the values that meet a condition. **AVERAGEIF**: averages the values that meet a condition. **Nested IF**: an IF placed inside another IF. **Text functions**: functions that work on text, for example `LEFT`, `LEN` and `TRIM`. **TRIM**: removes extra spaces at the start and end of text. **DATEDIF**: calculates the years, months or days between two dates. **TODAY()**: returns today's date.
:::

:::exam[🏆 Chapter 4 exam]
**1. What does the first argument of the IF function do?**
- [x] Tests whether a condition is true
- [ ] Stores the numbers to be added up
- [ ] Shows the title

> Explanation: The first argument of IF is the condition to test.

**2. In `=IF(B2>=60, "Pass", "Fail")`, why does `"Pass"` need double quotes?**
- [x] To show that it is a piece of text
- [ ] Because it is a number
- [ ] There is no reason

> Explanation: Double quotation marks show that this is a piece of text.

**3. Which function should you use to count the number of people whose score is greater than 90?**
- [x] `COUNTIF`
- [ ] `SUM`
- [ ] `AVERAGE`

> Explanation: For a conditional count, use `COUNTIF`.

**4. What does `=SUMIF(A2:A20, "Apple", C2:C20)` mean?**
- [x] Adds up the column C amounts of the rows where column A is Apple
- [ ] Adds all of column A and column C together
- [ ] Counts how many apples there are

> Explanation: SUMIF takes the condition range, the condition and the range to total, and adds up the amounts that meet the condition.

**5. Why does the condition `">=60"` need quotes?**
- [x] Because the condition contains a comparison symbol and is written as text
- [ ] Because the number 60 is large
- [ ] Because it has to be displayed as text

> Explanation: A condition that contains a comparison symbol has to be written as text inside quotes.

**6. Which function can join the text in two cells?**
- [x] Use the `&` operator
- [ ] Use `SUM`
- [ ] Use `MAX`

> Explanation: `&` is the operator for joining text.

**7. What does `=LEFT("Good day", 2)` give?**
- [x] "Go"
- [ ] "ay"
- [ ] "Good day"

> Explanation: Taking the 2 characters furthest to the left gives "Go".

**8. To clear the spaces at the start and end of a string, which do you use?**
- [x] `TRIM`
- [ ] `LEN`
- [ ] `UPPER`

> Explanation: The job of `TRIM` is to remove extra spaces.

**9. Which way of writing today's date is correct?**
- [x] `=TODAY()`
- [ ] `=TODAY`
- [ ] `=today's date`

> Explanation: A function must always be followed by parentheses `()`.

**10. What does `=DATEDIF(A2, TODAY(), "Y")` work out?**
- [x] How many full years have passed from A2 to today
- [ ] What day of the week A2 is
- [ ] How many hours are left until today

> Explanation: The third argument of `DATEDIF`, Y, means years, so it works out how many full years have passed from A2 to today.

:::
