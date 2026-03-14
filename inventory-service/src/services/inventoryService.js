const pool = require("../db/mysql");
const { publishEvent } = require("../kafka/producer");
const { v4: uuidv4 } = require("uuid");

async function processOrder(event) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const [existing] = await connection.query(
            `SELECT * FROM processed_events
       WHERE consumer_id = ? AND event_id = ?`,
            ["inventory-service", event.event_id]
        );

        if (existing.length > 0) {
            console.log("Event already processed, skipping:", event.event_id);
            await connection.rollback();
            return;
        }

        for (const item of event.items) {
            const [rows] = await connection.query(
                "SELECT stock FROM inventory WHERE sku = ?",
                [item.sku]
            );

            if (rows.length === 0) {
                throw new Error(`SKU not found: ${item.sku}`);
            }

            const stock = rows[0].stock;

            if (stock < item.quantity) {
                throw new Error(`Insufficient stock for ${item.sku}`);
            }

            await connection.query(
                "UPDATE inventory SET stock = stock - ? WHERE sku = ?",
                [item.quantity, item.sku]
            );

        }

        // Publish success event
        const successEvent = {
            event_id: uuidv4(),
            event_type: "InventoryUpdated",
            order_id: event.order_id,
            status: "PROCESSING",
            created_at: new Date().toISOString()
        };

        await publishEvent("inventory-updated", successEvent);

        console.log("InventoryUpdated event published");

        await connection.query(
            `INSERT INTO processed_events
   (consumer_id, event_id)
   VALUES (?, ?)`,
            ["inventory-service", event.event_id]
        );

        await connection.commit();
        console.log("Inventory updated for order:", event.order_id);

    } catch (err) {
        const failEvent = {
            event_id: uuidv4(),
            event_type: "OrderFailed",
            order_id: event.order_id,
            reason: err.message,
            created_at: new Date().toISOString()
        };

        await publishEvent("order-failed", failEvent);

        console.log("OrderFailed event published");
        await connection.rollback();
        console.error("Inventory processing failed:", err.message);
    } finally {
        connection.release();
    }
}

module.exports = processOrder;