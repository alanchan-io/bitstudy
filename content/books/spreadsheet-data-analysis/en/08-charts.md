---
title: 'Charts: Turning Numbers into Pictures'
order: 8
level: 1
minutes: 18
summary: 'What column charts, line charts, pie charts and scatter plots are each suited to, how to insert a chart, add titles and data labels, and how to avoid common chart traps.'
---

:::note[📌 Chapter overview]
A good chart lets people grasp the point faster than a whole page of numbers. This chapter is about choosing the right chart, making a chart, and keeping a chart from "lying".
:::

## 8-1 Choosing the right chart

Different questions need different charts:

| Question you want to answer | Suitable chart | Example |
| --- | --- | --- |
| Which category is the largest? | Column chart | Comparing the sales of each product |
| How does it change over time? | Line chart | Monthly revenue changes |
| How much of the whole? | Pie chart | Share of each type of spending |
| Are two numbers related? | Scatter plot | Advertising spend and sales |
| How do the parts accumulate? | Stacked column chart | Monthly totals for each product |

**The limits of a pie chart**: cut it into too many slices and it becomes hard to read; with more than 5–6 categories, a column chart is better. A pie chart suits data with "only a few categories, and they add up to exactly 100%".

:::tip[💡 Quick tip]
Before choosing a chart, ask yourself one question: "What conclusion do I want the reader to get at a glance?" If the answer is "who has the most", use a column chart; if it is "how did it change", use a line chart.
:::

:::warning[⚠️ Common mistake]
A 100% stacked column chart requires each row's data to add up to the whole; if your data is just yearly sales, don't use a stacked chart — use an ordinary column chart or a line chart instead.
:::

:::example[📝 Example 1: Choose a chart]
**Task**: You want to show how revenue changed over the 12 months of a year. Which chart should you use?

**Steps**:

1. The point is "change over time".
2. The data is in time order (January to December).
3. A line chart is best for showing a trend.

**Answer**: A line chart.
:::

:::example[📝 Example 2: Choose a chart]
**Task**: You want to compare the returns of five funds. Should you use a column chart or a line chart?

**Steps**:

1. The point is comparing sizes with each other.
2. The fund types have no time order.
3. A column chart is best for comparing categories.

**Answer**: A column chart.
:::

:::quiz[🧠 Quiz 8-1]
**1. Which chart is best for showing "the trend of monthly revenue"?**
- [x] Line chart
- [ ] Pie chart
- [ ] Scatter plot

> Explanation: A line chart is best for change over time.

**2. Which chart is best for comparing the sales volume of five products?**
- [x] Column chart
- [ ] Line chart
- [ ] Pie chart

> Explanation: A column chart is best for comparing sizes across categories.

**3. In which situation is a pie chart least suitable?**
- [x] When there are many categories, more than 6
- [ ] Showing the share of each part
- [ ] When there are only three categories

> Explanation: A pie chart with too many slices is hard to read; with more than 6 categories, use a column chart instead.

:::

## 8-2 Making a column chart

**Steps** (Excel and Google Sheets are similar):

1. Select the data you want to chart (including the headers).
2. Click "Insert → Chart" (Google Sheets: "Insert → Chart").
3. In "Chart type", choose "Column chart" (vertical bars are called column charts; the horizontal kind is a bar chart).
4. Add a chart title.

**Elements commonly found in a chart**

| Element | What it does | How to change it |
| --- | --- | --- |
| Chart title | Says what the chart is about | Double-click the text and edit it |
| Axis titles | Explain what the x-axis and y-axis are | "Chart Design → Add Chart Element" |
| Data labels | Show the numbers on the bars | "Add Chart Element → Data Labels" |
| Legend | Explains what the colors mean | Generated automatically |
| Gridlines | Help you read off values | Turn on or off |

**Switch Row/Column**: if the chart looks strange (for example what should be on the x-axis turned into a series), click "Switch Row/Column" to flip the direction.

:::tip[💡 Quick tip]
After making the chart, sort the bars from largest to smallest (sort the data first, then draw the chart) and it will look much clearer.
:::

:::warning[⚠️ Common mistake]
If you include the "Total" row when selecting the range, the chart gets one very long, strange bar. Don't include the total when selecting the data.
:::

:::example[📝 Example 1: Draw your first column chart]
**Task**: Column A is the product name and column B is the sales volume. To draw a column chart of each product's sales, what is the first step?

**Steps**:

1. Select the data in columns A and B (including the headers).
2. "Insert → Chart".
3. Choose a column chart.

**Answer**: Select the product and sales volume columns, then insert a column chart.
:::

:::example[📝 Example 2: The chart appears but the x-axis is wrong]
**Task**: Ying finished drawing the column chart and found the axis shows the numbers 1, 2, 3 instead of the product names. How do you fix it?

