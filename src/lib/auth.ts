import 'server-only';
export {unauthorized} from './api';
export function isAdmin(req:Request){const t=process.env.ADMIN_TOKEN;return Boolean(t&&req.headers.get('authorization')===`Bearer ${t}`)}
