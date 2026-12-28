# Diagrams

These describe the prototype as the code works today. Each picture is drawn from the text file of the same name (`.mmd`, [Mermaid](https://mermaid.js.org) 13), so a change in the site can be followed by a one-line change here.

| Diagram | Question it answers |
|---|---|
| [Use cases](#use-cases) | Who uses RePart, and for what? |
| [Site map](#site-map) | Which pages are there? |
| [Buying a part](#buying-a-part) | What happens between a search and a collected part? |
| [Reading a VIN](#reading-a-vin) | What if the outside service does not answer? |
| [Bidding on a car](#bidding-on-a-car) | When is a bid refused? |
| [Selling a part](#selling-a-part) | What are the three ways to sell? |
| [States](#states) | Which states can a request be in? |
| [Data](#data) | What is stored, and how is it connected? |
| [Architecture](#architecture) | Which files do what? |
| [First visit](#first-visit) | Why does the site open quickly? |
| [Business model](../business-model.md) | Who pays, and when? |

## Use cases

| Buyers and sellers | The trade |
|---|---|
| ![Use cases of buyers and private sellers](use-cases-people.webp) | ![Use cases of yard owners and RePart staff](use-cases-trade.webp) |

## Site map

Slanted boxes open as a window over the page.

![Site map: every page, starting from home](site-map.webp)

## Buying a part

In the prototype the buyer and the yard owner are played on the same device: the yard owner desk reads the requests that this browser saved, and no message is sent to anyone.

![Sequence diagram: from search to collection](sequence-buy.webp)

## Reading a VIN

![Sequence diagram: reading a VIN, with a way forward when it fails](sequence-vin.webp)

## Bidding on a car

![Sequence diagram: placing a bid](sequence-auction.webp)

## Selling a part

White is the seller, light orange is RePart's staff and black is the buyer.

![Activity diagram: three ways to sell a part](activity-sell.webp)

## States

A buyer's request for a part (`Order.status`). When a yard says the part is gone, the part is hidden from every buyer as well.

![State diagram: a buyer's request](state-order.webp)

A request to sell a part or a damaged car (`Request.status`).

![State diagram: a request to sell](state-sell.webp)

## Data

There is no database. These are the records the site keeps in the visitor's browser, with the field names used in the code. Prices, grades and stock that change are stored as updates on top of the sample catalogue.

![Class diagram: the records and how they are connected](classes.webp)

## Architecture

![Architecture: files on GitHub Pages, storage on the device and one outside service](architecture.webp)

## First visit

![Sequence diagram: loading the site for the first time](sequence-loading.webp)

## Changing a diagram

Edit the `.mmd` file, paste it into [mermaid.live](https://mermaid.live) to see it, and use the colours in [theme.json](theme.json). Export the picture at twice its size, save it as WebP under the same name, and commit both files. `python tools/version.py check` reports a diagram that has no picture.
