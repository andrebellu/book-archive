import { redirect } from '@sveltejs/kit';
// Il form ora sta nella pagina Autori.
export const load = () => redirect(307, '/artists');
