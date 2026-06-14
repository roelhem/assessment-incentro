import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import express from "express";
import { LRUCache } from "lru-cache";
import crypto from "node:crypto";
import baseLogger from "../logger";
import { createMcpServer } from "../mcp-server";

const logger = baseLogger.child({ module: "mcp-http/init" });

export interface ExpressMcpEndpointOptions {
    path?: string;
    mcpServerBuilder?: (req: express.Request) => McpServer;
}

function defaultMcpServerBuilder(): McpServer {
    return createMcpServer();
}

/**
 * Adds Model Context Protocol endpoints to an Express app.
 */
export function addMcpEndpoints(
    app: express.Express,
    {
        path = "/mcp",
        mcpServerBuilder = defaultMcpServerBuilder,
    }: ExpressMcpEndpointOptions = {},
) {
    function getTransportForReq(
        req: express.Request,
    ): StreamableHTTPServerTransport | undefined {
        const sessionId = sessionIdFromReq(req);
        if (sessionId) {
            return transportCache.get(sessionId);
        }
        return undefined;
    }

    async function createHttpTransport(req: express.Request) {
        const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => crypto.randomUUID(),
            onsessioninitialized: (sessionId) => {
                logger.info({ sessionId }, `New session initialized`);
                transportCache.set(sessionId, transport);
            },
            onsessionclosed: (sessionId) => {
                logger.info({ sessionId }, `Session closed`);
                transportCache.delete(sessionId);
            },
        });

        transport.onmessage = (message) => {
            logger.debug({ message }, "MCP JSON-RPC message received");
        };
        transport.onerror = (err) => {
            logger.error(err, "Error in HTTP-transport");
        };

        const mcpServer = mcpServerBuilder(req);
        await mcpServer.connect(transport as Transport);
        return transport;
    }

    function sendInvalidSessionIdResponse(res: express.Response) {
        res.status(400).json({
            jsonrpc: "2.0",
            error: {
                code: -32000,
                message: "Bad Request: No valid session ID provided",
            },
            id: null,
        });
    }

    const transportCache = new LRUCache<string, StreamableHTTPServerTransport>({
        max: 1000,
        ttl: 1000 * 60 * 60 * 24, // 24 hours
    });

    // POST request, which is the main entry point for the protocol.

    app.post(path, async (req, res) => {
        let transport = getTransportForReq(req);

        // Initialize a new transport if one doesn't exist.
        if (!transport && isInitializeRequest(req.body)) {
            transport = await createHttpTransport(req);
        } else if (!transport) {
            sendInvalidSessionIdResponse(res);
            return;
        }

        await transport.handleRequest(req, res, req.body);
    });

    // GET and DELETE requests, which are used to handle streaming responses.

    async function sessionRequestHandler(
        req: express.Request,
        res: express.Response,
    ) {
        const transport = getTransportForReq(req);
        if (!transport) {
            sendInvalidSessionIdResponse(res);
            return;
        }

        transport.handleRequest(req, res, req.body);
    }

    app.get(path, sessionRequestHandler);
    app.delete(path, sessionRequestHandler);
}

/**
 * Convvenience function to start a new HTTP server with Model Context Protocol endpoints.
 */
export function startHttpServer(
    options: ExpressMcpEndpointOptions & {
        httpListenPort: number;
        onStarted?: () => void;
    },
) {
    const app = express();
    app.use(express.json());

    addMcpEndpoints(app, options);

    const port = options.httpListenPort;
    app.listen(port, () => {
        logger.info(`HTTP Server is running at http://localhost:${port}`);
        options.onStarted?.();
    });
}

function sessionIdFromReq(req: express.Request): string | undefined {
    return req.header("mcp-session-id");
}
