import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp";
import * as z from "zod";
import { defineTool } from "./util";
import type { MaxInt, SpotifyApi } from "@spotify/web-api-ts-sdk";
import type ReccoBeatsApi from "../reccobeats-api/client";
import { augmentTrackDataWithFeatures } from "../reccobeats-api/utils";

export const inputSchema = z.object({
    q: z
        .string()
        .describe(
            "The search query. You can narrow down your search " +
                "using field filters. The available filters are album, " +
                "artist, track, year, upc, isrc, and genre. For example, " +
                "'I want you album:abbey road artist:beatles year:1960-1970'",
        ),
    limit: z
        .int({})
        .min(1)
        .max(10)
        .default(5)
        .describe("The number of results to return"),
});

export default function createSpotifySearchTracksTool(
    spotify: SpotifyApi,
    reccobeats: ReccoBeatsApi,
) {
    return defineTool(
        {
            name: "spotify_search_tracks",
            title: "Search Spotify Tracks",
            description: "Search Spotify for tracks.",
            inputSchema,
        },
        async (input) => {
            const result = await spotify.search(
                input.q,
                ["track"],
                undefined,
                input.limit as MaxInt<10>,
            );

            const tracks = await augmentTrackDataWithFeatures(
                reccobeats,
                result.tracks.items.map((track) => ({
                    id: track.id,
                    href: track.href,
                    name: track.name,
                    artists: track.artists.map((artist) => artist.name),
                })),
            );

            return {
                content: [{ type: "text", text: JSON.stringify(tracks) }],
            };
        },
    );
}
