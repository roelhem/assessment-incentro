import type { Level } from "pino";
/**
 * Type for the main configuration object for the application. These are the
 * values that are loaded at the process level (not the user level).
 *
 * Configuration vlauesl are loaded from the environment variables.
 */
export interface Config {
    logging: {
        logLevel: Level;
    };

    /**
     * Configures the internal Spotify API client.
     */
    spotifyApi: {
        clientId: string | undefined;
        clientSecret?: string | undefined;
    };

    mcpServer: {
        http: {
            port: number;
        };
    };
}

/**
 * Main configuration object for the application.
 */
const config: Config = {
    logging: {
        logLevel: (process.env.LOG_LEVEL as Level) || "info",
    },

    spotifyApi: {
        clientId: process.env.SPOTIFY_CLIENT_ID || undefined,
        clientSecret: process.env.SPOTIFY_CLIENT_SECRET || undefined,
    },

    mcpServer: {
        http: {
            port: readIntegerFromEnv("HTTP_PORT", 3000),
        },
    },
};

export default config;

// Convenience functions

function readIntegerFromEnv(key: string, defaultValue: number): number {
    const value = process.env[key];
    if (value === undefined) {
        return defaultValue;
    }

    const res = parseInt(value, 10);
    if (isNaN(res)) {
        throw new Error(`ENV variable ${key} is not a valid integer.`);
    }

    return res;
}
