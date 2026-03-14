# Event Driven Order Processing System

## Overview

This project is a simple event-driven order processing system built using **Node.js, Express.js, Apache Kafka, MySQL, and Docker**.
The system demonstrates how different microservices can communicate asynchronously using Kafka events.

In this system, the **Order Service** receives order requests and publishes events. The **Inventory Service** processes those events and updates stock. The **Notification Service** listens for the results and logs confirmation or failure messages.

The goal of this project is to practice **Event Driven Architecture concepts such as Kafka producers/consumers, transactional outbox, and idempotent consumers.**

---

## Architecture

The event flow of the system works like this:

Client → Order Service → Kafka (order-created) → Inventory Service → Kafka (inventory-updated / order-failed) → Notification Service

---

## Services

The system contains three main microservices:

**Order Service**

* REST API for creating and retrieving orders
* Stores order details in MySQL
* Uses the Transactional Outbox pattern to publish `order-created` events to Kafka

**Inventory Service**

* Consumes `order-created` events
* Checks and deducts product stock
* Publishes `inventory-updated` or `order-failed` events
* Implements idempotency using the `processed_events` table

**Notification Service**

* Consumes `inventory-updated` and `order-failed` events
* Simulates sending notifications by logging messages

---

## Tech Stack

* Node.js
* Express.js
* Apache Kafka
* MySQL
* Docker & Docker Compose

---

## Running the Project

Make sure Docker is installed.

Start all services:

```
docker compose up --build
```

This will start:

* Zookeeper
* Kafka
* MySQL
* Order Service
* Inventory Service
* Notification Service

---

## API Endpoints

Create Order

```
POST /api/orders
```

Example request:

```
{
  "user_id": "user123",
  "items": [
    { "sku": "SKU1", "quantity": 2 }
  ]
}
```

Get Order

```
GET /api/orders/{orderId}
```

---

## Example Flow

1. Client sends order request
2. Order Service stores the order and publishes `order-created` event
3. Inventory Service consumes the event and updates stock
4. Inventory Service publishes result event
5. Notification Service logs confirmation or failure message

---
