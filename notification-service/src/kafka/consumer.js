const { Kafka } = require("kafkajs");

const kafka = new Kafka({
  clientId: "notification-service",
  brokers: [process.env.KAFKA_BROKER || "kafka:9092"]
});

const consumer = kafka.consumer({
  groupId: "notification-group"
});

async function startConsumer() {

  await consumer.connect();

  await consumer.subscribe({
    topic: "inventory-updated",
    fromBeginning: false
  });

  await consumer.subscribe({
    topic: "order-failed",
    fromBeginning: false
  });

  console.log("Notification consumer connected");

  await consumer.run({

    eachMessage: async ({ topic, message }) => {

      const event = JSON.parse(message.value.toString());

      if (topic === "inventory-updated") {

        console.log(
          `Notification: Order ${event.order_id} confirmed successfully`
        );

      }

      if (topic === "order-failed") {

        console.log(
          `Notification: Order ${event.order_id} failed: ${event.reason}`
        );

      }

    }

  });

}

module.exports = startConsumer;