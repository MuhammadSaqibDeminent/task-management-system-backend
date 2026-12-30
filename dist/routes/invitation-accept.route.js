"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const invitation_accept_controller_1 = require("../controllers/invitation-accept.controller");
const router = (0, express_1.Router)();
router.post("/invitations/accept", invitation_accept_controller_1.acceptInvitation);
exports.default = router;
