# Business model

RePart is a prototype, so this is the plan it was built to test, not a report of real sales. The fees below are the ones the site calculates and shows today. The market figures behind them are in the [README](../README.md#the-market).

![Who pays RePart, how much, and what RePart does for it](diagrams/business-model.webp)

## How RePart earns

| Source | Who pays | How much | When |
|---|---|---|---|
| Part bought from a yard | Buyer | 3% of the price, at least 5 and at most 75 SAR | After the sale is completed |
| Part kept by its owner | Seller | 5% of the price | After the sale is completed |
| Part stored with RePart | Seller | 10% of the price | After the sale is completed |
| Part RePart bought and resells | Nobody pays a fee | The difference between the two prices | On resale |
| Damaged-car auction | Winning buyer | 5% of the winning bid, at least 500 and at most 2,500 SAR | After the sale is completed |
| Yard package | Yard | 399, 699 or 1,199 SAR a month | Monthly, after a proposed three month trial for the first group |

Every sale uses one route, so two commissions are never added to the same part.

### What that means on real numbers

| Example | Fee | The buyer pays | The seller receives |
|---|---|---|---|
| Yard part at 250 SAR | 7.50 SAR | 257.50 SAR | 250 SAR |
| Yard part at 3,500 SAR | 75 SAR, the limit | 3,575 SAR | 3,500 SAR |
| Part kept at home, sold for 400 SAR | 20 SAR | 400 SAR | 380 SAR |
| Part stored with RePart, sold for 400 SAR | 40 SAR | 400 SAR | 360 SAR |
| Car won at 12,000 SAR | 600 SAR | 12,600 SAR | 12,000 SAR |

Tax and delivery are not included.

### Yard packages

| Package | A month | Listings | Update visits a month |
|---|---|---|---|
| Small yard | 399 SAR | 500 | 1 |
| Medium yard | 699 SAR | 3,000 | 2 |
| Large yard | 1,199 SAR | 10,000 | 4 |

## The model on one page

| | |
|---|---|
| **Customers** | Car owners and workshops looking for one part. Yards with stock nobody can see. People with a spare part or a damaged car to sell |
| **What they get** | The part, its condition and its price before the trip. For a yard: its stock online without typing it in |
| **Channels** | The site, on the phone first. Visits to the yards |
| **Relationship** | Searching is free. A buyer asks the yard directly, at the listed price or with an offer |
| **Income** | The six sources above |
| **Key work** | Visiting yards, photographing and grading parts, keeping stock true, inspecting cars |
| **Key resources** | The catalogue, the field staff, a store for parts |
| **Partners** | Yards, workshops, a car inspector |
| **Main costs** | Field staff and their visits, the store, support, hosting |

## How the interface carries the model

The design decisions follow from who pays and why:

| In the model | In the interface |
|---|---|
| Searching is free, because paying before the search is the first complaint about similar apps | No account and no payment before results. The search button says how many parts it will show |
| The fee is only taken after a sale | The part page shows the price, then the total with the fee, before the buyer asks |
| A wasted trip is the real cost for a buyer | The yard confirms the part is still there before the buyer goes |
| Bargaining is normal in this trade | The buyer can offer another price in the same window as the question |
| Three selling routes with three costs | Selling takes three short steps, and the amount the seller receives updates while typing |
| Auctions need trust | The report comes before the bid, and the winner fee is added up before bidding |
| Yards do not want to enter data | RePart's staff have their own desk for visits, stock and storage |

## What is still unproven

- Whether yards will pay a monthly package once the trial ends. This is the largest assumption.
- How many visits one field worker can make in a day, which decides what a package really costs to deliver.
- Whether buyers complete the sale through the site when they already have the yard's address.
- Whether the lower and upper limits of the fees are right. They were chosen to keep small parts cheap and large ones fair, not measured.
