import config from "../config.js";
import { SpotifyApi } from "@spotify/web-api-ts-sdk";

/**
 * Creates a new Spotify API client using the client credentials.
 */
export function createClientCredentialsClient(): SpotifyApi {
    const clientId = config.spotifyApi.clientId;
    const clientSecret = config.spotifyApi.clientSecret;
    if (!clientId) throw new Error("Missing Spotify client ID");
    if (!clientSecret) throw new Error("Missing Spotify client secret");

    return SpotifyApi.withClientCredentials(clientId, clientSecret);
}
