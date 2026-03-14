const { Kafka } = require("kafkajs");

const kafka = new Kafka({
    clientId: "inventory-service",
    brokers: [process.env.KAFKA_BROKER || "kafka:9092"]
});

const producer = kafka.producer();

async function connectProducer() {
    await producer.connect();
    console.log("Inventory Kafka Producer Connected");
}

async function publishEvent(topic, payload) {
    await producer.send({
        topic,
        messages: [
            { value: JSON.stringify(payload) }
        ]
    });
}

module.exports = { connectProducer, publishEvent };