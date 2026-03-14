const { Kafka } = require("kafkajs");
const processOrder = require("../services/inventoryService");

const kafka = new Kafka({
  clientId: "inventory-service",
  brokers: [process.env.KAFKA_BROKER || "kafka:9092"]
});

const consumer = kafka.consumer({
  groupId: "inventory-group"
});

async function startConsumer() {

  await consumer.connect();

  await consumer.subscribe({
    topic: "order-created",
    fromBeginning: false
  });

  console.log("Inventory consumer connected");

  await consumer.run({
    eachMessage: async ({ message }) => {

      const event = JSON.parse(message.value.toString());

      console.log("Order event received:", event.order_id);

      await processOrder(event);
    }
  });

}

module.exports = startConsumer;