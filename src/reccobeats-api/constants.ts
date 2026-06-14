import * as z from "zod/v4";

export const PITCH_CLASS_MAP = {
    Cb: 11,
    C: 0,
    "C#": 1,
    Db: 1,
    D: 2,
    "D#": 3,
    Eb: 3,
    E: 4,
    "E#": 5,
    Fb: 4,
    F: 5,
    "F#": 6,
    Gb: 6,
    G: 7,
    "G#": 8,
    Ab: 8,
    A: 9,
    "A#": 10,
    Bb: 10,
    B: 11,
    "B#": 0,
} as const;

export type PitchClass = keyof typeof PITCH_CLASS_MAP;
export type MajorKey = PitchClass;
export type MinorKey = `${PitchClass}m`;
export type Key = MajorKey | MinorKey;

export const COMMON_MINOR_KEYS = [
    "Cm",
    "C#m",
    "Dm",
    "Ebm",
    "Em",
    "Fm",
    "F#m",
    "Gm",
    "G#m",
    "Am",
    "Bbm",
    "Bm",
] as const;

export type CommonMinorKey = (typeof COMMON_MINOR_KEYS)[number];

export const COMMON_MAJOR_KEYS = [
    "C",
    "Db",
    "D",
    "Eb",
    "E",
    "F",
    "F#",
    "G",
    "Ab",
    "A",
    "Bb",
    "B",
] as const;

export type CommonMajorKey = (typeof COMMON_MAJOR_KEYS)[number];

export const MAJOR_KEYS = [
    ...Object.keys(PITCH_CLASS_MAP),
] as readonly MajorKey[];
export const MINOR_KEYS = MAJOR_KEYS.map(
    (key) => `${key}m`,
) as readonly MinorKey[];

export function keyToKeyNumAndMode(keyName: MinorKey | MajorKey): {
    key: number;
    mode: 0 | 1;
} {
    const isMinor = keyName.endsWith("m");
    const pitchClass = (isMinor ? keyName.slice(0, -1) : keyName) as PitchClass;
    return {
        key: PITCH_CLASS_MAP[pitchClass],
        mode: isMinor ? 0 : 1,
    };
}

export function keyNumAndModeToKeyName(
    key: number,
    mode: number,
): MinorKey | MajorKey | undefined {
    if (key < 0) return undefined;
    if (mode === 0) {
        return COMMON_MINOR_KEYS[key % 12];
    } else {
        return COMMON_MAJOR_KEYS[key % 12];
    }
}

export const MODES = {
    major: 1,
    minor: 0,
} as const;

export const TRACK_FEATURE_ATTRS = {
    acousticness: z
        .number()
        .min(0)
        .max(1)
        .describe(
            "Acousticness refers to how much of a song or piece of music is made up of natural, organic sounds " +
                'rather than synthetic or electronic elements. In other words, it\'s a measure of how "acoustic" a ' +
                "piece of music sounds. A confidence measure from 0.0 to 1.0.",
        ),
    danceability: z
        .number()
        .min(0)
        .max(1)
        .describe(
            "Danceability is a measure of how suitable a song is for dancing, ranging from not dancable 0.0 to higly" +
                "danceable 1.0. THe score takes into account factors like tempo, rhythm, beat consistency, and energy.",
        ),
    energy: z
        .number()
        .min(0)
        .max(1)
        .describe(
            "Energy in music refers to the intensity and liveliness of a track. A score of 0.0 indicates a very " +
                "calm, relaxed, or low-energy song, while a score of 1 represents a high-energy, intense track. " +
                "It’s influenced by elements like tempo, loudness, and the overall drive or excitement in the music.",
        ),
    instrumentalness: z
        .number()
        .min(0)
        .max(1)
        .describe(
            "Predicts whether a track contains no vocals. “Ooh” and “aah” sounds are treated as instrumental in " +
                "this context. Rap or spoken word tracks are clearly “vocal”. The closer the instrumentalness value " +
                "is to 1.0, the greater likelihood the track contains no vocal content. Values above 0.5 are " +
                "intended to represent instrumental tracks, but confidence is higher as the value approaches 1.0.",
        ),
    key: z
        .enum([...MAJOR_KEYS, ...MINOR_KEYS])
        .describe(
            "The key the track is in, both pitch class and the mode (major or minor).",
        ),
    liveness: z
        .number()
        .min(0)
        .max(1)
        .describe(
            "Detects the presence of an audience in the recording. Higher liveness values represent an " +
                "increased probability that the track was performed live. A value above 0.8 provides strong " +
                "likelihood that the track is live.",
        ),
    loudness: z
        .number()
        .min(-60)
        .max(2)
        .describe(
            "The overall loudness of a track in decibels (dB). Loudness values are averaged across the " +
                "entire track and are useful for comparing relative loudness of tracks. Loudness is the quality " +
                "of a sound that is the primary psychological correlate of physical strength (amplitude). " +
                "Values typical range between -60 and 0 db.",
        ),
    popularity: z
        .int()
        .min(0)
        .max(100)
        .describe(
            "The popularity of the track. The value will be between 0 and 100, with 100 being the most popular.",
        ),
    speechiness: z
        .number()
        .min(0)
        .max(1)
        .describe(
            "Speechiness detects the presence of spoken words in a track. The more exclusively speech-like " +
                "the recording (e.g. talk show, audio book, poetry), the closer to 1.0 the attribute value. " +
                "Values above 0.66 describe tracks that are probably made entirely of spoken words. Values " +
                "between 0.33 and 0.66 describe tracks that may contain both music and speech, either in " +
                "sections or layered, including such cases as rap music. Values below 0.33 most likely represent " +
                "music and other non-speech-like tracks.",
        ),
    tempo: z
        .number()
        .min(0)
        .max(250)
        .describe(
            "The overall estimated tempo of a track in beats per minute (BPM). In musical terminology, " +
                "tempo is the speed or pace of a given piece and derives directly from the average beat duration.",
        ),
    valence: z
        .number()
        .min(0)
        .max(1)
        .describe(
            "Valence in music measures the emotional tone or mood of a track. A score of 0 indicates " +
                "a song with a more negative, sad, or dark feeling, while a score of 1 represents a more " +
                "positive, happy, or uplifting mood. Tracks with a high valence tend to feel joyful or " +
                "energetic, while those with a low valence may evoke feelings of melancholy or sadness.",
        ),
} as const satisfies Record<string, z.ZodType>;

export type TrackFeatureAttrName = keyof typeof TRACK_FEATURE_ATTRS;

export const TRACK_FEATURE_ATTR_NAMES = Object.keys(
    TRACK_FEATURE_ATTRS,
) as ReadonlyArray<TrackFeatureAttrName>;

export type TrackFeatureAttrs = {
    [K in TrackFeatureAttrName]?: (typeof TRACK_FEATURE_ATTRS)[K]["_output"];
};

export const TRACK_FEATURE_ATTRS_SCHEMA = z.object(
    Object.fromEntries(
        Object.entries(TRACK_FEATURE_ATTRS).map(([k, schema]) => [
            k,
            schema.nullable().optional(),
        ]),
    ) as {
        [K in TrackFeatureAttrName]: z.ZodOptional<
            z.ZodNullable<(typeof TRACK_FEATURE_ATTRS)[K]>
        >;
    },
);
