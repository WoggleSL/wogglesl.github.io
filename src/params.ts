import { defineParams } from '@sveltejs/kit/params';

export const params = defineParams({
  lang: (value: string) => (value === 'no' || value === 'da' || value === 'sv' ? value : undefined)
});
