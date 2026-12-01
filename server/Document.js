const { Schema, model } = require("mongoose");

// Stores Quill Delta document snapshots keyed by client-generated UUID
const Document = new Schema({
  _id: String,
  data: Object,
});

module.exports = model("Document", Document);
