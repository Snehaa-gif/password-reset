// Entry point: loads settings, connects to MongoDB and starts the Express server
require("dotenv").config({ quiet: true });
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGODB_URI).then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
