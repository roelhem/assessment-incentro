import type { ReccoBeatsTrack } from "../reccobeats-api/client";
import type ReccoBeatsApi from "../reccobeats-api/client";
import {
    TRACK_FEATURE_ATTR_NAMES,
    TRACK_FEATURE_ATTRS_SCHEMA,
} from "../reccobeats-api/constants";
import { augmentTrackDataWithFeatures } from "../reccobeats-api/utils";
import { defineTool } from "./util";
import * as z from "zod";

export const inputSchema = z
    .object({
        seeds: z
            .array(z.string().nonempty())
            .min(1)
            .max(5)
            .describe(
                "The tracks to use as seeds for the recommendation. Should be a list of track-id values.",
            ),
        negativeSeeds: z
            .array(z.string())
            .max(5)
            .describe(
                "The track ids to use as negative seeds to avoid songs that are similar to these tracks.",
            )
            .optional(),
        limit: z
            .number()
            .min(1)
            .max(100)
            .describe("The number of tracks to return.")
            .optional(),
    })
    .extend(TRACK_FEATURE_ATTRS_SCHEMA.shape);

export default function createTrackReccomendationTool(
    reccobeats: ReccoBeatsApi,
) {
    return defineTool(
        {
            name: "track_reccomendation",
            title: "Track Reccomendation",
            description:
                "Returns a list of recommended tracks based on some given track ids.",
            inputSchema,
        },
        async (args) => {
            let tracks: ReccoBeatsTrack[] = [];

            try {
                tracks = await reccobeats.getRecommendations({
                    seeds: args.seeds,
                    size: args.limit ?? 10,
                    ...Object.fromEntries(
                        TRACK_FEATURE_ATTR_NAMES.map((attr) => [
                            attr,
                            args[attr] ?? undefined,
                        ]),
                    ),
                });
            } catch (e) {
                console.error(e);
                throw e;
            }

            const result = await augmentTrackDataWithFeatures(
                reccobeats,
                tracks.map((track) => ({
                    id: track.id,
                    href: track.href,
                    name: track.trackTitle,
                    artists: track.artists.map((artist) => artist.name),
                })),
            );

            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
            };
        },
    );
}
