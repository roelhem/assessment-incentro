import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp";
import { defineTool } from "./util";
import { z } from "zod";

export const inputSchema = z.object({
    input: z.string().min(1, "Input is required"),
});

export default defineTool({
    name: "echo",
    title: "Echo",
    description: "Echo back the input",
    inputSchema,
    cb: async ({ input }) => {
        return {
            content: [{ type: "text", text: input }],
        };
    },
});
