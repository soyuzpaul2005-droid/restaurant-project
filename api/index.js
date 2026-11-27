import handler from "../backend/server.js";

export default async function apiHandler(req, res) {
    if (req.url && !req.url.startsWith("/api")) {
        req.url = "/api" + (req.url.startsWith("/") ? req.url : "/" + req.url);
    }
    return handler(req, res);
}

