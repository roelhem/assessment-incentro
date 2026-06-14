import { describe, test, expect } from "vitest";
import ReccoBeatsApi from "./client";

describe("ReccoBeatsApi", () => {
    test.skip("Can get the reccomendations of a single track by spotify id", async () => {
        const reccoBeatsApi = new ReccoBeatsApi();

        const result = await reccoBeatsApi.getAudioFeatures([
            "5blXK1R7GYL7gY2PVGxC90",
        ]);

        expect(result).toHaveLength(1);
    });
});
