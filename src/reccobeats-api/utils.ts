import type ReccoBeatsApi from "./client";
import { TRACK_FEATURE_ATTR_NAMES, type TrackFeatureAttrs } from "./constants";

export type TrackData = {
    id: string;
    href: string;
    name: string;
    artists: string[];
};

export type TrackDataWithFeatures = TrackData & Partial<TrackFeatureAttrs>;

export async function augmentTrackDataWithFeatures(
    reccobeats: ReccoBeatsApi,
    trackData: TrackData[],
): Promise<TrackDataWithFeatures[]> {
    const audioFeatures = await reccobeats.getAudioFeatures(
        trackData.map((track) => track.id),
    );
    const trackFeatures = trackData.map((track, ix) => {
        const features = audioFeatures[ix];

        const res: TrackDataWithFeatures = {
            ...track,
            id: features?.id || track.id,
        };

        for (const featureAttr of TRACK_FEATURE_ATTR_NAMES) {
            (res as any)[featureAttr] = features?.[featureAttr];
        }

        return res;
    });

    return trackFeatures;
}