**Steps**:

1. When selecting at the start, the product name column may not have been included.
2. Select columns A and B again.
3. Or click "Switch Row/Column" on the chart to adjust it.

**Answer**: Select the data range again, including the name column.
:::

:::quiz[🧠 Quiz 8-2]
**1. To make a column chart, what should you do first?**
- [x] Select the data range you want to chart
- [ ] Make the font bigger first
- [ ] Save first

> Explanation: Select the data range you want to chart first, then insert the chart.

**2. To show the numbers directly on the bars, which element do you add?**
- [x] Data labels
- [ ] Legend
- [ ] Gridlines

> Explanation: Data labels show the values directly on the chart.

**3. Why shouldn't you include the "Total" row when selecting the data?**
- [x] The chart gets one extra very long bar and becomes hard to read
- [ ] The spreadsheet will crash
- [ ] The file will get bigger

> Explanation: The total is much larger than any single category, so the chart gets one extra very long bar.

:::

## 8-3 Line charts and pie charts

**Line chart**: good for data in time order.

1. Select the "Date" and "Value" columns.
2. Insert → Chart → Line chart.
3. The date column becomes the horizontal axis (x-axis) automatically.

**Pie chart**: good for showing proportions.

1. Select the "Category" and "Value" columns.
2. Insert → Pie chart.
3. Turn on "Data Labels → Show percentage".

**A few things to remember**:

- The data in a line chart should be in time order (oldest first).
- A line chart's y-axis starts at 0 to look honest.
- The percentages in a pie chart add up to 100%, so each item must be part of one whole.
- A column chart follows the order of the data, usually not the size of the values; remember to sort first.

:::tip[💡 Quick tip]
Use the "Chart type" drop-down below the chart to switch the same data to another kind of chart at any time — try a few and see which is clearer.
:::

:::warning[⚠️ Common mistake]
If the dates are not in order, the line chart jumps up and down. Sort by date before drawing.
:::

:::example[📝 Example 1: The data order of a line chart]
**Task**: Mei's line chart looks jagged, but the actual data is rising slowly. What is most likely the problem?

**Steps**:

1. A line chart joins the points in the order of the data.
2. If the dates aren't sorted, the line goes up and down.
3. Sort the date column from old to new, then draw the chart again.

**Answer**: The data is not sorted by date.
:::

:::example[📝 Example 2: Show percentages]
**Task**: You want every slice of the pie chart to show a percentage. How do you do it?

**Steps**:

1. Click the chart.
2. "Chart Design → Add Chart Element → Data Labels".
3. Choose "Show percentage".

**Answer**: Tick "Show percentage" in the data label settings.
:::

:::quiz[🧠 Quiz 8-3]
**1. What kind of data is a line chart best at showing?**
- [x] Data that changes in time order
- [ ] Comparing the sizes of different categories
- [ ] The correlation between two sets of data

> Explanation: A line chart is good for showing a trend that changes over time.

**2. What is the most common reason a line chart goes up and down in a zigzag?**
- [x] The data is not sorted in time order
- [ ] The line color is too gray
- [ ] No title was added

> Explanation: If the data is not sorted in time order, the line jumps up and down.

**3. To make a pie chart show the percentage of each part, which do you use?**
- [x] Data Labels → Show percentage
- [ ] Title
- [ ] Legend

> Explanation: The data labels of a pie chart can be set to show percentages.

:::

## 8-4 Don't let charts lie

Charts can make data crystal clear — or make people read it wrong. A few common "visual traps":

| Trap | What happens | How to avoid it |
| --- | --- | --- |
| Truncating the y-axis | The y-axis doesn't start at 0, so the gap is exaggerated | Start a column chart's y-axis at 0 |
| 3D effects | Front bars look bigger | Use a flat 2D chart |
| Too many pie slices | You can't tell which slice is bigger | Use a column chart for more than 5–6 categories |
| Picking only part of the period | Showing only the 3 months that favor you | State the period of the data so readers know the whole picture |
| Two y-axes | The relationship between the two lines gets distorted | Don't use unless necessary |

**"Truncating the y-axis" is the most common one**: if the y-axis starts at 90, bars for 95 and 100 look several times apart, when they really differ by only 5%.

:::tip[💡 Quick tip]
When you see someone else's chart, first look at where the y-axis starts. Only a column chart that starts at 0 has bar lengths proportional to the numbers.
:::

:::warning[⚠️ Common mistake]
Setting the y-axis to start in the middle or adding 3D effects "to make it look nice" actually misleads readers about the data.
:::

:::example[📝 Example 1: Is this gap exaggerated?]
**Task**: A column chart's y-axis starts at 80 and the two bars are 82 and 90. They look far apart. What is the actual difference?

