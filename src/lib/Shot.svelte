<script lang="ts">
  type Props = {
    name: string;
    alt: string;
    width: number;
    height: number;
    sizes?: string;
    lazy?: boolean;
    small?: boolean;
    priority?: boolean;
    cls?: string;
  };
  let { name, alt, width, height, sizes = '100vw', lazy = true, small = true, priority = false, cls = '' }: Props = $props();
  const set = (ext: string) => (small ? `/shots/${name}-sm.${ext} 720w, /shots/${name}.${ext} ${width}w` : `/shots/${name}.${ext}`);
</script>

<picture>
  <source type="image/avif" srcset={set('avif')} {sizes} />
  <source type="image/webp" srcset={set('webp')} {sizes} />
  <img
    class={cls}
    src="/shots/{name}.webp"
    {alt}
    {width}
    {height}
    loading={priority ? 'eager' : lazy ? 'lazy' : 'eager'}
    fetchpriority={priority ? 'high' : undefined}
    decoding={priority ? 'sync' : 'async'}
  />
</picture>

<style>
  img { display: block; width: 100%; height: auto; }
</style>
