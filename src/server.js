const server = require("./app");
const { PORT } = require("./config/env");

server.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});