**Steps**:

1. The actual difference is 90 − 82 = 8.
2. As a proportion: 8 ÷ 82 is about 10%.
3. On the chart it looks several times apart, because the y-axis doesn't start at 0.

**Answer**: Only about a 10% difference — the chart magnified the gap.
:::

:::example[📝 Example 2: Which chart should be used?]
**Task**: A company has 20 products and wants a pie chart of "each product's market share". Is that suitable?

**Steps**:

1. A pie chart with more than 5–6 slices is already hard to read.
2. 20 products would make the chart a mess.
3. Use a column chart instead, or first combine the small ones into "Other".

**Answer**: Not suitable — use a column chart, or combine the small ones into "Other".
:::

:::quiz[🧠 Quiz 8-4]
**1. Why should a column chart's y-axis start at 0?**
- [x] So that the bar lengths are proportional to the numbers
- [ ] It looks nicer
- [ ] The system requires it

> Explanation: Starting at 0 makes the bar lengths proportional to the numbers, so the gap is not exaggerated.

**2. Which of these makes a chart "lie"?**
- [x] Starting the y-axis in the middle
- [ ] Adding a clear title
- [ ] Using a 2D chart

> Explanation: Starting the y-axis in the middle makes the gap look bigger than it really is.

**3. For the market share of 20 products, which chart is more suitable?**
- [x] Column chart
- [ ] Pie chart
- [ ] Scatter plot

> Explanation: When there are many categories, a column chart is clearer than a pie chart.

:::

:::try[🧪 Try it]
Use your spending sheet from earlier to draw a column chart: sort by amount from largest to smallest, insert a column chart, and add a title and data labels. Then change the same data to a pie chart and see which is clearer.
:::

:::challenge[🔥 Challenge]
Find a chart in a newspaper or on a website and check three things: where does the y-axis start? Is there any 3D effect? Is the period complete? Then, in your own words, write one sentence: "This chart made me think ___, but it might actually be ___."
:::

:::key[🔑 Key terms]
**Column chart**: a chart that compares the sizes of categories using bar lengths. **Line chart**: joins the values at different times with a line to show a trend. **Pie chart**: uses slices to show each part's share of the whole. **Scatter plot**: uses the distribution of dots to show the relationship between two numbers. **Data label**: a value shown directly on the chart. **Legend**: explains what the colors or lines in the chart mean. **y-axis**: the vertical axis of a chart, usually showing the size of the values. **Visual trap**: a way of presenting a chart that misleads the reader.
:::

:::exam[🏆 Chapter 8 exam]
**1. Which chart is best for showing "how monthly revenue changes"?**
- [x] Line chart
- [ ] Pie chart
- [ ] Scatter plot

> Explanation: A line chart is good for showing a trend over time.

**2. Which chart is best for comparing the sales volume of five products?**
- [x] Column chart
- [ ] Line chart
- [ ] Pie chart

> Explanation: A column chart is good for comparing sizes across categories.

**3. When is a pie chart not suitable?**
- [x] When there are too many categories — more than 5–6
- [ ] Showing the share of each part
- [ ] When there are only 3 categories

> Explanation: A pie chart is not suitable when there are more than 5–6 categories.

**4. To show the numbers on the bars of a column chart, which element do you add?**
- [x] Data labels
- [ ] Legend
- [ ] Gridlines

> Explanation: Data labels show the values on the bars.

**5. When selecting chart data, why shouldn't you include the "Total"?**
- [x] It adds one very long bar that is hard to read
- [ ] It makes the spreadsheet crash
- [ ] A total can't be displayed

> Explanation: The total adds one extra very long bar to the chart.

**6. What is the most common reason a line chart jumps up and down?**
- [x] The data is not sorted by time
- [ ] The line color is wrong
- [ ] There is no legend

> Explanation: The data is not sorted by time.

**7. To make a pie chart show percentages, what do you set?**
- [x] Data Labels → Show percentage
- [ ] Legend
- [ ] Chart title

> Explanation: Data Labels → Show percentage.

**8. Which of these is a visual trap in a chart?**
- [x] Starting the y-axis at 90 so the gap looks bigger
- [ ] Adding a y-axis title
- [ ] Using a 2D chart

> Explanation: Starting the y-axis at 90 exaggerates the gap.

**9. For the market share of 20 products, which chart is best?**
- [x] Column chart
- [ ] Pie chart
- [ ] Scatter plot

> Explanation: A column chart is clearer.

**10. To see whether two sets of numbers are related, which chart should you use?**
- [x] Scatter plot
- [ ] Line chart
- [ ] Pie chart

> Explanation: A scatter plot is used to see whether two sets of numbers are related.

:::
