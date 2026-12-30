"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app_1 = __importDefault(require("./app"));
const data_source_1 = require("./config/data-source");
const PORT = process.env.PORT || 5000;
const startServer = async () => {
    try {
        await data_source_1.AppDataSource.initialize();
        console.log("Database Connected Successfully");
        app_1.default.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    }
    catch (error) {
        console.log("Error: ", error);
        throw error;
    }
};
startServer();
