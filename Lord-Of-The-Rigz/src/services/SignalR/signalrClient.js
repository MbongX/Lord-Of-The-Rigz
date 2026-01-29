import * as signalR from "@microsoft/signalr";
import { getAccessToken } from "../../context/authTokenAccessor.js"; // small helper below


const HUB_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5059") + "/hubs/wallet";

let connection = null;

export const createWalletHubConnection = () => {
    if (connection) return connection;

    connection = new signalR.HubConnectionBuilder()
        .withUrl(HUB_URL, {
            accessTokenFactory: () => getAccessToken() // returns latest token
        })
        .withAutomaticReconnect()
        .configureLogging(signalR.LogLevel.Information)
        .build();

    connection.onclose(() => {
        connection = null;
    });

    return connection;
};

export const startWalletHub = async () => {
    const conn = createWalletHubConnection();
    if (conn.state === signalR.HubConnectionState.Connected) return conn;
    await conn.start();
    return conn;
};

export const stopWalletHub = async () => {
    if (!connection) return;
    await connection.stop();
    connection = null;
};
