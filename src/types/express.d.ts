import { JwtPayload } from "../utils/jwt.helper";

declare global {
    namespace Express {
        interface Request {
            user?: JwtPayload;
        }
    }
}
