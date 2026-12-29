/* Vercel runs this for every address that starts with /api */
import { handle } from "../server/app.js";
export default { fetch: handle };
