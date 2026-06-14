import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import createSpotifySearchTracksTool from "./tools/spotify_search_tracks";
import { createClientCredentialsClient } from "./spotify-api/client";
import ReccoBeatsApi from "./reccobeats-api/client";
import createTrackReccomendationTool from "./tools/track_reccomendation";

export interface McpServerOptions {}

/**
 * Initializes and returns an instance of the McpServer.
 */
export function createMcpServer({}: McpServerOptions = {}) {
    const server = new McpServer({
        name: "rh-spotify",
        version: "0.0.1",
    });

    //     console.log(`You can search for tracks on Spotify with the spotify_search_tracks tool
    // and get recommendations using the track_reccomendation tool. The track_reccomendation tool
    // requires at least one track "id" as its "seeds", which you can get from the spotify_search_tracks tool.

    // ## Audio Features
    // Each track also has audio feature attributes, which you can use to influence the recommendation results
    // of the track_reccomendation tool. The audio features are:
    // ${Object.entries(TRACK_FEATURE_ATTRS)
    //     .map(([key, value]) => `- **${key}** : ${value.description}`)
    //     .join("\n")}

    // ## Response Format
    // If you show a track to the user, you should always make it a link of the form \`[track name - *artist name*](href)\`.`);

    const spotify = createClientCredentialsClient();
    const reccobeats = new ReccoBeatsApi();

    // Register tools
    createSpotifySearchTracksTool(spotify, reccobeats).registerTo(server);
    createTrackReccomendationTool(reccobeats).registerTo(server);

    return server;
}
