const mongoose = require("mongoose");
const { Client } = require("../models");

async function listClients(req, res) {
  try {
    const clients = await Client.find().sort({ name: 1 }).lean();
    res.json({ clients });
  } catch (err) {
    res.status(500).json({ message: err.message || "Could not fetch clients." });
  }
}

async function createClient(req, res) {
  try {
    const { name, contactInfo, address } = req.body;

    if (!name) {
      return res.status(400).json({ message: "name is required." });
    }

    const client = await Client.create({
      name,
      contactInfo,
      address,
    });

    res.status(201).json({
      message: "Client created.",
      client,
    });
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message || "Could not create client." });
  }
}

module.exports = { listClients, createClient };
