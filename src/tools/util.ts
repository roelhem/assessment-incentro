import type {
    McpServer,
    ToolCallback,
} from "@modelcontextprotocol/sdk/server/mcp";
import type {
    AnySchema,
    ZodRawShapeCompat,
} from "@modelcontextprotocol/sdk/server/zod-compat";
import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types";

type OutArgs = ZodRawShapeCompat | AnySchema;
type InArgs = ZodRawShapeCompat | AnySchema | undefined;

export interface ToolConfig<
    TOutArgs extends OutArgs,
    TInArgs extends InArgs = undefined,
> {
    name: string;
    title?: string;
    description?: string;
    outputSchema?: TOutArgs;
    inputSchema?: TInArgs;
    annotations?: ToolAnnotations;
    _meta?: Record<string, unknown>;
}

export function defineTool<
    TOutArgs extends OutArgs,
    TInArgs extends InArgs = undefined,
>(config: ToolConfig<TOutArgs, TInArgs>, cb: ToolCallback<TInArgs>) {
    return {
        name: config.name,
        config,
        cb,
        registerTo: (server: McpServer) => {
            return server.registerTool(config.name, config, cb);
        },
    };
}
