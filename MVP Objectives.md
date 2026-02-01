# MVP Objectives

## Overview

The goal of this MVP is to validate a **local e-commerce model with fast, free local delivery**.

This MVP intentionally prioritizes **speed of validation, simplicity, and real usage** over completeness or scalability.

---

## Core Business Objective

Enable customers within a limited geographic area to:

* Discover local products
* Place an order quickly
* Pay using Pix
* Receive the order through fast, local delivery

At the same time, allow the business operators to:

* Manage products
* Receive and process orders
* Coordinate deliveries manually in the early stage

---

## MVP Success Criteria

The MVP is considered successful if it can:

* Generate real purchase intent
* Receive at least a few real orders
* Validate demand for fast local delivery
* Identify which product categories attract users
* Reveal friction points in the purchase flow

---

## Functional Scope (What the MVP Must Do)

### Customer‑Facing

* Display a small, curated product catalog
* Show clear pricing and availability
* Allow users to add products to a cart
* Collect delivery address information
* Validate whether the address is within the delivery area
* Allow order confirmation
* Provide order confirmation feedback

### Administrative (Internal)

* Create and update products
* View incoming orders
* Update basic order status (e.g. Received, In Delivery, Completed)

---

## Explicit Non‑Goals (Out of Scope for MVP)

The following features are intentionally excluded from the MVP:

* User accounts and authentication for customers
* Order history for customers
* Advanced inventory management
* Discounts, coupons, or promotions
* Customer reviews or ratings
* Push notifications or emails
* Automated delivery routing

These features may be considered in later iterations after validation.

---

## Technical Objectives

* Use a modern frontend stack (React + Vite)
* Implement a backend API (technology to be defined)
* Persist data in a relational database
* Containerize the backend and database using Docker
* Maintain a clean, well‑documented codebase suitable for portfolio review

---

## Guiding Principles

* Build the smallest thing that can be sold
* Prefer manual processes over premature automation
* Optimize for learning and validation
* Avoid overengineering
* Ship early and iterate based on real feedback

---

## Long‑Term Vision (Beyond MVP)

Once the MVP is validated, the project may evolve toward:

* Expanded product catalog
* Customer accounts
* Improved logistics and delivery tracking
* Marketing automation
* Scalability and performance optimizations

These goals are intentionally deferred until after initial validation.
