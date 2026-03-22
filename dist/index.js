"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
require("dotenv/config");
const serverClient_1 = require("./serverClient");
const app = (0, express_1.default)();
app.use((0, cors_1.default)({ origin: "*" })); //bad practice, after deployment, write onlyl frontend's url
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server is running on port ${port} and this is api ${serverClient_1.apikey}`);
});
//# sourceMappingURL=index.js.map