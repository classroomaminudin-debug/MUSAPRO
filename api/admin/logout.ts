import { handleAdminLogout, type NodeReq, type NodeRes } from '../_lib/adminAuth.js';

export default function handler(req: NodeReq, res: NodeRes) {
  handleAdminLogout(req, res);
}
