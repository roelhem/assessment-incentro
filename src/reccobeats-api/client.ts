import { ofetch, type $Fetch } from "ofetch";
import {
    keyNumAndModeToKeyName,
    keyToKeyNumAndMode,
    type TrackFeatureAttrs,
} from "./constants";

export interface ReccoBeatsApiOptions {
    baseURL?: string;
}

export type ReccoBeatsTrack = {
    id: string;
    trackTitle: string;
    artists: { id: string; name: string; href: string }[];
    durationMs: number;
    isrc?: string;
    ean?: string;
    upc?: string;
    href: string;
    popularity: number;
};

export default class ReccoBeatsApi {
    private readonly fetch: $Fetch;

    constructor(options: ReccoBeatsApiOptions = {}) {
        this.fetch = ofetch.create({
            baseURL: options.baseURL || "https://api.reccobeats.com",
            responseType: "json",
        });
    }

    async getRecommendations(
        options: {
            seeds: string[];
            negativeSeeds?: string[];
            size?: number | undefined;
            featureWeight?: number | undefined;
        } & Partial<TrackFeatureAttrs>,
    ): Promise<ReccoBeatsTrack[]> {
        const result = await this.fetch("/v1/track/recommendation", {
            query: {
                ...options,
                ...(options.key
                    ? keyToKeyNumAndMode(options.key)
                    : { key: undefined, mode: undefined }),
            },
        });
        return result.content;
    }

    async getAudioFeatures(ids: string[]): Promise<
        ({
            id: string;
            href: string;
            isrc: string;
        } & TrackFeatureAttrs)[]
    > {
        const result = await this.fetch("/v1/audio-features", {
            query: { ids },
        });
        return result.content.map((item: any) => {
            item.key = keyNumAndModeToKeyName(item.key, item.mode);
            delete item.mode;
            return item;
        });
    }
}
