import { handleAdminLogin, type NodeReq, type NodeRes } from '../_lib/adminAuth.js';

export default async function handler(req: NodeReq, res: NodeRes) {
  await handleAdminLogin(req, res);
}
