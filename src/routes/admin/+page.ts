import { redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = () => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  redirect(307, `${base}/admin/events`);
};
