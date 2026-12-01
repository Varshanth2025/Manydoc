const mongoose = require("mongoose");
const Document = require("./Document");

// Socket.IO server managing real-time collaborative editing rooms on port 3001
const io = require("socket.io")(3001, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

mongoose
  .connect("mongodb://localhost/manydocs")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

const defaultValue = "";

io.on("connection", (socket) => {
  console.log("New client connected");

  // Clients join a room per documentId so deltas broadcast only to co-editors
  socket.on("get-document", async (documentId) => {
    if (!documentId) return;

    // find or create a document in MongoDB
    const document = await findOrCreateDocument(documentId);
    socket.join(documentId);

    // send that document back to the client
    socket.emit("load-document", document.data);

    // handle user changes
    socket.on("send-changes", (delta) => {
      socket.broadcast.to(documentId).emit("receive-changes", delta);
    });

    // handle save requests
    socket.on("save-document", async (data) => {
      await Document.findByIdAndUpdate(documentId, { data });
    });
  });
});

/** Look up a document by UUID or initialize an empty one on first open */
async function findOrCreateDocument(id) {
  if (id == null) return;

  const document = await Document.findById(id);
  if (document) return document;

  return await Document.create({ _id: id, data: defaultValue });
}
