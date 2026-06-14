import { startHttpServer } from "./mcp-http/init.js";
import config from "./config.js";
import cp from "node:child_process";

startHttpServer({
    httpListenPort: config.mcpServer.http.port,
    onStarted: () => {
        cp.exec("emacsclient --eval '(progn (mcp-hub-restart-all-server))'");
    },
});
